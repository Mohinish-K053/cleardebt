
-- Restrict service_role to the intended table operations.
-- Preserve server-side lead management and append-only consent history.

revoke all privileges on table public.leads from service_role;
revoke all privileges on table public.lead_consents from service_role;

grant select, insert, update
  on table public.leads
  to service_role;

grant select, insert
  on table public.lead_consents
  to service_role;
