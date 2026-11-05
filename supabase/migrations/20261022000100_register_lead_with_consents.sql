-- Atomically create a public-registration lead and its two consent records.
-- Only service_role may execute this function.
-- Turnstile verification must happen in the server API before this function is called.

create or replace function public.register_lead_with_consents(
  p_full_name text,
  p_mobile text,
  p_email text,
  p_address text,
  p_whatsapp_number text,
  p_preferred_language text,
  p_employment_status text,
  p_employment_details text,
  p_credit_card_debt_amount numeric,
  p_personal_loan_amount numeric,
  p_debt_type text,
  p_issue_details text,
  p_collection_call_frequency text,
  p_concern_severity text,
  p_collection_call_details text,
  p_priority_choice text,
  p_utm_source text,
  p_utm_medium text,
  p_utm_campaign text,
  p_utm_term text,
  p_utm_content text,
  p_gclid text,
  p_fbclid text,
  p_referrer_url text,
  p_landing_page text,
  p_device_type text,
  p_detected_language text,
  p_channel text,
  p_terms_wording_version text,
  p_terms_wording_text text,
  p_whatsapp_wording_version text,
  p_whatsapp_wording_text text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_lead_id uuid;
begin
  -- Validate required values and allowlisted form options.
  if p_full_name is null or length(btrim(p_full_name)) = 0
     or length(p_full_name) > 200 then
    raise exception 'Invalid full name' using errcode = '22023';
  end if;

  if p_mobile is null or length(btrim(p_mobile)) = 0
     or length(p_mobile) > 30 then
    raise exception 'Invalid mobile number' using errcode = '22023';
  end if;

  if p_email is null or length(btrim(p_email)) = 0
     or length(p_email) > 254 then
    raise exception 'Invalid email' using errcode = '22023';
  end if;

  if p_address is null or length(btrim(p_address)) = 0
     or length(p_address) > 1000 then
    raise exception 'Invalid address' using errcode = '22023';
  end if;

  if p_whatsapp_number is null
     or length(btrim(p_whatsapp_number)) = 0
     or length(p_whatsapp_number) > 30 then
    raise exception 'Invalid WhatsApp number' using errcode = '22023';
  end if;

  if p_preferred_language is null or p_preferred_language not in ('en', 'hi', 'mr') then
    raise exception 'Invalid preferred language' using errcode = '22023';
  end if;

  if p_employment_status is null or p_employment_status not in (
    'salaried', 'self-employed', 'unemployed', 'retired', 'other'
  ) then
    raise exception 'Invalid employment status' using errcode = '22023';
  end if;

  if p_employment_details is not null
     and length(p_employment_details) > 200 then
    raise exception 'Employment details too long' using errcode = '22023';
  end if;

  if p_credit_card_debt_amount is null
     or p_credit_card_debt_amount < 0
     or p_credit_card_debt_amount > 1000000000000 then
    raise exception 'Invalid credit card debt amount' using errcode = '22023';
  end if;

  if p_personal_loan_amount is null
     or p_personal_loan_amount < 0
     or p_personal_loan_amount > 1000000000000 then
    raise exception 'Invalid personal loan amount' using errcode = '22023';
  end if;

  if p_debt_type is null or p_debt_type not in (
    'personal-loan', 'credit-card', 'both', 'other'
  ) then
    raise exception 'Invalid debt type' using errcode = '22023';
  end if;

  if p_issue_details is null
     or length(btrim(p_issue_details)) = 0
     or length(p_issue_details) > 3000 then
    raise exception 'Invalid issue details' using errcode = '22023';
  end if;

  if p_collection_call_frequency is null or p_collection_call_frequency not in ('yes', 'no', 'sometimes') then
    raise exception 'Invalid collection call frequency' using errcode = '22023';
  end if;

  if p_concern_severity is null or p_concern_severity not in ('low', 'medium', 'high') then
    raise exception 'Invalid concern severity' using errcode = '22023';
  end if;

  if p_collection_call_details is not null
     and length(p_collection_call_details) > 2000 then
    raise exception 'Collection call details too long' using errcode = '22023';
  end if;

  if p_priority_choice is null or p_priority_choice not in ('priority', 'free') then
    raise exception 'Invalid priority choice' using errcode = '22023';
  end if;

  if p_detected_language is not null
     and p_detected_language not in ('en', 'hi', 'mr') then
    raise exception 'Invalid detected language' using errcode = '22023';
  end if;

  if p_channel is null or p_channel not in (
    'google_ads', 'meta_ads', 'search', 'social', 'direct', 'referral'
  ) then
    raise exception 'Invalid channel' using errcode = '22023';
  end if;

  -- Bound optional attribution values.
  if length(p_utm_source) > 500
     or length(p_utm_medium) > 500
     or length(p_utm_campaign) > 500
     or length(p_utm_term) > 500
     or length(p_utm_content) > 500
     or length(p_gclid) > 1000
     or length(p_fbclid) > 1000
     or length(p_referrer_url) > 2000
     or length(p_landing_page) > 2000
     or length(p_device_type) > 100 then
    raise exception 'Attribution value too long' using errcode = '22023';
  end if;

  -- Both consents are required and their wording must be supplied by the server.
  if p_terms_wording_version is distinct from 'v1'
     or p_terms_wording_text is distinct from
        'I have read and agree to the Terms of Service and acknowledge the Privacy Policy. *' then
    raise exception 'Invalid terms/privacy consent evidence' using errcode = '22023';
  end if;

  if p_whatsapp_wording_version is distinct from 'v1'
     or p_whatsapp_wording_text is distinct from
        'I expressly consent to Clear DebtWay contacting me on WhatsApp at the number provided for service-related communication and promotional/marketing messages. I understand that this consent is required for this registration flow. *' then
    raise exception 'Invalid WhatsApp consent evidence' using errcode = '22023';
  end if;

  insert into public.leads (
    full_name,
    mobile,
    email,
    address,
    whatsapp_number,
    preferred_language,
    employment_status,
    employment_details,
    credit_card_debt_amount,
    personal_loan_amount,
    debt_type,
    issue_details,
    collection_call_frequency,
    concern_severity,
    collection_call_details,
    priority_choice,
    priority_payment_status,
    utm_source,
    utm_medium,
    utm_campaign,
    utm_term,
    utm_content,
    gclid,
    fbclid,
    referrer_url,
    landing_page,
    device_type,
    detected_language,
    channel,
    submitted_at
  )
  values (
    p_full_name,
    p_mobile,
    p_email,
    p_address,
    p_whatsapp_number,
    p_preferred_language,
    p_employment_status,
    nullif(btrim(p_employment_details), ''),
    p_credit_card_debt_amount,
    p_personal_loan_amount,
    p_debt_type,
    p_issue_details,
    p_collection_call_frequency,
    p_concern_severity,
    nullif(btrim(p_collection_call_details), ''),
    case
      when p_priority_choice = 'priority' then 'priority_50'
      else 'free'
    end,
    case
      when p_priority_choice = 'priority' then 'pending'
      else 'not_applicable'
    end,
    nullif(p_utm_source, ''),
    nullif(p_utm_medium, ''),
    nullif(p_utm_campaign, ''),
    nullif(p_utm_term, ''),
    nullif(p_utm_content, ''),
    nullif(p_gclid, ''),
    nullif(p_fbclid, ''),
    nullif(p_referrer_url, ''),
    nullif(p_landing_page, ''),
    nullif(p_device_type, ''),
    nullif(p_detected_language, ''),
    p_channel,
    pg_catalog.now()
  )
  returning id into v_lead_id;

  insert into public.lead_consents (
    lead_id,
    consent_type,
    granted,
    wording_version,
    wording_text,
    recorded_at,
    source
  )
  values
    (
      v_lead_id,
      'terms_privacy',
      true,
      p_terms_wording_version,
      p_terms_wording_text,
      pg_catalog.now(),
      'public_registration'
    ),
    (
      v_lead_id,
      'whatsapp_service_marketing',
      true,
      p_whatsapp_wording_version,
      p_whatsapp_wording_text,
      pg_catalog.now(),
      'public_registration'
    );

  return v_lead_id;
end;
$function$;

-- Remove default execution rights and explicitly allow only the server role.
revoke all on function public.register_lead_with_consents(
  text, text, text, text, text, text, text, text, numeric, numeric,
  text, text, text, text, text, text,
  text, text, text, text, text, text, text, text, text, text, text, text,
  text, text, text, text
) from public, anon, authenticated;

grant execute on function public.register_lead_with_consents(
  text, text, text, text, text, text, text, text, numeric, numeric,
  text, text, text, text, text, text,
  text, text, text, text, text, text, text, text, text, text, text, text,
  text, text, text, text
) to service_role;
