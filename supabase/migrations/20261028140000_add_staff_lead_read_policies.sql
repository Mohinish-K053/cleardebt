
-- Permit active staff to read leads according to their role.
-- No INSERT, UPDATE, or DELETE access is granted to authenticated users here.

create policy "active_admin_read_all_leads"
  on public.leads
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.staff_profiles sp
      where sp.user_id = (select auth.uid())
        and sp.role = 'admin'
        and sp.is_active = true
    )
  );

create policy "active_executive_read_leads"
  on public.leads
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.staff_profiles sp
      where sp.user_id = (select auth.uid())
        and sp.role = 'executive'
        and sp.is_active = true
    )
  );

create policy "active_advocate_read_assigned_leads"
  on public.leads
  for select
  to authenticated
  using (
    assigned_to = (select auth.uid())
    and exists (
      select 1
      from public.staff_profiles sp
      where sp.user_id = (select auth.uid())
        and sp.role = 'advocate'
        and sp.is_active = true
    )
  );

comment on policy "active_admin_read_all_leads" on public.leads is
  'Active admins may read all leads. Mutations require separate policies and server-side authorization.';

comment on policy "active_executive_read_leads" on public.leads is
  'Active executives may read the lead queue. Mutations require separate policies and server-side authorization.';

comment on policy "active_advocate_read_assigned_leads" on public.leads is
  'Active advocates may read only leads assigned to their own auth user ID.';
