-- B04 / 0008 - allow a transient "validating" state while an already
-- published object is being removed. The public copy must be deleted before
-- the DB final transition to ready/private.
ALTER TABLE public.media_assets DROP CONSTRAINT media_public_key_only_after_publish;
ALTER TABLE public.media_assets ADD CONSTRAINT media_public_key_only_after_publish
CHECK (public_object_key IS NULL OR upload_state IN ('published', 'validating'));
INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0008', 'safe transient state when unpublishing a public media object');
