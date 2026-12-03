-- Compras: cada compra registra o que foi pago. O ingrediente passa a custar o preço da compra mais recente.
-- O histórico fica guardado. Pedidos antigos não mudam (guardam a foto do custo da época).
-- Compras NÃO entram como despesa: o custo dos ingredientes já é descontado em cada venda.

create table public.compras (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  data date not null,
  fornecedor text check (fornecedor is null or char_length(fornecedor) <= 80),
  total_centavos integer not null check (total_centavos >= 0),
  criado_em timestamptz not null default now(),
  unique (id, negocio_id)
);
create index compras_negocio_data_idx on public.compras(negocio_id, data desc);

create table public.compra_itens (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  compra_id uuid not null,
  ingrediente_id uuid not null,
  quantidade numeric(12,3) not null check (quantidade > 0),
  preco_centavos integer not null check (preco_centavos >= 0),
  foreign key (compra_id, negocio_id) references public.compras(id, negocio_id) on delete cascade,
  foreign key (ingrediente_id, negocio_id) references public.ingredientes(id, negocio_id) on delete cascade
);
create index compra_itens_compra_idx on public.compra_itens(compra_id);
create index compra_itens_ingrediente_idx on public.compra_itens(ingrediente_id);

alter table public.compras enable row level security;
alter table public.compra_itens enable row level security;
create policy "dono gerencia compras" on public.compras
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));
create policy "dono gerencia itens de compra" on public.compra_itens
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));

-- Põe no ingrediente o preço da compra mais recente dele (se houver alguma).
create or replace function public.atualizar_preco_pela_compra(p_ingrediente_id uuid)
returns void language sql security invoker set search_path = public as $$
  update ingredientes i
     set quantidade_compra = u.quantidade, preco_compra_centavos = u.preco_centavos, atualizado_em = now()
    from (
      select ci.quantidade, ci.preco_centavos
        from compra_itens ci join compras c on c.id = ci.compra_id
       where ci.ingrediente_id = p_ingrediente_id
       order by c.data desc, c.criado_em desc, ci.id
       limit 1
    ) u
   where i.id = p_ingrediente_id;
$$;

-- p_itens: [{ "ingrediente_id": uuid, "quantidade": numeric (unidade base), "preco_centavos": int (total pago) }]
create or replace function public.registrar_compra(
  p_negocio_id uuid,
  p_data date,
  p_fornecedor text,
  p_itens jsonb
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
  v_compra uuid;
  v_ing uuid;
begin
  if jsonb_array_length(coalesce(p_itens, '[]'::jsonb)) = 0 then
    raise exception 'compra sem itens' using errcode = '22023';
  end if;

  insert into compras (negocio_id, data, fornecedor, total_centavos)
  values (p_negocio_id, p_data, nullif(trim(p_fornecedor), ''),
          (select coalesce(sum((i->>'preco_centavos')::integer), 0) from jsonb_array_elements(p_itens) i))
  returning id into v_compra;

  insert into compra_itens (negocio_id, compra_id, ingrediente_id, quantidade, preco_centavos)
  select p_negocio_id, v_compra, (i->>'ingrediente_id')::uuid, (i->>'quantidade')::numeric, (i->>'preco_centavos')::integer
    from jsonb_array_elements(p_itens) i;

  for v_ing in select distinct (i->>'ingrediente_id')::uuid from jsonb_array_elements(p_itens) i loop
    perform atualizar_preco_pela_compra(v_ing);
  end loop;
  return v_compra;
end;
$$;

-- Excluir uma compra devolve aos ingredientes o preço da compra anterior (se existir).
create or replace function public.excluir_compra(p_negocio_id uuid, p_compra_id uuid)
returns void language plpgsql security invoker set search_path = public as $$
declare
  v_ings uuid[];
  v_ing uuid;
begin
  select array_agg(distinct ingrediente_id) into v_ings
    from compra_itens where compra_id = p_compra_id and negocio_id = p_negocio_id;
  delete from compras where id = p_compra_id and negocio_id = p_negocio_id;
  foreach v_ing in array coalesce(v_ings, '{}') loop
    perform atualizar_preco_pela_compra(v_ing);
  end loop;
end;
$$;

-- "Começar do zero" também apaga compras e agenda.
create or replace function public.apagar_dados(p_negocio_id uuid)
returns void language plpgsql security invoker set search_path = public as $$
begin
  if not eh_dono(p_negocio_id) then raise exception 'sem permissão' using errcode = '42501'; end if;
  delete from pedidos where negocio_id = p_negocio_id;
  delete from compras where negocio_id = p_negocio_id;
  delete from produtos where negocio_id = p_negocio_id;
  delete from ingredientes where negocio_id = p_negocio_id;
  delete from despesas where negocio_id = p_negocio_id;
  delete from agenda where negocio_id = p_negocio_id;
end;
$$;
