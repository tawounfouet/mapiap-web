-- B03 - Resolve delivery from the known event set regardless of arrival order.
-- Preserve existing entry-point grants. Serialize acceptance and webhook writes
-- for the same provider ID so a concurrent webhook cannot stay unlinked.

CREATE FUNCTION public.mapiap_sync_email_delivery_state(p_outbox_id uuid)
RETURNS void
LANGUAGE sql
SET search_path = pg_catalog, public
AS $mapiap$
  WITH observed AS (
    SELECT
      bool_or(e.event_type IN ('email.suppressed', 'email.complained')) AS suppressed,
      bool_or(e.event_type = 'email.bounced') AS bounced,
      min(e.occurred_at) FILTER (WHERE e.event_type = 'email.delivered') AS delivered_at,
      bool_or(e.event_type = 'email.failed') AS failed
    FROM public.email_delivery_events AS e
    WHERE e.outbox_id = p_outbox_id
  ), resolved AS (
    SELECT o.id, observed.delivered_at, CASE
      WHEN o.status = 'suppressed' OR observed.suppressed THEN 'suppressed'
      WHEN o.status = 'bounced' OR observed.bounced THEN 'bounced'
      WHEN o.status = 'delivered' OR observed.delivered_at IS NOT NULL THEN 'delivered'
      WHEN observed.failed THEN 'failed'
      ELSE o.status
    END AS status
    FROM public.email_outbox AS o
    CROSS JOIN observed
    WHERE o.id = p_outbox_id
  )
  UPDATE public.email_outbox AS o
  SET status = resolved.status,
      delivered_at = coalesce(resolved.delivered_at, o.delivered_at),
      last_error_code = CASE
        WHEN resolved.status = 'failed' THEN coalesce(o.last_error_code, 'RESEND_EMAIL_FAILED')
        WHEN o.last_error_code = 'RESEND_EMAIL_FAILED' THEN NULL
        ELSE o.last_error_code
      END,
      updated_at = now()
  FROM resolved
  WHERE o.id = resolved.id;
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_sync_email_delivery_state(uuid) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.mapiap_complete_email_outbox(
  p_expected_branch text,
  p_id uuid,
  p_worker text,
  p_status text,
  p_provider_id text,
  p_error_code text,
  p_retry_delay_seconds integer DEFAULT 0
)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
DECLARE
  v_id uuid;
BEGIN
  IF current_setting('neon.branch_id', true) IS DISTINCT FROM p_expected_branch
    OR p_status NOT IN ('accepted', 'retry_pending', 'failed', 'unknown')
    OR p_retry_delay_seconds NOT BETWEEN 0 AND 86400
    OR (p_status = 'accepted' AND nullif(p_provider_id, '') IS NULL)
    OR (p_status <> 'accepted' AND p_provider_id IS NOT NULL)
    OR char_length(coalesce(p_worker, '')) NOT BETWEEN 8 AND 100
  THEN
    RAISE EXCEPTION 'DISPATCH_RESULT_REJECTED' USING ERRCODE = 'P0001';
  END IF;

  IF p_status = 'accepted' THEN
    PERFORM pg_advisory_xact_lock(hashtextextended('mapiap/resend/' || p_provider_id, 0));
  END IF;

  UPDATE public.email_outbox AS o
  SET status = p_status,
      provider_id = CASE WHEN p_status = 'accepted' THEN p_provider_id ELSE o.provider_id END,
      last_error_code = left(p_error_code, 80),
      lease_owner = NULL, leased_until = NULL,
      next_attempt_at = CASE WHEN p_status = 'retry_pending'
        THEN now() + make_interval(secs => p_retry_delay_seconds) ELSE NULL END,
      accepted_at = CASE WHEN p_status = 'accepted' THEN now() ELSE o.accepted_at END,
      updated_at = now()
  WHERE o.id = p_id AND o.lease_owner = p_worker AND o.status = 'leased'
    AND o.leased_until >= now()
  RETURNING o.id INTO v_id;

  IF v_id IS NULL THEN
    RETURN false;
  END IF;

  IF p_status = 'accepted' THEN
    UPDATE public.email_delivery_events AS e SET outbox_id = v_id
    WHERE e.provider_email_id = p_provider_id AND e.outbox_id IS NULL;

    PERFORM public.mapiap_sync_email_delivery_state(v_id);
  END IF;

  RETURN true;
END
$mapiap$;

CREATE OR REPLACE FUNCTION public.mapiap_record_delivery_event(
  p_expected_branch text,
  p_event_id text,
  p_provider_email_id text,
  p_event_type text,
  p_occurred_at timestamptz,
  p_digest text
)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
DECLARE
  v_outbox_id uuid;
  v_inserted uuid;
BEGIN
  IF current_setting('neon.branch_id', true) IS DISTINCT FROM p_expected_branch
    OR char_length(coalesce(p_event_id, '')) NOT BETWEEN 1 AND 200
    OR char_length(coalesce(p_provider_email_id, '')) NOT BETWEEN 1 AND 120
    OR char_length(coalesce(p_event_type, '')) NOT BETWEEN 1 AND 80
    OR p_occurred_at IS NULL OR p_occurred_at > now() + interval '5 minutes'
    OR char_length(coalesce(p_digest, '')) <> 64
  THEN
    RAISE EXCEPTION 'EVENT_REJECTED' USING ERRCODE = 'P0001';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('mapiap/resend/' || p_provider_email_id, 0));

  SELECT o.id INTO v_outbox_id
  FROM public.email_outbox AS o
  WHERE o.provider_id = p_provider_email_id;

  INSERT INTO public.email_delivery_events (
    provider_event_id, provider_email_id, outbox_id,
    event_type, occurred_at, payload_digest, metadata_json
  ) VALUES (
    p_event_id, p_provider_email_id, v_outbox_id,
    p_event_type, p_occurred_at, p_digest, '{}'::jsonb
  )
  ON CONFLICT (provider_event_id) DO NOTHING
  RETURNING id INTO v_inserted;

  IF v_inserted IS NULL THEN
    RETURN false;
  END IF;

  IF v_outbox_id IS NOT NULL THEN
    PERFORM public.mapiap_sync_email_delivery_state(v_outbox_id);
  END IF;
  RETURN true;
END
$mapiap$;

-- Repair pre-existing Contact events that arrived before provider_id was saved.
UPDATE public.email_delivery_events AS e
SET outbox_id = o.id
FROM public.email_outbox AS o
WHERE e.outbox_id IS NULL AND e.provider_email_id = o.provider_id
  AND o.message_type = 'contact_notification' AND o.aggregate_type = 'contact_request';

SELECT public.mapiap_sync_email_delivery_state(o.id)
FROM public.email_outbox AS o
WHERE o.message_type = 'contact_notification' AND o.aggregate_type = 'contact_request'
  AND EXISTS (SELECT 1 FROM public.email_delivery_events AS e WHERE e.outbox_id = o.id);

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0011', 'reconcile contact delivery outcomes and asynchronous provider failures');
