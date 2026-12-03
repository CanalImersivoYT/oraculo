-- Agenda: registro do que foi feito no dia e planos (afazeres/compromissos) para uma data.

create table public.agenda (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  data date not null,
  tipo text not null check (tipo in ('registro', 'plano')),
  texto text not null check (char_length(trim(texto)) between 1 and 500),
  feito boolean not null default false,
  criado_em timestamptz not null default now()
);
create index agenda_negocio_data_idx on public.agenda(negocio_id, data);

alter table public.agenda enable row level security;
create policy "dono gerencia agenda" on public.agenda
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));
