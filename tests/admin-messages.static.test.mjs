import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file) =>
  readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("l'administration des messages reste sous Neon Auth RBAC", () => {
  const page = read("src/app/admin/(protected)/messages/page.tsx");
  const detail = read("src/app/admin/(protected)/messages/[id]/page.tsx");
  const service = read("src/features/contact/server/manage-messages.ts");
  assert.match(page, /getAdminAccess\("contacts.read"\)/);
  assert.match(detail, /getAdminAccess\("contacts.read"\)/);
  assert.match(service, /getAdminAccess\("contacts.manage"\)/);
  assert.match(service, /MAPIAP_MESSAGES_MANAGE_DATABASE_URL/);
  assert.match(service, /current_setting\('neon.branch_id'/);
  assert.match(service, /current_user AS role_name/);
  assert.match(service, /VERCEL_ENV !== "production"/);
});

test("l'inbox n'efface pas les contacts et affiche toutes les pages", () => {
  const service = read("src/features/contact/server/admin-messages.ts");
  assert.match(service, /LIMIT \$\{PAGE_SIZE\} OFFSET \$\{offset\}/);
  assert.match(service, /deleted_at IS NULL/);
  assert.match(service, /current_user AS role_name/);
  assert.match(service, /MAPIAP_AUTHZ_NEON_BRANCH_ID/);
  const page = read("src/app/admin/(protected)/messages/page.tsx");
  assert.match(page, /Pagination des messages/);
  assert.match(page, /CONTACT_PRIORITY_LABELS/);
  assert.match(page, /CONTACT_STATUS_LABELS/);
});

test("le workflow est journalise et seuls les roles dedies executent les changements", () => {
  const sql = read("db/migrations/0010_contact_tracking_history.sql");
  assert.match(sql, /CREATE TABLE public.contact_request_events/);
  assert.match(sql, /SECURITY DEFINER/);
  assert.match(sql, /FOR UPDATE/);
  assert.match(sql, /mapiap_manage_contact/);
  assert.match(sql, /REVOKE ALL ON FUNCTION public.mapiap_manage_contact/);
  assert.doesNotMatch(sql, /\b(DROP TABLE|TRUNCATE|DELETE FROM)\b/i);
  const roles = read("db/permissions/B05_MESSAGES_MANAGE_DEVELOPMENT.sql");
  assert.match(roles, /NOLOGIN/);
  assert.match(roles, /GRANT EXECUTE ON FUNCTION/);
  assert.doesNotMatch(roles, /GRANT UPDATE ON public.contact_requests/);
});
