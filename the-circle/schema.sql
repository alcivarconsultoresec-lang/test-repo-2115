-- THE CIRCLE Santiago — esquema inicial para Supabase PostgreSQL
create extension if not exists pgcrypto;

create table if not exists public.circle_admissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null,
  whatsapp text not null,
  age_range text not null,
  commune text not null,
  interests text[] not null default '{}',
  community_experience text not null,
  motivation text not null,
  consents jsonb not null,
  status text not null default 'pendiente' check (status in ('pendiente','en_revision','aceptada','rechazada'))
);

create table if not exists public.circle_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.circle_admissions enable row level security;
alter table public.circle_admins enable row level security;

-- Cualquier visitante puede enviar una solicitud. No puede leer ni modificar registros.
create policy "public_can_submit_admission"
on public.circle_admissions for insert to anon, authenticated
with check (
  full_name <> '' and whatsapp <> '' and age_range <> '' and commune <> ''
  and community_experience <> '' and motivation <> ''
  and coalesce((consents->>'privacy')::boolean,false)
  and coalesce((consents->>'rules')::boolean,false)
  and coalesce((consents->>'conduct')::boolean,false)
  and coalesce((consents->>'contact')::boolean,false)
);

-- Solo usuarios autenticados incluidos expresamente en circle_admins pueden consultar/gestionar.
create policy "admins_can_read_admissions"
on public.circle_admissions for select to authenticated
using (exists (select 1 from public.circle_admins a where a.user_id = auth.uid()));

create policy "admins_can_update_admissions"
on public.circle_admissions for update to authenticated
using (exists (select 1 from public.circle_admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.circle_admins a where a.user_id = auth.uid()));

create policy "admins_can_read_own_admin_row"
on public.circle_admins for select to authenticated
using (user_id = auth.uid());

grant insert on public.circle_admissions to anon, authenticated;
grant select, update on public.circle_admissions to authenticated;
grant select on public.circle_admins to authenticated;

-- Después de crear el usuario administrador en Supabase Auth, ejecuta:
-- insert into public.circle_admins(user_id) values ('UUID_DEL_USUARIO_ADMIN');
