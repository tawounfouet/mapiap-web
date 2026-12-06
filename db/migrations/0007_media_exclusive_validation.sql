-- B04 / 0007 - an exclusive transient validation state prevents concurrent
-- finalizations from overwriting or deleting a committed private object.
-- Requires explicit reconciliation of stale validations, never auto-promote.
ALTER TABLE public.media_assets DROP CONSTRAINT media_state_valid;
ALTER TABLE public.media_assets ADD CONSTRAINT media_state_valid
CHECK (upload_state IN (
  'pending', 'validating', 'ready', 'published',
  'quarantined', 'rejected', 'archived'
));
INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0007', 'exclusive validation state for safe media finalization');
