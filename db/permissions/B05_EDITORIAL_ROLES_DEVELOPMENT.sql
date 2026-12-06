-- MAPIAP B05: manually executed AFTER migration 0009, development only.
-- No passwords, no LOGIN, no broad grants, no production changes.
-- A future separately approved step must activate LOGIN with a strong secret.

DO $$
BEGIN
  IF current_setting('neon.branch_id', true) <> 'br-tiny-lab-bgnhrra9' THEN
    RAISE EXCEPTION 'B05 WRONG DEVELOPMENT BRANCH';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mapiap_editorial_dev') THEN
    CREATE ROLE mapiap_editorial_dev NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mapiap_editorial_public_dev') THEN
    CREATE ROLE mapiap_editorial_public_dev NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
  END IF;
END $$;

GRANT USAGE ON SCHEMA public TO mapiap_editorial_dev, mapiap_editorial_public_dev;
GRANT SELECT, INSERT, UPDATE ON public.articles TO mapiap_editorial_dev;
GRANT SELECT, INSERT ON public.article_revisions TO mapiap_editorial_dev;
GRANT SELECT(id, auth_subject, status) ON public.app_users TO mapiap_editorial_dev;
GRANT SELECT ON public.published_articles TO mapiap_editorial_public_dev;

-- Verify both roles are NOLOGIN, have no SELECT on contact_requests,
-- no UPDATE on app_user_roles and no unfiltered SELECT on articles from the public role.
