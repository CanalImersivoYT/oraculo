-- Assinatura (teste grátis e pagamento) e pesquisa de nota.

-- 1) Assinatura: separada de "negocios" para o dono não conseguir se dar acesso pago editando o próprio negócio.
--    O dono só LÊ. Quem escreve é a função de pagamento (com segredo próprio) ou o SQL Editor.
create table public.assinaturas (
  negocio_id uuid primary key references public.negocios(id) on delete cascade,
  status text not null default 'teste' check (status in ('teste', 'ativa', 'atrasada', 'cancelada')),
  plano text not null default 'mensal',
  teste_ate timestamptz not null default (now() + interval '7 days'),
  pago_ate timestamptz,
  referencia_externa text,
  atualizado_em timestamptz not null default now()
);
alter table public.assinaturas enable row level security;
create policy "dono ve sua assinatura" on public.assinaturas for select using (public.eh_dono(negocio_id));

-- Todo negócio novo ganha 7 dias de teste.
create or replace function public.criar_assinatura_teste()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into assinaturas (negocio_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;
create trigger negocio_ganha_teste after insert on public.negocios
  for each row execute function public.criar_assinatura_teste();

-- Quem já tem conta hoje ganha 30 dias (clientes de primeira hora).
insert into public.assinaturas (negocio_id, teste_ate)
select id, now() + interval '30 days' from public.negocios
on conflict do nothing;

-- 2) Pesquisa de nota (0 a 10) feita dentro do app.
create table public.avaliacoes (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  nota integer not null check (nota between 0 and 10),
  comentario text not null default '' check (char_length(comentario) <= 500),
  criado_em timestamptz not null default now()
);
create index avaliacoes_negocio_idx on public.avaliacoes(negocio_id);
alter table public.avaliacoes enable row level security;
create policy "dono ve suas avaliacoes" on public.avaliacoes for select using (public.eh_dono(negocio_id));
create policy "dono avalia" on public.avaliacoes for insert with check (public.eh_dono(negocio_id));
