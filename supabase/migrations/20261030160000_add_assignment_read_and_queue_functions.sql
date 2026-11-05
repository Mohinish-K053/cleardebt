
-- Secure assignment reads for the CRM.
-- Only active admins can list assignable staff.
-- Active admins/executives can read assignment state for any lead.
-- Active advocates can read assignment state only for leads assigned to them.

create or replace function public.get_assignable_staff()
returns table (
  user_id uuid,
  display_name text,
  role text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  if not exists (
    select 1
    from public.staff_profiles sp
    where sp.user_id = v_user_id
      and sp.role = 'admin'
      and sp.is_active = true
  ) then
    raise exception 'Active admin access required'
      using errcode = '42501';
  end if;

  return query
  select
    sp.user_id,
    sp.display_name,
    sp.role
  from public.staff_profiles sp
  where sp.is_active = true
    and sp.role in ('admin', 'executive', 'advocate')
  order by sp.display_name;
end;
$$;

revoke all on function public.get_assignable_staff()
  from public, anon;

grant execute on function public.get_assignable_staff()
  to authenticated;


create or replace function public.get_lead_assignment_state(
  p_lead_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_role text;
  v_is_active boolean;
  v_assigned_to uuid;
  v_status text;
begin
  v_user_id := auth.uid();

  if v_user_id is null then
    raise exception 'Authentication required'
      using errcode = '42501';
  end if;

  select sp.role, sp.is_active
    into v_role, v_is_active
  from public.staff_profiles sp
  where sp.user_id = v_user_id;

  if not found or v_is_active is distinct from true then
    raise exception 'Active staff access required'
      using errcode = '42501';
  end if;

  if v_role not in ('admin', 'executive', 'advocate') then
    raise exception 'Staff role not permitted'
      using errcode = '42501';
  end if;

  select l.assigned_to, l.status
    into v_assigned_to, v_status
  from public.leads l
  where l.id = p_lead_id
    and (
      v_role in ('admin', 'executive')
      or l.assigned_to = v_user_id
    );

  if not found then
    raise exception 'Lead not found or access denied'
      using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'assigned_to', v_assigned_to,
    'status', v_status
  );
end;
$$;

revoke all on function public.get_lead_assignment_state(uuid)
  from public, anon;

grant execute on function public.get_lead_assignment_state(uuid)
  to authenticated;
