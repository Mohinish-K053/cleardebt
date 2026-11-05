begin;

do $test$
declare
  v_lead_id uuid;
begin
  v_lead_id := public.register_lead_with_consents(
    'ROLLBACK TEST - DO NOT KEEP',
    '9000000000',
    'rollback-test@example.invalid',
    'Temporary test address',
    '9000000000',
    'en',
    'salaried',
    null,
    0,
    0,
    'both',
    'Temporary test issue details',
    'no',
    'low',
    null,
    'free',
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    'test',
    'en',
    'direct',
    'v1',
    'I have read and agree to the Terms of Service and acknowledge the Privacy Policy. *',
    'v1',
    'I expressly consent to Clear DebtWay contacting me on WhatsApp at the number provided for service-related communication and promotional/marketing messages. I understand that this consent is required for this registration flow. *'
  );

  if v_lead_id is null then
    raise exception 'TEST FAILED: function returned no lead ID';
  end if;

  if (
    select count(*)
    from public.lead_consents
    where lead_id = v_lead_id
  ) <> 2 then
    raise exception 'TEST FAILED: expected exactly two consent records';
  end if;

  raise exception 'TEST ROLLBACK: function succeeded and both consent records were created; transaction will be rolled back';
end;
$test$;

rollback;
