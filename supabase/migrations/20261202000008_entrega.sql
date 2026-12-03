-- Melhorias: custo de entrega (frete) por pedido, que entra no lucro e no painel.

alter table public.pedidos add column entrega_centavos integer not null default 0 check (entrega_centavos >= 0);

drop function public.registrar_pedido(uuid, uuid, text, integer, text, jsonb);

-- p_entrega_centavos: quanto o negócio pagou para entregar (motoboy). Não muda o total cobrado.
create or replace function public.registrar_pedido(
  p_negocio_id uuid,
  p_canal_id uuid,
  p_data_local text,
  p_desconto_centavos integer,
  p_observacao text,
  p_itens jsonb,
  p_entrega_centavos integer default 0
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
                       total_centavos, taxa_canal_centavos, custo_centavos, observacao, entrega_centavos)
  values (p_negocio_id, p_canal_id,
          coalesce((nullif(p_data_local, ''))::timestamp at time zone v_fuso, now()),
          v_subtotal, v_subtotal - v_total, v_total,
          round(v_total * v_pct / 100) + case when v_total > 0 then v_fixa else 0 end,
          v_custo, nullif(trim(p_observacao), ''), greatest(coalesce(p_entrega_centavos, 0), 0))
  returning id into v_pedido;

  insert into pedido_itens (negocio_id, pedido_id, produto_id, nome_produto, quantidade,
                            preco_unitario_centavos, custo_unitario_centavos)
  select p_negocio_id, v_pedido, x.produto_id, x.nome, x.quantidade, x.preco, x.custo
    from public.itens_do_pedido(p_negocio_id, p_itens) x;

  return v_pedido;
end;
$$;

create or replace function public.painel(p_negocio_id uuid, p_inicio timestamptz, p_fim timestamptz)
returns jsonb language sql stable security invoker set search_path = public as $$
  with ped as (
    select p.*, c.nome as canal
      from pedidos p join canais c on c.id = p.canal_id
     where p.negocio_id = p_negocio_id and p.data_hora >= p_inicio and p.data_hora < p_fim
  ),
  itens as (
    select i.nome_produto, i.quantidade,
           i.quantidade * i.preco_unitario_centavos as bruto,
           i.quantidade * i.custo_unitario_centavos as custo,
           case when ped.subtotal_centavos > 0
                then (i.quantidade * i.preco_unitario_centavos)::numeric / ped.subtotal_centavos else 0 end as fatia,
           ped.total_centavos, ped.taxa_canal_centavos, ped.entrega_centavos
      from pedido_itens i join ped on ped.id = i.pedido_id
  ),
  fuso as (select fuso from negocios where id = p_negocio_id)
  select jsonb_build_object(
    'pedidos', (select count(*) from ped),
    'faturamento', (select coalesce(sum(total_centavos), 0) from ped),
    'taxas', (select coalesce(sum(taxa_canal_centavos), 0) from ped),
    'custo', (select coalesce(sum(custo_centavos), 0) from ped),
    'descontos', (select coalesce(sum(desconto_centavos), 0) from ped),
    'entrega', (select coalesce(sum(entrega_centavos), 0) from ped),
    'ranking', coalesce((
      select jsonb_agg(r order by r.quantidade desc, r.receita desc)
        from (
          select nome_produto as nome, sum(quantidade)::int as quantidade,
                 round(sum(fatia * total_centavos))::int as receita,
                 round(sum(fatia * total_centavos - fatia * taxa_canal_centavos - fatia * entrega_centavos - custo))::int as lucro
            from itens group by nome_produto
        ) r), '[]'::jsonb),
    'canais', coalesce((
      select jsonb_agg(c order by c.faturamento desc)
        from (
          select canal as nome, count(*)::int as pedidos, sum(total_centavos)::int as faturamento,
                 sum(taxa_canal_centavos)::int as taxas, sum(entrega_centavos)::int as entrega
            from ped group by canal
        ) c), '[]'::jsonb),
    'dias', coalesce((
      select jsonb_agg(d order by d.dia)
        from (
          select (data_hora at time zone (select fuso from fuso))::date as dia,
                 sum(total_centavos)::int as faturamento,
                 sum(total_centavos - taxa_canal_centavos - custo_centavos - entrega_centavos)::int as lucro_bruto,
                 count(*)::int as pedidos
            from ped group by 1
        ) d), '[]'::jsonb)
  );
$$;

-- Cria uma hamburgueria de exemplo com 30 dias de pedidos. Só numa conta sem produtos.
create or replace function public.carregar_exemplo(p_negocio_id uuid)
returns void language plpgsql security invoker set search_path = public as $$
declare
  v_fuso text;
  v_hoje date;
  i_carne uuid; i_pao uuid; i_queijo uuid; i_bacon uuid; i_alface uuid; i_batata uuid; i_refri uuid; i_emb uuid;
  p uuid[];
  c uuid[];
  d date;
  n int;
  k int;
  v_itens jsonb;
begin
  if not eh_dono(p_negocio_id) then raise exception 'sem permissão' using errcode = '42501'; end if;
  if exists (select 1 from produtos where negocio_id = p_negocio_id) then
    raise exception 'conta já tem produtos' using errcode = '22023';
  end if;
  select fuso into v_fuso from negocios where id = p_negocio_id;
  v_hoje := (now() at time zone v_fuso)::date;

  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Carne moída (exemplo)', 'g', 1000, 4290) returning id into i_carne;
  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Pão brioche (exemplo)', 'un', 12, 2160) returning id into i_pao;
  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Queijo cheddar (exemplo)', 'g', 1000, 4890) returning id into i_queijo;
  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Bacon (exemplo)', 'g', 1000, 3990) returning id into i_bacon;
  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Alface (exemplo)', 'g', 500, 600) returning id into i_alface;
  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Batata congelada (exemplo)', 'g', 2500, 3200) returning id into i_batata;
  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Refrigerante lata (exemplo)', 'un', 12, 3480) returning id into i_refri;
  insert into ingredientes (negocio_id, nome, unidade_base, quantidade_compra, preco_compra_centavos) values
    (p_negocio_id, 'Embalagem (exemplo)', 'un', 100, 4500) returning id into i_emb;

  p := array[
    salvar_produto(p_negocio_id, null, 'X-Burguer', 'Lanches', 2490, jsonb_build_array(
      jsonb_build_object('ingrediente_id', i_carne, 'quantidade', 150), jsonb_build_object('ingrediente_id', i_pao, 'quantidade', 1),
      jsonb_build_object('ingrediente_id', i_queijo, 'quantidade', 30), jsonb_build_object('ingrediente_id', i_emb, 'quantidade', 1))),
    salvar_produto(p_negocio_id, null, 'X-Bacon', 'Lanches', 2990, jsonb_build_array(
      jsonb_build_object('ingrediente_id', i_carne, 'quantidade', 150), jsonb_build_object('ingrediente_id', i_pao, 'quantidade', 1),
      jsonb_build_object('ingrediente_id', i_queijo, 'quantidade', 30), jsonb_build_object('ingrediente_id', i_bacon, 'quantidade', 40),
      jsonb_build_object('ingrediente_id', i_emb, 'quantidade', 1))),
    salvar_produto(p_negocio_id, null, 'X-Salada', 'Lanches', 2690, jsonb_build_array(
      jsonb_build_object('ingrediente_id', i_carne, 'quantidade', 150), jsonb_build_object('ingrediente_id', i_pao, 'quantidade', 1),
      jsonb_build_object('ingrediente_id', i_queijo, 'quantidade', 30), jsonb_build_object('ingrediente_id', i_alface, 'quantidade', 20),
      jsonb_build_object('ingrediente_id', i_emb, 'quantidade', 1))),
    salvar_produto(p_negocio_id, null, 'Batata frita', 'Porções', 1490, jsonb_build_array(
      jsonb_build_object('ingrediente_id', i_batata, 'quantidade', 250), jsonb_build_object('ingrediente_id', i_emb, 'quantidade', 1))),
    salvar_produto(p_negocio_id, null, 'Refrigerante lata', 'Bebidas', 700, jsonb_build_array(
      jsonb_build_object('ingrediente_id', i_refri, 'quantidade', 1)))
  ];
  select array_agg(id order by criado_em) into c from canais where negocio_id = p_negocio_id and ativo;

  -- 30 dias: mais pedidos no fim de semana, 60% no primeiro canal (iFood)
  for d in select generate_series(v_hoje - 29, v_hoje, interval '1 day')::date loop
    n := 6 + floor(random() * 6)::int + case when extract(isodow from d) >= 5 then 6 else 0 end;
    for k in 1..n loop
      v_itens := jsonb_build_array(jsonb_build_object('produto_id', p[1 + floor(random() * 3)::int], 'quantidade', 1 + floor(random() * 2)::int));
      if random() < 0.5 then v_itens := v_itens || jsonb_build_array(jsonb_build_object('produto_id', p[4], 'quantidade', 1)); end if;
      if random() < 0.6 then v_itens := v_itens || jsonb_build_array(jsonb_build_object('produto_id', p[5], 'quantidade', 1 + floor(random() * 2)::int)); end if;
      perform registrar_pedido(
        p_negocio_id,
        case when random() < 0.6 then c[1] else c[1 + floor(random() * array_length(c, 1))::int] end,
        to_char(d + time '18:00' + (random() * interval '5 hours'), 'YYYY-MM-DD"T"HH24:MI'),
        0, '', v_itens);
    end loop;
  end loop;
  -- pedidos do WhatsApp com motoboy próprio
  update pedidos p set entrega_centavos = 600 from canais c
   where c.id = p.canal_id and p.negocio_id = p_negocio_id and c.nome = 'WhatsApp';
  -- não deixa pedido "no futuro" de hoje
  update pedidos set data_hora = now() - interval '10 minutes' where negocio_id = p_negocio_id and data_hora > now();

  insert into despesas (negocio_id, descricao, categoria, tipo, valor_centavos, data) values
    (p_negocio_id, 'Aluguel (exemplo)', 'Aluguel', 'fixa', 250000, date_trunc('month', v_hoje - 29)::date),
    (p_negocio_id, 'Energia (exemplo)', 'Energia', 'fixa', 45000, date_trunc('month', v_hoje - 29)::date),
    (p_negocio_id, 'Ajudante (exemplo)', 'Funcionários', 'fixa', 180000, date_trunc('month', v_hoje - 29)::date),
    (p_negocio_id, 'Botijão de gás (exemplo)', 'Gás', 'variavel', 13000, v_hoje - 20),
    (p_negocio_id, 'Botijão de gás (exemplo)', 'Gás', 'variavel', 13000, v_hoje - 5);
end;
$$;
