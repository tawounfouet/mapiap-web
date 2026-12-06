-- B03 / 0003: atomic, idempotent public Contact intake.
-- Forward-only; no live email sending and no production migration.
-- All writes occur within one PostgreSQL function call (one transaction).
-- SECURITY DEFINER must be paired with REVOKE PUBLIC + explicit per-role grants.

CREATE FUNCTION public.mapiap_submit_contact(
  p_expected_branch text,
  p_submission_id uuid,
  p_full_name text,
  p_email text,
  p_organization text,
  p_phone text,
  p_message text,
  p_privacy_version text,
  p_sender text,
  p_recipient text
)
RETURNS TABLE (request_id uuid, created boolean, outbox_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
DECLARE
  v_id uuid;
  v_outbox_id uuid;
BEGIN
  IF current_setting('neon.branch_id', true) IS DISTINCT FROM p_expected_branch THEN
    RAISE EXCEPTION 'BRANCH_MISMATCH' USING ERRCODE = 'P0001';
  END IF;

  IF p_submission_id IS NULL
    OR char_length(btrim(coalesce(p_full_name, ''))) NOT BETWEEN 2 AND 120
    OR char_length(coalesce(p_email, '')) NOT BETWEEN 3 AND 254
    OR position('@' IN coalesce(p_email, '')) < 2
    OR char_length(btrim(coalesce(p_message, ''))) NOT BETWEEN 20 AND 4000
    OR char_length(coalesce(p_organization, '')) > 160
    OR char_length(coalesce(p_phone, '')) > 30
    OR p_privacy_version IS NULL OR char_length(p_privacy_version) NOT BETWEEN 1 AND 40
    OR position('@' IN coalesce(p_sender, '')) < 2
    OR position('@' IN coalesce(p_recipient, '')) < 2
  THEN
    RAISE EXCEPTION 'INVALID_CONTACT' USING ERRCODE = '22023';
  END IF;

  -- Low-volume MAPIAP: serialize admission for reliable global/email limits.
  -- Same opaque submission ID is accepted once, including after a retry.
  PERFORM pg_advisory_xact_lock(26060301);

  SELECT c.id INTO v_id
  FROM public.contact_requests c
  WHERE c.submission_id = p_submission_id;

  IF v_id IS NOT NULL THEN
    SELECT o.id INTO v_outbox_id
    FROM public.email_outbox o
    WHERE o.aggregate_type = 'contact_request'
      AND o.aggregate_id = v_id
      AND o.message_type = 'contact_notification';
    RETURN QUERY SELECT v_id, false, v_outbox_id;
    RETURN;
  END IF;

  IF (
    SELECT count(*) FROM public.contact_requests c
    WHERE c.submitted_at > now() - interval '1 minute'
  ) >= 30 OR (
    SELECT count(*) FROM public.contact_requests c
    WHERE lower(c.email) = lower(p_email)
      AND c.submitted_at > now() - interval '1 hour'
  ) >= 5 THEN
    RAISE EXCEPTION 'RATE_LIMITED' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.contact_requests (
    submission_id, full_name, email, organization, phone,
    message, source, status, privacy_notice_version
  )
  VALUES (
    p_submission_id, btrim(p_full_name), lower(btrim(p_email)),
    nullif(btrim(coalesce(p_organization, '')), ''),
    nullif(btrim(coalesce(p_phone, '')), ''),
    btrim(p_message), 'mapiap-web', 'new', p_privacy_version
  )
  RETURNING id INTO v_id;

  INSERT INTO public.email_outbox (
    message_type, aggregate_type, aggregate_id, recipient,
    sender_identity, template_key, template_version,
    payload_json, idempotency_key, status, next_attempt_at
  )
  VALUES (
    'contact_notification', 'contact_request', v_id, p_recipient,
    p_sender, 'contact-notification-v1', 1,
    jsonb_build_object('requestId', v_id::text, 'submittedAt', now()::text),
    'mapiap/contact/' || v_id::text, 'pending', now()
  )
  RETURNING id INTO v_outbox_id;

  RETURN QUERY SELECT v_id, true, v_outbox_id;
END
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_submit_contact(
  text, uuid, text, text, text, text, text, text, text, text
) FROM PUBLIC;

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0003', 'atomic contact intake and SQL admission limits');
