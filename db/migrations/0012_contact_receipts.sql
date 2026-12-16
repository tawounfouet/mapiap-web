-- Persist the receipt in the same transaction as the contact and its existing
-- internal notification. Retries of older submissions never backfill a receipt.
CREATE FUNCTION public.mapiap_submit_contact_with_receipt(
  p_expected_branch text, p_submission_id uuid, p_full_name text, p_email text,
  p_organization text, p_phone text, p_message text, p_privacy_version text,
  p_sender text, p_recipient text, p_enqueue_receipt boolean
)
RETURNS TABLE (request_id uuid, created boolean, outbox_id uuid)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
DECLARE
  intake record;
BEGIN
  SELECT * INTO STRICT intake FROM public.mapiap_submit_contact(
    p_expected_branch, p_submission_id, p_full_name, p_email, p_organization,
    p_phone, p_message, p_privacy_version, p_sender, p_recipient
  );

  IF intake.created AND p_enqueue_receipt IS TRUE THEN
    INSERT INTO public.email_outbox (
      message_type, aggregate_type, aggregate_id, recipient, sender_identity,
      template_key, template_version, payload_json, idempotency_key,
      status, next_attempt_at
    )
    SELECT 'contact_ack', 'contact_request', c.id, c.email, p_sender,
      'contact-ack-v1', 1, jsonb_build_object('requestId', c.id::text),
      'mapiap/contact-ack/' || c.id::text, 'pending', now()
    FROM public.contact_requests AS c WHERE c.id = intake.request_id;
  END IF;

  RETURN QUERY SELECT intake.request_id::uuid, intake.created::boolean, intake.outbox_id::uuid;
END
$mapiap$;

-- A form submission can only dispatch its own jobs. Cron and manual recovery
-- can omit the submission ID and reclaim ready jobs across submissions.
CREATE FUNCTION public.mapiap_claim_contact_emails(
  p_expected_branch text, p_worker text, p_limit integer,
  p_submission_id uuid, p_allow_receipts boolean
)
RETURNS TABLE (
  id uuid, recipient text, sender_identity text, message_type text,
  idempotency_key text, payload_json jsonb, attempt_count integer
)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
BEGIN
  IF current_setting('neon.branch_id', true) IS DISTINCT FROM p_expected_branch
    OR char_length(coalesce(p_worker, '')) NOT BETWEEN 8 AND 100
    OR p_limit IS NULL OR p_limit NOT BETWEEN 1 AND 20 THEN
    RAISE EXCEPTION 'DISPATCH_CONFIG_REJECTED' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.email_outbox AS o
  SET status = 'unknown', leased_until = NULL, lease_owner = NULL,
      last_error_code = 'LEASE_EXPIRED_UNCERTAIN', updated_at = now()
  FROM public.contact_requests AS c
  WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
    AND o.status = 'leased' AND o.leased_until < now()
    AND (p_submission_id IS NULL OR c.submission_id = p_submission_id)
    AND o.message_type IN ('contact_notification', 'contact_ack');

  RETURN QUERY
  WITH ready AS (
    SELECT o.id AS job_id
    FROM public.email_outbox AS o
    JOIN public.contact_requests AS c ON c.id = o.aggregate_id
    WHERE o.aggregate_type = 'contact_request'
      AND (p_submission_id IS NULL OR c.submission_id = p_submission_id)
      AND (
        o.message_type = 'contact_notification'
        OR (p_allow_receipts IS TRUE AND o.message_type = 'contact_ack' AND o.recipient = c.email)
      )
      AND o.status IN ('pending', 'retry_pending')
      AND (o.next_attempt_at IS NULL OR o.next_attempt_at <= now())
      AND o.attempt_count < 5
    ORDER BY o.created_at, o.id
    FOR UPDATE OF o SKIP LOCKED LIMIT p_limit
  )
  UPDATE public.email_outbox AS o
  SET status = 'leased', lease_owner = p_worker,
      leased_until = now() + interval '90 seconds',
      attempt_count = o.attempt_count + 1, updated_at = now()
  FROM ready WHERE o.id = ready.job_id
  RETURNING o.id, o.recipient::text, o.sender_identity::text, o.message_type::text,
    o.idempotency_key::text, o.payload_json, o.attempt_count;
END
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_submit_contact_with_receipt(
  text, uuid, text, text, text, text, text, text, text, text, boolean
) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.mapiap_claim_contact_emails(text, text, integer, uuid, boolean) FROM PUBLIC;

-- Preserve branch-specific grants without hard-coding development role names.
DO $grants$
DECLARE
  mapping record;
  grantee_name name;
BEGIN
  FOR mapping IN SELECT * FROM (VALUES
    ('public.mapiap_submit_contact(text,uuid,text,text,text,text,text,text,text,text)'::regprocedure,
     'public.mapiap_submit_contact_with_receipt(text,uuid,text,text,text,text,text,text,text,text,boolean)'::regprocedure),
    ('public.mapiap_claim_email_outbox(text,text,integer)'::regprocedure,
     'public.mapiap_claim_contact_emails(text,text,integer,uuid,boolean)'::regprocedure)
  ) AS funcs(previous_function, new_function)
  LOOP
    FOR grantee_name IN
      SELECT r.rolname FROM pg_proc AS p
      CROSS JOIN LATERAL aclexplode(p.proacl) AS a
      JOIN pg_roles AS r ON r.oid = a.grantee
      WHERE p.oid = mapping.previous_function AND a.privilege_type = 'EXECUTE'
        AND a.grantee <> p.proowner
    LOOP
      EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I', mapping.new_function, grantee_name);
    END LOOP;
  END LOOP;
END
$grants$;

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0012', 'atomic contact receipts and submission-scoped email dispatch');
