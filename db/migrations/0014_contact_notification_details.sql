-- Keep the initial email format stable across retries while limiting access to
-- the content of claimed internal notifications for the configured mailbox.
CREATE FUNCTION public.mapiap_claim_contact_emails_with_details(
  p_expected_branch text, p_worker text, p_limit integer,
  p_submission_id uuid, p_allow_receipts boolean,
  p_internal_recipient text, p_sender text
)
RETURNS TABLE (
  id uuid, recipient text, sender_identity text, message_type text,
  idempotency_key text, payload_json jsonb, attempt_count integer, contact_details jsonb
)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
DECLARE
  job record;
BEGIN
  FOR job IN SELECT * FROM public.mapiap_claim_contact_emails(
    p_expected_branch, p_worker, p_limit, p_submission_id, p_allow_receipts
  )
  LOOP
    contact_details := NULL;
    IF job.message_type = 'contact_notification'
      AND job.recipient = p_internal_recipient
      AND job.sender_identity = p_sender THEN
      IF job.attempt_count = 1 THEN
        UPDATE public.email_outbox AS o
        SET template_version = 2, template_key = 'contact-notification-v2'
        WHERE o.id = job.id AND o.lease_owner = p_worker;
      END IF;

      SELECT jsonb_build_object(
        'fullName', c.full_name, 'email', c.email, 'organization', c.organization,
        'phone', c.phone, 'message', c.message,
        'privacyNoticeVersion', c.privacy_notice_version
      ) INTO contact_details
      FROM public.email_outbox AS o
      JOIN public.contact_requests AS c ON c.id = o.aggregate_id
      WHERE o.id = job.id AND o.lease_owner = p_worker AND o.template_version = 2;
    END IF;

    RETURN QUERY SELECT job.id, job.recipient, job.sender_identity, job.message_type,
      job.idempotency_key, job.payload_json, job.attempt_count, contact_details;
  END LOOP;
END
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_claim_contact_emails_with_details(
  text, text, integer, uuid, boolean, text, text
) FROM PUBLIC;

DO $grants$
DECLARE
  grantee_name name;
BEGIN
  FOR grantee_name IN
    SELECT r.rolname FROM pg_proc AS p
    CROSS JOIN LATERAL aclexplode(p.proacl) AS a
    JOIN pg_roles AS r ON r.oid = a.grantee
    WHERE p.oid = 'public.mapiap_claim_contact_emails(text,text,integer,uuid,boolean)'::regprocedure
      AND a.privilege_type = 'EXECUTE' AND a.grantee <> p.proowner
  LOOP
    EXECUTE format(
      'GRANT EXECUTE ON FUNCTION public.mapiap_claim_contact_emails_with_details(text,text,integer,uuid,boolean,text,text) TO %I',
      grantee_name
    );
  END LOOP;
END
$grants$;

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0014', 'include contact details in internal notifications');
