-- Run against an isolated test database after applying migrations. Fixtures roll back.
BEGIN;
SET LOCAL neon.branch_id = 'mapiap-test';

DO $test$
DECLARE
  submission_id uuid := gen_random_uuid();
  outbox_id uuid;
  provider_id text := 'test-provider-' || submission_id::text;
  worker_id text := 'test-worker';
  event_time timestamptz := now() - interval '1 minute';
  digest text := repeat('a', 64);
  status_value text;
  error_value text;
  delivery_time timestamptz;
BEGIN
  SELECT c.outbox_id INTO STRICT outbox_id
  FROM public.mapiap_submit_contact(
    'mapiap-test', submission_id, 'Test MAPIAP', 'visitor@example.test',
    '', '', 'Synthetic contact, no email sent.', 'test',
    'sender@example.test', 'recipient@example.test'
  ) AS c;

  IF NOT EXISTS (
    SELECT 1 FROM public.mapiap_claim_email_outbox('mapiap-test', worker_id, 1) AS job
    WHERE job.id = outbox_id
  ) THEN RAISE EXCEPTION 'Expected a lease'; END IF;

  IF NOT public.mapiap_record_delivery_event(
    'mapiap-test', 'failure-before-acceptance', provider_id, 'email.failed', event_time, digest
  ) THEN RAISE EXCEPTION 'Expected new failure event'; END IF;

  IF NOT public.mapiap_complete_email_outbox(
    'mapiap-test', outbox_id, worker_id, 'accepted', provider_id, NULL, 0
  ) THEN RAISE EXCEPTION 'Expected acceptance to reconcile an early event'; END IF;

  SELECT o.status, o.last_error_code INTO status_value, error_value
  FROM public.email_outbox AS o WHERE o.id = outbox_id;
  IF status_value IS DISTINCT FROM 'failed' OR error_value IS DISTINCT FROM 'RESEND_EMAIL_FAILED' THEN
    RAISE EXCEPTION 'Expected failed with a reason, got % / %', status_value, error_value;
  END IF;

  IF public.mapiap_record_delivery_event(
    'mapiap-test', 'failure-before-acceptance', provider_id, 'email.failed', event_time, digest
  ) THEN RAISE EXCEPTION 'Duplicate event was applied'; END IF;

  PERFORM public.mapiap_record_delivery_event(
    'mapiap-test', 'sent-after-failure', provider_id, 'email.sent', event_time, digest
  );
  SELECT o.status INTO status_value FROM public.email_outbox AS o WHERE o.id = outbox_id;
  IF status_value IS DISTINCT FROM 'failed' THEN
    RAISE EXCEPTION 'A late sent event must preserve failure';
  END IF;

  PERFORM public.mapiap_record_delivery_event(
    'mapiap-test', 'delivery', provider_id, 'email.delivered', event_time, digest
  );
  PERFORM public.mapiap_record_delivery_event(
    'mapiap-test', 'failure-after-delivery', provider_id, 'email.failed', event_time, digest
  );
  SELECT o.status, o.delivered_at, o.last_error_code INTO status_value, delivery_time, error_value
  FROM public.email_outbox AS o WHERE o.id = outbox_id;
  IF status_value IS DISTINCT FROM 'delivered' OR delivery_time IS DISTINCT FROM event_time
    OR error_value IS NOT NULL THEN
    RAISE EXCEPTION 'Expected preserved delivery and cleared failure reason';
  END IF;

  PERFORM public.mapiap_record_delivery_event(
    'mapiap-test', 'bounce', provider_id, 'email.bounced', event_time, digest
  );
  PERFORM public.mapiap_record_delivery_event(
    'mapiap-test', 'late-delivery', provider_id, 'email.delivered', event_time, digest
  );
  SELECT o.status INTO status_value FROM public.email_outbox AS o WHERE o.id = outbox_id;
  IF status_value IS DISTINCT FROM 'bounced' THEN RAISE EXCEPTION 'Expected bounced'; END IF;
END
$test$;

ROLLBACK;
