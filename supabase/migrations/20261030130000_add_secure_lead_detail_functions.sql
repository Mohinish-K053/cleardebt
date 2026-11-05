
-- Secure lead detail and activity reads for authenticated staff.
-- Every function independently checks the active staff profile and lead access.

create or replace function public.get_lead_detail(p_lead_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_active boolean;
  v_lead jsonb;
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

  select to_jsonb(l) - 'assigned_to'
    into v_lead
  from public.leads l
  where l.id = p_lead_id
    and (
      v_role in ('admin', 'executive')
      or l.assigned_to = auth.uid()
    );

  if v_lead is null then
    raise exception 'LEAD_NOT_FOUND' using errcode = 'P0002';
  end if;

  return v_lead;
end;
$$;

create or replace function public.get_lead_activities(p_lead_id uuid)
returns table (
  id uuid,
  activity_type text,
  outcome text,
  note text,
  follow_up_at timestamptz,
  actor_user_id uuid,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_active boolean;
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

  return query
  select
    a.id,
    a.activity_type,
    a.outcome,
    a.note,
    a.follow_up_at,
    a.actor_user_id,
    a.created_at
  from public.lead_activities a
  where a.lead_id = p_lead_id
  order by a.created_at desc
  limit 200;
end;
$$;

revoke all on function public.get_lead_detail(uuid)
  from public, anon;
revoke all on function public.get_lead_activities(uuid)
  from public, anon;

grant execute on function public.get_lead_detail(uuid)
  to authenticated;
grant execute on function public.get_lead_activities(uuid)
  to authenticated;
