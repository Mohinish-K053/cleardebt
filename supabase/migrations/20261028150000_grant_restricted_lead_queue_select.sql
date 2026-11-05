
-- Grant authenticated staff access only to the initial lead-queue columns.
-- Existing RLS policies continue to control which lead rows are visible.

grant select (
  id,
  full_name,
  mobile,
  email,
  preferred_language,
  channel,
  priority_choice,
  priority_payment_status,
  status,
  call_due_at,
  assigned_to,
  submitted_at,
  created_at
)
on table public.leads
to authenticated;

comment on column public.leads.full_name is
  'Customer name. Authenticated access is limited by column grants and lead RLS policies.';
