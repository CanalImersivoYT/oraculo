-- Fatia 5: despesas. Fixa = valor mensal que se repete de "data" (mês de início) até "fim" (último mês pago).
-- Variável = gasto único no dia "data".

create table public.despesas (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  descricao text not null check (char_length(trim(descricao)) between 1 and 80),
  categoria text not null default 'Outros' check (char_length(categoria) between 1 and 40),
  tipo text not null check (tipo in ('fixa', 'variavel')),
  valor_centavos integer not null check (valor_centavos > 0),
  data date not null,
  fim date check (fim is null or fim >= data),
  criado_em timestamptz not null default now(),
  check (tipo = 'fixa' or fim is null)
);
create index despesas_negocio_data_idx on public.despesas(negocio_id, data);

alter table public.despesas enable row level security;
create policy "dono gerencia despesas" on public.despesas
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));
