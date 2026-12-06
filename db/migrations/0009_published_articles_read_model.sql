-- MAPIAP B05: explicit public-only read model.
-- Non-production forward-only migration. Run through the guarded migration runner.
-- Do not grant the public app role direct access to public.articles.

CREATE VIEW public.published_articles WITH (security_barrier = true) AS
SELECT slug, title, excerpt, body
FROM public.articles
WHERE status = 'published'
  AND published_at IS NOT NULL
  AND published_revision_no IS NOT NULL;

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0009', 'published articles public read model');
