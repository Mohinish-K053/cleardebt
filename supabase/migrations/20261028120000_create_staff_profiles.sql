-- Staff identities and role foundation.
-- Customer lead access remains restricted by the existing policies.

create table public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete restrict,
  display_name text not null
    check (char_length(trim(display_name)) between 1 and 120),
  role text not null
    check (role in ('admin', 'executive', 'advocate')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staff_profiles_role_active_idx
  on public.staff_profiles (role, is_active);

alter table public.staff_profiles enable row level security;

-- No public or authenticated table access by default.
revoke all on table public.staff_profiles
  from public, anon, authenticated;

-- The trusted server may manage staff profiles.
grant select, insert, update, delete
  on table public.staff_profiles to service_role;

create policy "service_role_manage_staff_profiles"
  on public.staff_profiles
  for all
  to service_role
  using (true)
  with check (true);

comment on table public.staff_profiles is
  'Internal staff identity and role records. Role changes must be performed through a trusted administrative process.';