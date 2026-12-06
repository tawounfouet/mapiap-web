-- MAPIAP B04 / 0006 - metadata and workflow for branch-isolated Object Storage.
-- Forward-only. Apply on development before Preview; never automatically on production.
-- B01 media_assets remains the canonical media metadata table.

ALTER TABLE public.media_assets
  ADD COLUMN IF NOT EXISTS title varchar(200),
  ADD COLUMN IF NOT EXISTS source_url text,
  ADD COLUMN IF NOT EXISTS author_credit varchar(200),
  ADD COLUMN IF NOT EXISTS license_note varchar(500),
  ADD COLUMN IF NOT EXISTS checksum_sha256 char(64),
  ADD COLUMN IF NOT EXISTS width_px integer,
  ADD COLUMN IF NOT EXISTS height_px integer,
  ADD COLUMN IF NOT EXISTS upload_state varchar(20) NOT NULL DEFAULT 'ready',
  ADD COLUMN IF NOT EXISTS public_object_key text,
  ADD COLUMN IF NOT EXISTS pending_expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS finalized_at timestamptz,
  ADD COLUMN IF NOT EXISTS published_at timestamptz,
  ADD COLUMN IF NOT EXISTS archived_at timestamptz,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.media_assets
  ADD CONSTRAINT media_state_valid
    CHECK (upload_state IN ('pending', 'ready', 'published', 'quarantined', 'rejected', 'archived')),
  ADD CONSTRAINT media_image_dimensions_valid
    CHECK ((width_px IS NULL AND height_px IS NULL) OR
      (width_px BETWEEN 1 AND 8192 AND height_px BETWEEN 1 AND 8192)),
  ADD CONSTRAINT media_published_consistency
    CHECK (upload_state <> 'published' OR
      (public_object_key IS NOT NULL AND access_scope = 'public' AND published_at IS NOT NULL)),
  ADD CONSTRAINT media_public_key_only_after_publish
    CHECK (public_object_key IS NULL OR upload_state = 'published'),
  ADD CONSTRAINT media_sha256_format
    CHECK (checksum_sha256 IS NULL OR checksum_sha256 ~ '^[0-9a-f]{64}$');

CREATE UNIQUE INDEX media_public_key_unique
  ON public.media_assets (public_object_key) WHERE public_object_key IS NOT NULL;
CREATE INDEX media_assets_state_updated_idx
  ON public.media_assets (upload_state, updated_at DESC);
CREATE INDEX media_assets_pending_expiry_idx
  ON public.media_assets (pending_expires_at) WHERE upload_state = 'pending';

CREATE TABLE public.media_usages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id uuid NOT NULL REFERENCES public.media_assets(id) ON DELETE RESTRICT,
  resource_kind varchar(20) NOT NULL
    CHECK (resource_kind IN ('article', 'page')),
  resource_ref varchar(200) NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (media_id, resource_kind, resource_ref)
);
CREATE INDEX media_usages_ref_idx ON public.media_usages (resource_kind, resource_ref);

CREATE TABLE public.media_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  media_id uuid NOT NULL REFERENCES public.media_assets(id) ON DELETE RESTRICT,
  actor_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  event_type varchar(40) NOT NULL
    CHECK (event_type IN (
      'reserved', 'finalized', 'rejected', 'published', 'unpublished',
      'archived', 'cleanup', 'viewed_private'
    )),
  detail jsonb NOT NULL DEFAULT '{}'::jsonb
    CHECK (jsonb_typeof(detail) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_events_media_date_idx
  ON public.media_events (media_id, created_at DESC);

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0006', 'media lifecycle metadata, usage tracking, and audit events');
