-- B03 / 0005: contact-only dispatch isolation.
-- Replaces the 0004 function without changing its signature or grants.
-- Prevents a contact dispatcher from claiming future invitation/editorial jobs.

CREATE OR REPLACE FUNCTION public.mapiap_claim_email_outbox(
  p_expected_branch text,
  p_worker text,
  p_limit integer DEFAULT 10
)
RETURNS TABLE (
  id uuid,
  recipient text,
  sender_identity text,
  idempotency_key text,
  payload_json jsonb,
  attempt_count integer,
  created_at timestamptz
)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
BEGIN
  IF current_setting('neon.branch_id', true) IS DISTINCT FROM p_expected_branch
    OR char_length(coalesce(p_worker, '')) NOT BETWEEN 8 AND 100
    OR p_limit NOT BETWEEN 1 AND 20 THEN
    RAISE EXCEPTION 'DISPATCH_CONFIG_REJECTED' USING ERRCODE = 'P0001';
  END IF;

  UPDATE public.email_outbox AS o
  SET status = 'unknown', leased_until = NULL, lease_owner = NULL,
      last_error_code = 'LEASE_EXPIRED_UNCERTAIN', updated_at = now()
  WHERE o.status = 'leased' AND o.leased_until < now()
    AND o.message_type = 'contact_notification'
    AND o.aggregate_type = 'contact_request';

  RETURN QUERY
  WITH ready AS (
    SELECT o.id AS job_id
    FROM public.email_outbox AS o
    WHERE o.status IN ('pending', 'retry_pending')
      AND o.message_type = 'contact_notification'
      AND o.aggregate_type = 'contact_request'
      AND (o.next_attempt_at IS NULL OR o.next_attempt_at <= now())
      AND o.attempt_count < 5
    ORDER BY o.created_at ASC, o.id ASC
    FOR UPDATE SKIP LOCKED LIMIT p_limit
  )
  UPDATE public.email_outbox AS o
  SET status = 'leased',
      lease_owner = p_worker,
      leased_until = now() + interval '90 seconds',
      attempt_count = o.attempt_count + 1,
      updated_at = now()
  FROM ready
  WHERE o.id = ready.job_id
  RETURNING o.id, o.recipient::text, o.sender_identity::text,
    o.idempotency_key::text, o.payload_json, o.attempt_count, o.created_at;
END
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_claim_email_outbox(text, text, integer) FROM PUBLIC;

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0005', 'scope dispatcher to contact notifications');
