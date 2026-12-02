-- Fatia 1: negócio do dono + canais de venda, com RLS.

create table public.negocios (
  id uuid primary key default gen_random_uuid(),
  dono_id uuid not null references auth.users(id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 120),
  fuso text not null default 'America/Sao_Paulo',
  criado_em timestamptz not null default now()
);
create index negocios_dono_idx on public.negocios(dono_id);

create table public.canais (
  id uuid primary key default gen_random_uuid(),
  negocio_id uuid not null references public.negocios(id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 60),
  taxa_percentual numeric(5,2) not null default 0 check (taxa_percentual between 0 and 100),
  taxa_fixa_centavos integer not null default 0 check (taxa_fixa_centavos >= 0),
  ativo boolean not null default true,
  criado_em timestamptz not null default now()
);
create index canais_negocio_idx on public.canais(negocio_id);

-- Retorna true se o usuário logado é dono do negócio. Usada em todas as políticas.
create or replace function public.eh_dono(n uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.negocios where id = n and dono_id = auth.uid());
$$;

alter table public.negocios enable row level security;
alter table public.canais enable row level security;

create policy "dono ve seu negocio" on public.negocios
  for select using (dono_id = auth.uid());
create policy "dono edita seu negocio" on public.negocios
  for update using (dono_id = auth.uid()) with check (dono_id = auth.uid());

create policy "dono gerencia canais" on public.canais
  for all using (public.eh_dono(negocio_id)) with check (public.eh_dono(negocio_id));

-- Ao criar a conta: cria o negócio e os canais padrão.
create or replace function public.criar_negocio_inicial()
returns trigger language plpgsql security definer set search_path = public as $$
declare novo uuid;
begin
  insert into public.negocios (dono_id, nome)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'nome_negocio'), ''), 'Meu negócio'))
  returning id into novo;

  insert into public.canais (negocio_id, nome, taxa_percentual) values
    (novo, 'iFood', 27),
    (novo, 'Balcão', 0),
    (novo, 'WhatsApp', 0);
  return new;
end;
$$;

create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_negocio_inicial();
