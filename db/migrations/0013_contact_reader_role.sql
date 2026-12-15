-- Consultation des demandes sans droits d’administration générale.
ALTER TABLE public.app_user_roles DROP CONSTRAINT app_user_roles_role_check;
ALTER TABLE public.app_user_roles ADD CONSTRAINT app_user_roles_role_check
  CHECK (role IN ('admin', 'editor', 'reader', 'contact_reader'));

INSERT INTO public.mapiap_schema_migrations(version, description)
VALUES ('0013', 'contact reader role for the MAPIAP cabinet');
