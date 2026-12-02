-- Fatia 7: apagar dados e carregar um exemplo para demonstração.

create or replace function public.apagar_dados(p_negocio_id uuid)
returns void language plpgsql security invoker set search_path = public as $$
begin
  if not eh_dono(p_negocio_id) then raise exception 'sem permissão' using errcode = '42501'; end if;
  delete from pedidos where negocio_id = p_negocio_id;
  delete from produtos where negocio_id = p_negocio_id;
  delete from ingredientes where negocio_id = p_negocio_id;
  delete from despesas where negocio_id = p_negocio_id;
end;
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
