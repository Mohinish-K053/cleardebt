
begin;

-- Test only: all inserted data is rolled back.
do $test$
declare
  test_lead_id uuid;
  test_consent_id uuid;
  update_blocked boolean := false;
  delete_blocked boolean := false;
begin
  insert into public.leads (
    full_name,
    mobile,
    whatsapp_number,
    preferred_language,
    employment_status,
    debt_type,
    issue_details,
    collection_call_frequency,
    concern_severity,
    priority_choice,
    priority_payment_status
  )
  values (
    'TEST ONLY - Rollback',
    '0000000000',
    '0000000000',
    'en',
    'other',
    'personal_loan',
    'Temporary consent trigger test',
    'no',
    'low',
    'free',
    'not_applicable'
  )
  returning id into test_lead_id;

  insert into public.lead_consents (
    lead_id,
    consent_type,
    granted,
    wording_version,
    wording_text
  )
  values (
    test_lead_id,
    'terms_privacy',
    true,
    'test-only',
    'TEST ONLY - Rollback'
  )
  returning id into test_consent_id;

  begin
    update public.lead_consents
    set wording_text = 'Unexpected update'
    where id = test_consent_id;
  exception
    when raise_exception then
      update_blocked := true;
  end;

  begin
    delete from public.lead_consents
    where id = test_consent_id;
  exception
    when raise_exception then
      delete_blocked := true;
  end;

  raise notice 'UPDATE blocked: %', update_blocked;
  raise notice 'DELETE blocked: %', delete_blocked;

  if not update_blocked or not delete_blocked then
    raise exception 'Consent immutability test failed.';
  end if;
end;
$test$;

rollback;
