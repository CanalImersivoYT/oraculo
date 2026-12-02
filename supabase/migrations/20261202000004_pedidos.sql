-- Fatia 4: pedidos manuais. Cada pedido guarda a "foto" do preço, custo e taxa do momento da venda.

alter table public.canais add constraint canais_id_negocio_unico unique (id, negocio_id);

create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  canal_id uuid not null,
  data_hora timestamptz not null default now(),
  subtotal_centavos integer not null check (subtotal_centavos >= 0),
  desconto_centavos integer not null default 0 check (desconto_centavos >= 0),
  total_centavos integer not null check (total_centavos >= 0),
  taxa_canal_centavos integer not null check (taxa_canal_centavos >= 0),
  custo_centavos integer not null check (custo_centavos >= 0),
  observacao text check (observacao is null or char_length(observacao) <= 200),
  criado_em timestamptz not null default now(),
  unique (id, negocio_id),
  foreign key (canal_id, negocio_id) references public.canais(id, negocio_id) on delete restrict
);
create index pedidos_negocio_data_idx on public.pedidos(negocio_id, data_hora desc);

create table public.pedido_itens (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  pedido_id uuid not null,
  produto_id uuid references public.produtos(id) on delete set null,
  nome_produto text not null,
  quantidade integer not null check (quantidade between 1 and 999),
  preco_unitario_centavos integer not null check (preco_unitario_centavos >= 0),
  custo_unitario_centavos integer not null check (custo_unitario_centavos >= 0),
  foreign key (pedido_id, negocio_id) references public.pedidos(id, negocio_id) on delete cascade
);
create index pedido_itens_pedido_idx on public.pedido_itens(pedido_id);
create index pedido_itens_produto_idx on public.pedido_itens(produto_id);

alter table public.pedidos enable row level security;
alter table public.pedido_itens enable row level security;
create policy "dono gerencia pedidos" on public.pedidos
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));
create policy "dono gerencia itens de pedido" on public.pedido_itens
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));

-- Custo atual de um produto, em centavos, pela ficha técnica.
create or replace function public.custo_produto(p_produto_id uuid)
returns integer language sql stable security invoker set search_path = public as $$
  select coalesce(round(sum(f.quantidade * i.preco_compra_centavos / i.quantidade_compra)), 0)::integer
    from ficha_itens f join ingredientes i on i.id = f.ingrediente_id
   where f.produto_id = p_produto_id;
$$;

-- Lê os itens enviados e junta com os produtos do negócio (preço e custo atuais).
create or replace function public.itens_do_pedido(p_negocio_id uuid, p_itens jsonb)
returns table (produto_id uuid, nome text, quantidade integer, preco integer, custo integer)
language sql stable security invoker set search_path = public as $$
  select p.id, p.nome, (i->>'quantidade')::integer,
         coalesce((i->>'preco_centavos')::integer, p.preco_venda_centavos),
         custo_produto(p.id)
    from jsonb_array_elements(p_itens) as i
    join produtos p on p.id = (i->>'produto_id')::uuid and p.negocio_id = p_negocio_id;
$$;

-- Registra um pedido inteiro. Preço, custo e taxa são calculados aqui, no banco.
-- p_itens: [{ "produto_id": uuid, "quantidade": int, "preco_centavos": int|null }]
-- preco_centavos opcional permite cobrar diferente no canal (ex.: preço maior no iFood).
-- p_data_local: data e hora no relógio do negócio ("2026-12-02T19:30"); null = agora.
create or replace function public.registrar_pedido(
  p_negocio_id uuid,
  p_canal_id uuid,
  p_data_local text,
  p_desconto_centavos integer,
  p_observacao text,
  p_itens jsonb
) returns uuid language plpgsql security invoker set search_path = public as $$
declare
  v_pedido uuid;
  v_fuso text;
  v_pct numeric;
  v_fixa integer;
  v_subtotal integer;
  v_custo integer;
  v_total integer;
  v_qtd_itens integer;
begin
  select fuso into v_fuso from negocios where id = p_negocio_id;
  if v_fuso is null then raise exception 'negócio não encontrado' using errcode = 'P0002'; end if;

  select taxa_percentual, taxa_fixa_centavos into v_pct, v_fixa
    from canais where id = p_canal_id and negocio_id = p_negocio_id;
  if v_pct is null then raise exception 'canal não encontrado' using errcode = 'P0002'; end if;

  if jsonb_array_length(coalesce(p_itens, '[]'::jsonb)) = 0 then
    raise exception 'pedido sem itens' using errcode = '22023';
  end if;

  -- Itens do pedido com preço e custo atuais (só produtos deste negócio).
  select count(*), sum(x.quantidade * x.preco), sum(x.quantidade * x.custo)
    into v_qtd_itens, v_subtotal, v_custo
    from public.itens_do_pedido(p_negocio_id, p_itens) x;

  if v_qtd_itens <> jsonb_array_length(p_itens) then
    raise exception 'produto não encontrado' using errcode = 'P0002';
  end if;
  v_total := greatest(v_subtotal - coalesce(p_desconto_centavos, 0), 0);

  insert into pedidos (negocio_id, canal_id, data_hora, subtotal_centavos, desconto_centavos,
                       total_centavos, taxa_canal_centavos, custo_centavos, observacao)
  values (p_negocio_id, p_canal_id,
          coalesce((nullif(p_data_local, ''))::timestamp at time zone v_fuso, now()),
          v_subtotal, v_subtotal - v_total, v_total,
          round(v_total * v_pct / 100) + case when v_total > 0 then v_fixa else 0 end,
          v_custo, nullif(trim(p_observacao), ''))
  returning id into v_pedido;

  insert into pedido_itens (negocio_id, pedido_id, produto_id, nome_produto, quantidade,
                            preco_unitario_centavos, custo_unitario_centavos)
  select p_negocio_id, v_pedido, x.produto_id, x.nome, x.quantidade, x.preco, x.custo
    from public.itens_do_pedido(p_negocio_id, p_itens) x;

  return v_pedido;
end;
$$;
