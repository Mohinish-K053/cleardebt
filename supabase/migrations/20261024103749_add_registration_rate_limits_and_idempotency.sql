
-- Shared registration rate limiting and idempotency storage.
-- This migration intentionally does not modify existing migrations.

create table if not exists public.registration_rate_limits (
  identifier_hash text not null,
  window_type text not null
    check (window_type in ('ip_10m', 'email_1h')),
  window_start timestamptz not null,
  attempt_count integer not null default 0
    check (attempt_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (identifier_hash, window_type, window_start)
);

create index if not exists registration_rate_limits_updated_at_idx
  on public.registration_rate_limits (updated_at);

create table if not exists public.registration_idempotency (
  idempotency_key uuid primary key,
  payload_fingerprint text not null,
  state text not null default 'processing'
    check (state in ('processing', 'completed')),
  response_status integer,
  response_body jsonb,
  lead_id uuid references public.leads(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint registration_idempotency_completed_response_check
    check (
      state <> 'completed'
      or (
        response_status between 200 and 299
        and response_body is not null
        and lead_id is not null
      )
    )
);

create index if not exists registration_idempotency_created_at_idx
  on public.registration_idempotency (created_at);

alter table public.registration_rate_limits enable row level security;
alter table public.registration_idempotency enable row level security;

revoke all on table public.registration_rate_limits
  from public, anon, authenticated;
revoke all on table public.registration_idempotency
  from public, anon, authenticated;

revoke all on table public.registration_rate_limits from service_role;
revoke all on table public.registration_idempotency from service_role;

grant select, insert, update, delete
  on table public.registration_rate_limits to service_role;
grant select, insert, update, delete
  on table public.registration_idempotency to service_role;

comment on table public.registration_rate_limits is
  'Server-only shared counters for registration rate limiting. Identifier values must be keyed hashes, not raw IP addresses or emails.';

comment on table public.registration_idempotency is
  'Server-only idempotency records for public registration submissions. Payload fingerprints must be computed server-side.';
