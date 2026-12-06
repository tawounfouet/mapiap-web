-- MAPIAP B01/B03 - 0002, forward-only.
-- Schema only: no message is sent until the Resend dispatcher is qualified.
-- Apply as one transaction on development, never auto-apply to production.

CREATE TABLE public.contact_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid UNIQUE,
  full_name varchar(120) NOT NULL CHECK (char_length(btrim(full_name)) BETWEEN 2 AND 120),
  email varchar(254) NOT NULL,
  organization varchar(160),
  phone varchar(30),
  message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 20 AND 4000),
  source varchar(50) NOT NULL DEFAULT 'mapiap-web',
  status varchar(20) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'to_review', 'in_progress', 'resolved', 'archived')),
  priority varchar(20) NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high')),
  category varchar(80),
  assigned_to uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  privacy_notice_version varchar(40) NOT NULL,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  archived_at timestamptz,
  deleted_at timestamptz
);

CREATE TABLE public.contact_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.contact_requests(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  event_type varchar(48) NOT NULL,
  before_json jsonb,
  after_json jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.contact_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.contact_requests(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES public.app_users(id),
  body text NOT NULL CHECK (char_length(btrim(body)) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now(),
  redacted_at timestamptz,
  redacted_by uuid REFERENCES public.app_users(id) ON DELETE SET NULL
);

CREATE TABLE public.email_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_type varchar(40) NOT NULL CHECK (message_type IN ('contact_notification', 'contact_ack', 'editorial_alert', 'auth_invitation')),
  aggregate_type varchar(60) NOT NULL,
  aggregate_id uuid NOT NULL,
  recipient varchar(254) NOT NULL,
  sender_identity varchar(254) NOT NULL,
  template_key varchar(100) NOT NULL,
  template_version integer NOT NULL CHECK (template_version > 0),
  payload_json jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(payload_json) = 'object'),
  idempotency_key varchar(256) NOT NULL UNIQUE,
  provider_id varchar(120) UNIQUE,
  status varchar(30) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'leased', 'retry_pending', 'accepted', 'delivered', 'failed', 'unknown', 'bounced', 'suppressed')),
  attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  next_attempt_at timestamptz,
  leased_until timestamptz,
  lease_owner varchar(100),
  last_error_code varchar(80),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  accepted_at timestamptz,
  delivered_at timestamptz,
  UNIQUE (aggregate_type, aggregate_id, message_type, recipient)
);

CREATE TABLE public.email_delivery_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  outbox_id uuid REFERENCES public.email_outbox(id) ON DELETE SET NULL,
  provider_event_id varchar(200) NOT NULL UNIQUE,
  provider_email_id varchar(120),
  event_type varchar(80) NOT NULL,
  occurred_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now(),
  payload_digest varchar(128),
  metadata_json jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata_json) = 'object')
);

CREATE INDEX idx_contact_requests_status_date ON public.contact_requests(status, submitted_at DESC);

CREATE INDEX idx_contact_events_request_date ON public.contact_events(request_id, created_at DESC);

CREATE INDEX idx_contact_notes_request_date ON public.contact_notes(request_id, created_at DESC);

CREATE INDEX idx_email_outbox_ready ON public.email_outbox(next_attempt_at, created_at) WHERE status IN ('pending', 'retry_pending');

CREATE INDEX idx_email_delivery_provider ON public.email_delivery_events(provider_email_id, occurred_at DESC);

INSERT INTO public.mapiap_schema_migrations(version, description) VALUES ('0002', 'contact requests audit and transactional email outbox');
