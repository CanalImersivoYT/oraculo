-- Fatia 3: produtos e ficha técnica (quais ingredientes e quanto de cada).

alter table public.ingredientes add constraint ingredientes_id_negocio_unico unique (id, negocio_id);

create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 1 and 80),
  categoria text check (categoria is null or char_length(categoria) <= 40),
  preco_venda_centavos integer not null default 0 check (preco_venda_centavos >= 0),
  ativo boolean not null default true,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now(),
  unique (id, negocio_id)
);
create index produtos_negocio_idx on public.produtos(negocio_id);
create unique index produtos_nome_unico on public.produtos(negocio_id, lower(trim(nome)));

-- As chaves compostas garantem que produto e ingrediente são do mesmo negócio.
create table public.ficha_itens (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  produto_id uuid not null,
  ingrediente_id uuid not null,
  quantidade numeric(12,3) not null check (quantidade > 0),
  foreign key (produto_id, negocio_id) references public.produtos(id, negocio_id) on delete cascade,
  -- restrict: não deixa excluir ingrediente que está em algum produto
  foreign key (ingrediente_id, negocio_id) references public.ingredientes(id, negocio_id) on delete restrict,
  unique (produto_id, ingrediente_id)
);
create index ficha_itens_produto_idx on public.ficha_itens(produto_id);
create index ficha_itens_ingrediente_idx on public.ficha_itens(ingrediente_id);

alter table public.produtos enable row level security;
alter table public.ficha_itens enable row level security;
create policy "dono gerencia produtos" on public.produtos
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));
create policy "dono gerencia ficha" on public.ficha_itens
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));

-- Salva produto + ficha de uma vez (tudo ou nada). Roda com as permissões do usuário (RLS vale).
create or replace function public.salvar_produto(
  p_negocio_id uuid,
  p_id uuid,
  p_nome text,
  p_categoria text,
  p_preco_centavos integer,
  p_itens jsonb
) returns uuid language plpgsql security invoker set search_path = public as $$
declare v_id uuid;
begin
  if p_id is null then
    insert into produtos (negocio_id, nome, categoria, preco_venda_centavos)
    values (p_negocio_id, p_nome, nullif(trim(p_categoria), ''), p_preco_centavos)
    returning id into v_id;
  else
    update produtos
       set nome = p_nome, categoria = nullif(trim(p_categoria), ''),
           preco_venda_centavos = p_preco_centavos, atualizado_em = now()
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
