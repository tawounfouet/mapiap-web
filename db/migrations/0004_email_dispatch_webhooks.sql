-- B03 / 0004: bounded lease dispatcher + signed-webhook persistence functions.
-- No long-running SQL locks around Resend HTTP calls. Only explicit roles can execute.

CREATE FUNCTION public.mapiap_claim_email_outbox(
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

  -- An expired lease may have sent a message before the process crashed.
  -- Never resend automatically: reconcile manually or via provider evidence.
  UPDATE public.email_outbox AS o
  SET status = 'unknown', leased_until = NULL, lease_owner = NULL,
      last_error_code = 'LEASE_EXPIRED_UNCERTAIN', updated_at = now()
  WHERE o.status = 'leased' AND o.leased_until < now();

  RETURN QUERY
  WITH ready AS (
    SELECT o.id AS job_id
    FROM public.email_outbox AS o
    WHERE o.status IN ('pending', 'retry_pending')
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

CREATE FUNCTION public.mapiap_complete_email_outbox(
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

    -- Handle webhook-before-acceptance without regressing terminal states.
    UPDATE public.email_outbox AS o
    SET status = CASE
      WHEN EXISTS (
        SELECT 1 FROM public.email_delivery_events e
        WHERE e.outbox_id = v_id AND e.event_type IN ('email.suppressed', 'email.complained')
      ) THEN 'suppressed'
      WHEN EXISTS (
        SELECT 1 FROM public.email_delivery_events e
        WHERE e.outbox_id = v_id AND e.event_type = 'email.bounced'
      ) THEN 'bounced'
      WHEN EXISTS (
        SELECT 1 FROM public.email_delivery_events e
        WHERE e.outbox_id = v_id AND e.event_type = 'email.delivered'
      ) THEN 'delivered'
      ELSE o.status
    END,
    delivered_at = CASE
      WHEN EXISTS (
        SELECT 1 FROM public.email_delivery_events e
        WHERE e.outbox_id = v_id AND e.event_type = 'email.delivered'
      ) THEN now()
      ELSE o.delivered_at END
    WHERE o.id = v_id;
  END IF;

  RETURN true;
END
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_complete_email_outbox(
  text, uuid, text, text, text, text, integer
) FROM PUBLIC;

CREATE FUNCTION public.mapiap_record_delivery_event(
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
    UPDATE public.email_outbox AS o
    SET status = CASE
      WHEN p_event_type IN ('email.suppressed', 'email.complained') THEN 'suppressed'
      WHEN p_event_type = 'email.bounced' AND o.status <> 'suppressed' THEN 'bounced'
      WHEN p_event_type = 'email.delivered'
        AND o.status NOT IN ('suppressed', 'bounced') THEN 'delivered'
      WHEN p_event_type = 'email.sent'
        AND o.status IN ('pending', 'leased', 'retry_pending') THEN 'accepted'
      ELSE o.status
    END,
    delivered_at = CASE
      WHEN p_event_type = 'email.delivered' THEN coalesce(o.delivered_at, p_occurred_at)
      ELSE o.delivered_at
    END,
    updated_at = now()
    WHERE o.id = v_outbox_id;
  END IF;
  RETURN true;
END
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_record_delivery_event(
  text, text, text, text, timestamptz, text
) FROM PUBLIC;

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0004', 'lease-controlled email dispatch and delivery events');
