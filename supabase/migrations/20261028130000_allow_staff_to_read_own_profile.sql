
-- Allow authenticated staff to read only their own profile.
-- Role changes remain restricted to trusted server-side administration.

grant select on table public.staff_profiles to authenticated;

create policy "staff_read_own_profile"
  on public.staff_profiles
  for select
  to authenticated
  using (user_id = (select auth.uid()));
