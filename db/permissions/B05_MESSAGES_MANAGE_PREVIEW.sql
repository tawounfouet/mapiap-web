-- Apply on Neon staging-preview only, after migrations 0001..0010.
DO $$
BEGIN
  IF current_setting('neon.branch_id', true) <> 'br-morning-waterfall-bgaag1y2' THEN
    RAISE EXCEPTION 'WRONG_NEON_BRANCH';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mapiap_messages_manage_preview') THEN
    CREATE ROLE mapiap_messages_manage_preview
      NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
END $$;
GRANT USAGE ON SCHEMA public TO mapiap_messages_manage_preview;
GRANT EXECUTE ON FUNCTION public.mapiap_manage_contact(
  text, text, uuid, text, text, text, text, text
) TO mapiap_messages_manage_preview;
GRANT SELECT ON public.contact_request_events TO mapiap_messages_read_preview;
