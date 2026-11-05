
-- Secure, append-only activity logging for authorized staff.
-- Follow-up timestamps are also reflected in leads.call_due_at.

create or replace function public.record_lead_activity(
  p_lead_id uuid,
  p_activity_type text,
  p_outcome text default null,
  p_note text default null,
  p_follow_up_at timestamptz default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_active boolean;
  v_activity_id uuid;
begin
  if auth.uid() is null then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select sp.role, sp.is_active
    into v_role, v_active
  from public.staff_profiles sp
  where sp.user_id = auth.uid();

  if not found or v_active is distinct from true
     or v_role not in ('admin', 'executive', 'advocate') then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if p_activity_type not in ('call', 'note', 'follow_up') then
    raise exception 'INVALID_ACTIVITY_TYPE' using errcode = '22023';
  end if;

  if p_outcome is not null and char_length(p_outcome) > 100 then
    raise exception 'OUTCOME_TOO_LONG' using errcode = '22023';
  end if;

  if p_note is not null and char_length(p_note) > 5000 then
    raise exception 'NOTE_TOO_LONG' using errcode = '22023';
  end if;

  if p_activity_type = 'follow_up' and p_follow_up_at is null then
    raise exception 'FOLLOW_UP_DATE_REQUIRED' using errcode = '22023';
  end if;

  if p_follow_up_at is not null
     and p_follow_up_at < now() - interval '5 minutes' then
    raise exception 'FOLLOW_UP_DATE_IN_PAST' using errcode = '22023';
  end if;

  if not exists (
    select 1
    from public.leads l
    where l.id = p_lead_id
      and (
        v_role in ('admin', 'executive')
        or l.assigned_to = auth.uid()
      )
  ) then
    raise exception 'LEAD_NOT_FOUND' using errcode = 'P0002';
  end if;

  insert into public.lead_activities (
    lead_id,
    actor_user_id,
    activity_type,
    outcome,
    note,
    follow_up_at
  )
  values (
    p_lead_id,
    auth.uid(),
    p_activity_type,
    nullif(trim(p_outcome), ''),
    nullif(trim(p_note), ''),
    p_follow_up_at
  )
  returning id into v_activity_id;

  if p_follow_up_at is not null then
    update public.leads
    set call_due_at = p_follow_up_at,
        updated_at = now()
    where id = p_lead_id;
  end if;

  return v_activity_id;
end;
$$;

revoke all on function public.record_lead_activity(
  uuid, text, text, text, timestamptz
) from public, anon;

grant execute on function public.record_lead_activity(
  uuid, text, text, text, timestamptz
) to authenticated;
