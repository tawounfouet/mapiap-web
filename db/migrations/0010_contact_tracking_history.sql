-- MAPIAP B03/B05: staff-only contact status and priority tracking.
-- Forward-only, additive, no production changes and no changes to stored messages.
-- Apply through the guarded migration runner on Neon Development after review.

CREATE TABLE public.contact_request_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.contact_requests(id) ON DELETE RESTRICT,
  actor_id uuid REFERENCES public.app_users(id) ON DELETE SET NULL,
  actor_label varchar(160) NOT NULL,
  previous_status varchar(20) NOT NULL,
  next_status varchar(20) NOT NULL,
  previous_priority varchar(12) NOT NULL,
  next_priority varchar(12) NOT NULL,
  internal_note varchar(1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (previous_status IN ('new', 'to_review', 'in_progress', 'resolved', 'archived')),
  CHECK (next_status IN ('new', 'to_review', 'in_progress', 'resolved', 'archived')),
  CHECK (previous_priority IN ('low', 'normal', 'high')),
  CHECK (next_priority IN ('low', 'normal', 'high'))
);

CREATE INDEX idx_contact_request_events_request_created
  ON public.contact_request_events(request_id, created_at DESC);

CREATE FUNCTION public.mapiap_manage_contact(
  p_expected_branch text,
  p_actor_subject text,
  p_request_id uuid,
  p_expected_status text,
  p_expected_priority text,
  p_next_status text,
  p_next_priority text,
  p_internal_note text
)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public
AS $mapiap$
DECLARE
  v_actor uuid;
  v_actor_name text;
  v_status text;
  v_priority text;
  v_note text;
BEGIN
  IF current_setting('neon.branch_id', true) IS DISTINCT FROM p_expected_branch
    OR p_request_id IS NULL
    OR p_expected_status NOT IN ('new', 'to_review', 'in_progress', 'resolved', 'archived')
    OR p_next_status NOT IN ('new', 'to_review', 'in_progress', 'resolved', 'archived')
    OR p_expected_priority NOT IN ('low', 'normal', 'high')
    OR p_next_priority NOT IN ('low', 'normal', 'high')
    OR char_length(coalesce(p_actor_subject, '')) NOT BETWEEN 1 AND 200
    OR char_length(coalesce(p_internal_note, '')) > 1000
  THEN
    RAISE EXCEPTION 'CONTACT_MANAGE_REJECTED' USING ERRCODE = 'P0001';
  END IF;

  -- Defense in depth: the server must first verify the authenticated session
  -- and contacts.manage permission. The SQL function also requires an active admin.
  SELECT u.id, coalesce(u.display_name, 'Administrateur MAPIAP')
    INTO v_actor, v_actor_name
  FROM public.app_users AS u
  JOIN public.app_user_roles AS r ON r.user_id = u.id AND r.role = 'admin'
  WHERE u.auth_subject = p_actor_subject AND u.status = 'active'
  LIMIT 1;
  IF v_actor IS NULL THEN RETURN false; END IF;

  SELECT c.status, c.priority INTO v_status, v_priority
  FROM public.contact_requests AS c
  WHERE c.id = p_request_id AND c.deleted_at IS NULL
  FOR UPDATE;
  IF NOT FOUND OR v_status = 'archived'
    OR v_status IS DISTINCT FROM p_expected_status
    OR v_priority IS DISTINCT FROM p_expected_priority
  THEN RETURN false; END IF;

  IF NOT (
    (v_status = p_next_status)
    OR (v_status = 'new' AND p_next_status IN ('to_review', 'in_progress', 'archived'))
    OR (v_status = 'to_review' AND p_next_status IN ('in_progress', 'archived'))
    OR (v_status = 'in_progress' AND p_next_status IN ('to_review', 'resolved', 'archived'))
    OR (v_status = 'resolved' AND p_next_status IN ('in_progress', 'archived'))
  ) THEN RETURN false; END IF;

  v_note := nullif(btrim(coalesce(p_internal_note, '')), '');
  IF v_status = p_next_status AND v_priority = p_next_priority AND v_note IS NULL
  THEN RETURN false; END IF;

  UPDATE public.contact_requests AS c
  SET status = p_next_status,
      priority = p_next_priority,
      updated_at = now(),
      resolved_at = CASE
        WHEN p_next_status = 'resolved' AND v_status <> 'resolved' THEN now()
        WHEN p_next_status IN ('new', 'to_review', 'in_progress') THEN NULL
        ELSE c.resolved_at END,
      archived_at = CASE WHEN p_next_status = 'archived' THEN now() ELSE c.archived_at END
  WHERE c.id = p_request_id;

  INSERT INTO public.contact_request_events (
    request_id, actor_id, actor_label, previous_status, next_status,
    previous_priority, next_priority, internal_note
  ) VALUES (
    p_request_id, v_actor, left(v_actor_name, 160), v_status, p_next_status,
    v_priority, p_next_priority, v_note
  );
  RETURN true;
END
$mapiap$;

REVOKE ALL ON FUNCTION public.mapiap_manage_contact(
  text, text, uuid, text, text, text, text, text
) FROM PUBLIC;

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0010', 'contact workflow, priority and staff audit trail');
