-- Apply on Neon Development only, after migration 0010.
-- Role remains NOLOGIN until credentials are provisioned by an approved process.
DO $$
BEGIN
  IF current_setting('neon.branch_id', true) <> 'br-tiny-lab-bgnhrra9' THEN
    RAISE EXCEPTION 'WRONG_NEON_BRANCH';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mapiap_messages_manage_dev') THEN
    CREATE ROLE mapiap_messages_manage_dev
      NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
END $$;
GRANT USAGE ON SCHEMA public TO mapiap_messages_manage_dev;
GRANT EXECUTE ON FUNCTION public.mapiap_manage_contact(
  text, text, uuid, text, text, text, text, text
) TO mapiap_messages_manage_dev;
GRANT SELECT ON public.contact_request_events TO mapiap_messages_read_dev;
-- No direct SELECT or UPDATE on contact_requests for the management role.
-- The read role receives no write privileges.
