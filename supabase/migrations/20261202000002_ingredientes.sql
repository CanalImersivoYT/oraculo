-- Fatia 2: ingredientes com preço de compra. Quantidade sempre na unidade base (g, ml ou un).

create table public.ingredientes (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  nome text not null check (char_length(trim(nome)) between 1 and 80),
  unidade_base text not null check (unidade_base in ('g', 'ml', 'un')),
  quantidade_compra numeric(12,3) not null check (quantidade_compra > 0),
  preco_compra_centavos integer not null check (preco_compra_centavos >= 0),
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index ingredientes_negocio_idx on public.ingredientes(negocio_id);
create unique index ingredientes_nome_unico on public.ingredientes(negocio_id, lower(trim(nome)));

alter table public.ingredientes enable row level security;
create policy "dono gerencia ingredientes" on public.ingredientes
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));
