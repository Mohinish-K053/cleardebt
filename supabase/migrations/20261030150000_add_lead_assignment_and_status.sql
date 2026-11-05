
-- Secure lead assignment and status management.
-- All authorization checks happen inside PostgreSQL.

create or replace function public.assign_lead(
  p_lead_id uuid,
  p_assignee_user_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_active boolean;
  v_assignee_active boolean;
  v_old_assignee uuid;
  v_old_status text;
begin
  if auth.uid() is null then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select sp.role, sp.is_active
    into v_role, v_active
  from public.staff_profiles sp
  where sp.user_id = auth.uid();

  if not found or v_role <> 'admin' or v_active is distinct from true then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select sp.is_active
    into v_assignee_active
  from public.staff_profiles sp
  where sp.user_id = p_assignee_user_id
    and sp.role in ('admin', 'executive', 'advocate');

  if not found or v_assignee_active is distinct from true then
    raise exception 'ASSIGNEE_NOT_ACTIVE' using errcode = '22023';
  end if;

  select l.assigned_to, l.status
    into v_old_assignee, v_old_status
  from public.leads l
  where l.id = p_lead_id
  for update;

  if not found then
    raise exception 'LEAD_NOT_FOUND' using errcode = 'P0002';
  end if;

  update public.leads
  set assigned_to = p_assignee_user_id,
      status = case when status = 'new' then 'assigned' else status end,
      updated_at = now()
  where id = p_lead_id;

  insert into public.lead_activities (
    lead_id, actor_user_id, activity_type, outcome, note
  )
  values (
    p_lead_id,
    auth.uid(),
    'assignment',
    'Lead assigned',
    format(
      'Assignee changed from %s to %s; previous status: %s',
      coalesce(v_old_assignee::text, 'unassigned'),
      p_assignee_user_id::text,
      v_old_status
    )
  );

  return p_lead_id;
end;
$$;


create or replace function public.update_lead_status(
  p_lead_id uuid,
  p_new_status text,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_active boolean;
  v_old_status text;
begin
  if auth.uid() is null then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select sp.role, sp.is_active
    into v_role, v_active
  from public.staff_profiles sp
  where sp.user_id = auth.uid();

  if not found
     or v_active is distinct from true
     or v_role not in ('admin', 'executive') then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if p_new_status not in ('new', 'assigned', 'contacted', 'qualified', 'closed') then
    raise exception 'INVALID_STATUS' using errcode = '22023';
  end if;

  if p_note is not null and char_length(p_note) > 5000 then
    raise exception 'NOTE_TOO_LONG' using errcode = '22023';
  end if;

  select l.status
    into v_old_status
  from public.leads l
  where l.id = p_lead_id
  for update;

  if not found then
    raise exception 'LEAD_NOT_FOUND' using errcode = 'P0002';
  end if;

  if v_old_status = p_new_status then
    return p_lead_id;
  end if;

  update public.leads
  set status = p_new_status,
      updated_at = now()
  where id = p_lead_id;

  insert into public.lead_activities (
    lead_id, actor_user_id, activity_type, outcome, note
  )
  values (
    p_lead_id,
    auth.uid(),
    'status_change',
    format('%s → %s', v_old_status, p_new_status),
    nullif(trim(p_note), '')
  );

  return p_lead_id;
end;
$$;

revoke all on function public.assign_lead(uuid, uuid)
  from public, anon;
revoke all on function public.update_lead_status(uuid, text, text)
  from public, anon;

grant execute on function public.assign_lead(uuid, uuid)
  to authenticated;
grant execute on function public.update_lead_status(uuid, text, text)
  to authenticated;
