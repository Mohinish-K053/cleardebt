
-- Clear DebtWay CRM
-- Migration: leads and append-only consent history
-- No real customer data belongs in migrations or seed files.

begin;

-- 1. LEADS
create table public.leads (
  id uuid primary key default gen_random_uuid(),

  -- Contact details
  full_name text not null,
  mobile text not null,
  email text,
  address text,
  whatsapp_number text not null,
  preferred_language text not null
    check (preferred_language in ('en', 'hi', 'mr')),

  -- Employment and debt details
  employment_status text not null,
  employment_details text,
  credit_card_debt_amount numeric(12, 2) not null default 0
    check (credit_card_debt_amount >= 0),
  personal_loan_amount numeric(12, 2) not null default 0
    check (personal_loan_amount >= 0),
  debt_type text not null,
  issue_details text not null,

  -- Collection / harassment information
  collection_call_frequency text not null
    check (collection_call_frequency in ('yes', 'no', 'sometimes')),
  concern_severity text not null
    check (concern_severity in ('low', 'medium', 'high')),
  collection_call_details text,

  -- Priority choice; payment verification is implemented in S3
  priority_choice text not null
    check (priority_choice in ('priority_50', 'free')),
  priority_payment_status text not null default 'pending'
    check (priority_payment_status in ('pending', 'paid', 'failed', 'not_applicable')),

  -- Workflow fields; due-date rules will be implemented separately
  status text not null default 'new'
    check (status in ('new', 'assigned', 'contacted', 'qualified', 'closed')),
  call_due_at timestamptz,
  assigned_to uuid,

  -- Server-generated submission time
  submitted_at timestamptz not null default now(),

  -- Attribution
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  gclid text,
  fbclid text,
  referrer_url text,
  landing_page text,
  device_type text,
  detected_language text,
  channel text
    check (channel in ('google_ads', 'meta_ads', 'search', 'social', 'direct', 'referral')),

  -- Metadata
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Ensure the payment state is consistent with the selected path.
  constraint leads_free_payment_consistency check (
    (priority_choice = 'free' and priority_payment_status = 'not_applicable')
    or
    (priority_choice = 'priority_50' and priority_payment_status in ('pending', 'paid', 'failed'))
  )
);

comment on table public.leads is
  'Customer registration leads. Public access is not permitted; use a validated server-side function.';

-- Useful indexes for staff inbox and follow-up queues.
create index leads_status_submitted_at_idx
  on public.leads (status, submitted_at desc);

create index leads_call_due_at_idx
  on public.leads (call_due_at)
  where call_due_at is not null;

create index leads_priority_choice_status_idx
  on public.leads (priority_choice, status);

create index leads_mobile_idx
  on public.leads (mobile);

create index leads_email_idx
  on public.leads (lower(email))
  where email is not null;

create index leads_channel_submitted_at_idx
  on public.leads (channel, submitted_at desc)
  where channel is not null;


-- 2. APPEND-ONLY CONSENT HISTORY
-- Insert a separate row for each consent type and each consent event.
-- A later withdrawal or updated consent must be a new row, not an update.

create table public.lead_consents (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null
    references public.leads(id) on delete restrict,

  consent_type text not null
    check (consent_type in ('terms_privacy', 'whatsapp_service_marketing')),

  granted boolean not null,
  wording_version text not null,
  wording_text text not null,

  -- Set by the database, not supplied by the browser.
  recorded_at timestamptz not null default now(),

  -- Optional source label; do not trust client input for audit-critical values.
  source text not null default 'public_registration'
    check (source in ('public_registration', 'crm', 'admin')),

  created_at timestamptz not null default now()
);

comment on table public.lead_consents is
  'Append-only history of customer consent events. Updates and deletes are blocked.';

create index lead_consents_lead_recorded_at_idx
  on public.lead_consents (lead_id, recorded_at desc);

create index lead_consents_type_recorded_at_idx
  on public.lead_consents (consent_type, recorded_at desc);


-- 3. DATABASE-LEVEL APPEND-ONLY PROTECTION
create or replace function public.prevent_lead_consent_mutation()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Consent history is append-only; insert a new event instead.';
end;
$$;

create trigger lead_consents_prevent_update_delete
before update or delete on public.lead_consents
for each row
execute function public.prevent_lead_consent_mutation();

revoke all on function public.prevent_lead_consent_mutation()
from public, anon, authenticated;


-- 4. RLS AND EXPLICIT PRIVILEGES
alter table public.leads enable row level security;
alter table public.lead_consents enable row level security;

-- No direct browser access to customer records.
revoke all on table public.leads from public, anon, authenticated;
revoke all on table public.lead_consents from public, anon, authenticated;

-- The server-side Edge Function uses the service role.
grant usage on schema public to service_role;

grant select, insert, update on table public.leads to service_role;
grant select, insert on table public.lead_consents to service_role;

-- Explicit policies for server-side operations.
create policy "service_role_manage_leads"
on public.leads
for all
to service_role
using (true)
with check (true);

create policy "service_role_read_consents"
on public.lead_consents
for select
to service_role
using (true);

create policy "service_role_insert_consents"
on public.lead_consents
for insert
to service_role
with check (true);

commit;
