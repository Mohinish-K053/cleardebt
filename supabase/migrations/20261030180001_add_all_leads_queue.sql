
-- Admin/executive queue that can include upcoming free leads.
-- Existing get_lead_queue remains unchanged and continues to show
-- only actionable leads.

create or replace function public.get_lead_queue_all(
  p_search text default null,
  p_status text default null,
  p_priority text default null
)
returns table (
  id uuid,
  full_name text,
  mobile text,
  email text,
  preferred_language text,
  channel text,
  priority_choice text,
  priority_payment_status text,
  status text,
  call_due_at timestamptz,
  assigned_to uuid,
  submitted_at timestamptz,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_role text;
  v_is_active boolean;
  v_search text;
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

  if v_role not in ('admin', 'executive') then
    raise exception 'Admin or executive access required'
      using errcode = '42501';
  end if;

  if p_status is not null
     and p_status <> ''
     and p_status not in (
       'new', 'assigned', 'contacted', 'qualified', 'closed'
     ) then
    raise exception 'Invalid lead status'
      using errcode = '22023';
  end if;

  if p_priority is not null
     and p_priority <> ''
     and p_priority not in ('priority_50', 'free') then
    raise exception 'Invalid lead priority'
      using errcode = '22023';
  end if;

  v_search := lower(trim(coalesce(p_search, '')));

  return query
  select
    l.id,
    l.full_name,
    l.mobile,
    l.email,
    l.preferred_language,
    l.channel,
    l.priority_choice,
    l.priority_payment_status,
    l.status,
    l.call_due_at,
    l.assigned_to,
    l.submitted_at,
    l.created_at
  from public.leads l
  where
    (
      v_search = ''
      or lower(l.full_name) like '%' || v_search || '%'
      or l.mobile like '%' || v_search || '%'
      or lower(l.email) like '%' || v_search || '%'
    )
    and (
      coalesce(p_status, '') = ''
      or l.status = p_status
    )
    and (
      coalesce(p_priority, '') = ''
      or l.priority_choice = p_priority
    )
  order by
    case
      when l.priority_choice = 'priority_50'
           and l.priority_payment_status = 'paid' then 0
      when l.priority_choice = 'priority_50' then 1
      else 2
    end,
    l.call_due_at asc nulls last,
    l.submitted_at desc
  limit 200;
end;
$$;

revoke all on function public.get_lead_queue_all(text, text, text)
  from public, anon;

grant execute on function public.get_lead_queue_all(text, text, text)
  to authenticated;
