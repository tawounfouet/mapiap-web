-- MAPIAP B05: run only after staging-preview migration 0009.
-- Separate NOLOGIN roles and credentials from development, no production writes.

DO $$
BEGIN
  IF current_setting('neon.branch_id', true) <> 'br-morning-waterfall-bgaag1y2' THEN
    RAISE EXCEPTION 'B05 WRONG STAGING BRANCH';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mapiap_editorial_preview') THEN
    CREATE ROLE mapiap_editorial_preview NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mapiap_editorial_public_preview') THEN
    CREATE ROLE mapiap_editorial_public_preview NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
END $$;

GRANT USAGE ON SCHEMA public TO mapiap_editorial_preview, mapiap_editorial_public_preview;
GRANT SELECT, INSERT, UPDATE ON public.articles TO mapiap_editorial_preview;
GRANT SELECT, INSERT ON public.article_revisions TO mapiap_editorial_preview;
GRANT SELECT(id, auth_subject, status) ON public.app_users TO mapiap_editorial_preview;
GRANT SELECT ON public.published_articles TO mapiap_editorial_public_preview;
