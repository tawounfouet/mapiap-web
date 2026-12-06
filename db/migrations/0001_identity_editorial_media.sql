-- MAPIAP B01 - 0001, PostgreSQL 17, forward-only.
-- Apply to development first. Never auto-apply to production.
-- Use a single database transaction; no secrets or business fixtures.

CREATE TABLE public.mapiap_schema_migrations (
  version varchar(32) PRIMARY KEY,
  description text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.app_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_subject text NOT NULL UNIQUE,
  display_name varchar(160),
  status varchar(20) NOT NULL DEFAULT 'invited'
    CHECK (status IN ('invited', 'active', 'suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.app_user_roles (
  user_id uuid NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  role varchar(20) NOT NULL CHECK (role IN ('admin', 'editor', 'reader')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug varchar(200) NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title varchar(200) NOT NULL CHECK (length(trim(title)) > 0),
  excerpt varchar(600) NOT NULL CHECK (length(trim(excerpt)) > 0),
  body jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(body) = 'array'),
  status varchar(24) NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'in_review', 'approved', 'published', 'archived')),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  published_revision_no integer CHECK (published_revision_no > 0),
  published_at timestamptz,
  author_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (status <> 'published' OR published_at IS NOT NULL)
);

CREATE TABLE public.article_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  revision_no integer NOT NULL CHECK (revision_no > 0),
  title varchar(200) NOT NULL,
  excerpt varchar(600) NOT NULL,
  body jsonb NOT NULL CHECK (jsonb_typeof(body) = 'array'),
  author_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (article_id, revision_no)
);

CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket varchar(100) NOT NULL,
  object_key text NOT NULL,
  access_scope varchar(16) NOT NULL DEFAULT 'private'
    CHECK (access_scope IN ('private', 'public')),
  mime_type varchar(128) NOT NULL,
  size_bytes bigint NOT NULL CHECK (size_bytes >= 0),
  original_filename varchar(255) NOT NULL,
  alt_text varchar(500),
  uploaded_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (bucket, object_key)
);

CREATE INDEX idx_articles_status_published ON public.articles(status, published_at DESC);

CREATE INDEX idx_article_revisions_article ON public.article_revisions(article_id, revision_no DESC);

CREATE INDEX idx_media_assets_scope ON public.media_assets(access_scope, created_at DESC);

INSERT INTO public.mapiap_schema_migrations(version, description) VALUES ('0001', 'identity editorial and media metadata foundation');
