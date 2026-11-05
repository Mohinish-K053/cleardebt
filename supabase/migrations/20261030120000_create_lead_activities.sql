
-- Lead activity history for internal CRM use.
-- Records are append-only for authenticated staff; changes are performed
-- through narrowly scoped server-side operations.

create table public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete restrict,
  actor_user_id uuid not null references public.staff_profiles(user_id) on delete restrict,
  activity_type text not null
    check (activity_type in ('call', 'note', 'follow_up', 'status_change', 'assignment')),
  outcome text,
  note text,
  follow_up_at timestamptz,
  created_at timestamptz not null default now(),
  constraint lead_activity_note_length
    check (note is null or char_length(note) <= 5000),
  constraint lead_activity_outcome_length
    check (outcome is null or char_length(outcome) <= 100)
);

create index lead_activities_lead_created_idx
  on public.lead_activities (lead_id, created_at desc);

create index lead_activities_follow_up_idx
  on public.lead_activities (follow_up_at)
  where follow_up_at is not null;

alter table public.lead_activities enable row level security;

revoke all on table public.lead_activities from public, anon, authenticated;
grant select, insert on table public.lead_activities to service_role;

comment on table public.lead_activities is
  'Internal append-only activity history for leads. Access is mediated by trusted server-side operations.';
