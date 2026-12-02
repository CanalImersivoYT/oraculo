-- Fatia 6: números do painel somados no banco (não traz milhares de pedidos para o app).
-- Taxa e desconto do pedido são divididos entre os itens na proporção do valor de cada um.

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
           ped.total_centavos, ped.taxa_canal_centavos
      from pedido_itens i join ped on ped.id = i.pedido_id
  ),
  fuso as (select fuso from negocios where id = p_negocio_id)
  select jsonb_build_object(
    'pedidos', (select count(*) from ped),
    'faturamento', (select coalesce(sum(total_centavos), 0) from ped),
    'taxas', (select coalesce(sum(taxa_canal_centavos), 0) from ped),
    'custo', (select coalesce(sum(custo_centavos), 0) from ped),
    'descontos', (select coalesce(sum(desconto_centavos), 0) from ped),
    'ranking', coalesce((
      select jsonb_agg(r order by r.quantidade desc, r.receita desc)
        from (
          select nome_produto as nome, sum(quantidade)::int as quantidade,
                 round(sum(fatia * total_centavos))::int as receita,
                 round(sum(fatia * total_centavos - fatia * taxa_canal_centavos - custo))::int as lucro
            from itens group by nome_produto
        ) r), '[]'::jsonb),
    'canais', coalesce((
      select jsonb_agg(c order by c.faturamento desc)
        from (
          select canal as nome, count(*)::int as pedidos, sum(total_centavos)::int as faturamento,
                 sum(taxa_canal_centavos)::int as taxas
            from ped group by canal
        ) c), '[]'::jsonb),
    'dias', coalesce((
      select jsonb_agg(d order by d.dia)
        from (
          select (data_hora at time zone (select fuso from fuso))::date as dia,
                 sum(total_centavos)::int as faturamento,
                 sum(total_centavos - taxa_canal_centavos - custo_centavos)::int as lucro_bruto,
                 count(*)::int as pedidos
            from ped group by 1
        ) d), '[]'::jsonb)
  );
$$;
