-- Custo mais prático: custo rápido no produto e receitas base (preparos).

-- 1) Custo rápido: o dono digita o custo do produto quando não quer montar a ficha.
--    Se a ficha tiver itens, ela manda; senão vale o custo digitado.
alter table public.produtos add column custo_manual_centavos integer check (custo_manual_centavos is null or custo_manual_centavos >= 0);

create or replace function public.custo_produto(p_produto_id uuid)
returns integer language sql stable security invoker set search_path = public as $$
  select case
    when exists (select 1 from ficha_itens where produto_id = p_produto_id) then
      (select coalesce(round(sum(f.quantidade * i.preco_compra_centavos / i.quantidade_compra)), 0)::integer
         from ficha_itens f join ingredientes i on i.id = f.ingrediente_id
        where f.produto_id = p_produto_id)
    else (select coalesce(custo_manual_centavos, 0) from produtos where id = p_produto_id)
  end;
$$;

drop function public.salvar_produto(uuid, uuid, text, text, integer, jsonb);
create or replace function public.salvar_produto(
  p_negocio_id uuid,
  p_id uuid,
  p_nome text,
  p_categoria text,
  p_preco_centavos integer,
  p_itens jsonb,
  p_custo_manual_centavos integer default null
) returns uuid language plpgsql security invoker set search_path = public as $$
declare v_id uuid;
begin
  if p_id is null then
    insert into produtos (negocio_id, nome, categoria, preco_venda_centavos, custo_manual_centavos)
    values (p_negocio_id, p_nome, nullif(trim(p_categoria), ''), p_preco_centavos, p_custo_manual_centavos)
    returning id into v_id;
  else
    update produtos
       set nome = p_nome, categoria = nullif(trim(p_categoria), ''),
           preco_venda_centavos = p_preco_centavos, custo_manual_centavos = p_custo_manual_centavos, atualizado_em = now()
     where id = p_id and negocio_id = p_negocio_id
    returning id into v_id;
    if v_id is null then raise exception 'produto não encontrado' using errcode = 'P0002'; end if;
    delete from ficha_itens where produto_id = v_id;
  end if;

  insert into ficha_itens (negocio_id, produto_id, ingrediente_id, quantidade)
  select p_negocio_id, v_id, (i->>'ingrediente_id')::uuid, (i->>'quantidade')::numeric
    from jsonb_array_elements(coalesce(p_itens, '[]'::jsonb)) as i;

  return v_id;
end;
$$;

-- 2) Receitas base (molho da casa, massa...): um insumo feito de outros insumos.
--    Fica em "ingredientes" com eh_preparo = true; quantidade_compra = quanto rende;
--    preco_compra_centavos = custo da receita, recalculado quando um insumo dela muda de preço.
alter table public.ingredientes add column eh_preparo boolean not null default false;

create table public.preparo_itens (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  preparo_id uuid not null,
  ingrediente_id uuid not null,
  quantidade numeric(12,3) not null check (quantidade > 0),
  foreign key (preparo_id, negocio_id) references public.ingredientes(id, negocio_id) on delete cascade,
  foreign key (ingrediente_id, negocio_id) references public.ingredientes(id, negocio_id) on delete restrict,
  unique (preparo_id, ingrediente_id)
);
create index preparo_itens_preparo_idx on public.preparo_itens(preparo_id);
create index preparo_itens_ingrediente_idx on public.preparo_itens(ingrediente_id);

alter table public.preparo_itens enable row level security;
create policy "dono gerencia preparos" on public.preparo_itens
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));

create or replace function public.recalcular_preparo(p_preparo_id uuid)
returns void language sql security invoker set search_path = public as $$
  update ingredientes
     set preco_compra_centavos = (
           select coalesce(round(sum(pi.quantidade * i.preco_compra_centavos / i.quantidade_compra)), 0)::integer
             from preparo_itens pi join ingredientes i on i.id = pi.ingrediente_id
            where pi.preparo_id = p_preparo_id),
         atualizado_em = now()
   where id = p_preparo_id;
$$;

-- Insumo mudou de preço (compra ou edição): atualiza as receitas que usam ele.
create or replace function public.ao_mudar_preco_insumo()
returns trigger language plpgsql security invoker set search_path = public as $$
declare v_preparo uuid;
begin
  for v_preparo in select preparo_id from preparo_itens where ingrediente_id = new.id loop
    perform recalcular_preparo(v_preparo);
  end loop;
  return null;
end;
$$;

create trigger insumo_mudou_preco
  after update of preco_compra_centavos, quantidade_compra on public.ingredientes
  for each row
  when (not new.eh_preparo and (old.preco_compra_centavos, old.quantidade_compra) is distinct from (new.preco_compra_centavos, new.quantidade_compra))
  execute function public.ao_mudar_preco_insumo();

-- p_itens: [{ "ingrediente_id": uuid, "quantidade": numeric }]  (só insumos comuns, não outra receita)
create or replace function public.salvar_preparo(
  p_negocio_id uuid,
  p_id uuid,
  p_nome text,
  p_unidade_base text,
  p_rendimento numeric,
  p_itens jsonb
) returns uuid language plpgsql security invoker set search_path = public as $$
declare v_id uuid;
begin
  if jsonb_array_length(coalesce(p_itens, '[]'::jsonb)) = 0 then
    raise exception 'receita sem insumos' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_itens) i
      join ingredientes g on g.id = (i->>'ingrediente_id')::uuid
     where g.eh_preparo or g.negocio_id <> p_negocio_id
  ) then
    raise exception 'receita só pode usar insumos comuns' using errcode = '22023';
  end if;

  if p_id is null then
    insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos, eh_preparo)
    values (p_negocio_id, p_nome, p_unidade_base, p_rendimento, 0, true)
    returning id into v_id;
  else
    update ingredientes
       set nome = p_nome, unidade_base = p_unidade_base, quantidade_compra = p_rendimento, atualizado_em = now()
     where id = p_id and negocio_id = p_negocio_id and eh_preparo
    returning id into v_id;
    if v_id is null then raise exception 'receita não encontrada' using errcode = 'P0002'; end if;
    delete from preparo_itens where preparo_id = v_id;
  end if;

  insert into preparo_itens (negocio_id, preparo_id, ingrediente_id, quantidade)
  select p_negocio_id, v_id, (i->>'ingrediente_id')::uuid, (i->>'quantidade')::numeric
    from jsonb_array_elements(p_itens) i;

  perform recalcular_preparo(v_id);
  return v_id;
end;
$$;
