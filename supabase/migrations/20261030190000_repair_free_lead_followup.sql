
-- Repair free-lead scheduling without recreating existing settings.

insert into public.registration_settings (
  setting_key,
  setting_value
)
values ('free_lead_follow_up_days', 2)
on conflict (setting_key) do nothing;

create or replace function public.set_free_lead_follow_up()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_days integer;
begin
  if new.priority_choice = 'free'
     and new.call_due_at is null then

    select rs.setting_value
      into v_days
    from public.registration_settings rs
    where rs.setting_key = 'free_lead_follow_up_days';

    if v_days is null then
      v_days := 2;
    end if;

    new.call_due_at := now() + make_interval(days => v_days);
  end if;

  return new;
end;
$$;

revoke all on function public.set_free_lead_follow_up()
  from public, anon, authenticated;

drop trigger if exists set_free_lead_follow_up_before_insert
  on public.leads;

create trigger set_free_lead_follow_up_before_insert
before insert on public.leads
for each row
execute function public.set_free_lead_follow_up();

update public.leads
set call_due_at = submitted_at + interval '2 days'
where priority_choice = 'free'
  and call_due_at is null;
