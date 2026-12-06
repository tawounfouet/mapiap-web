import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) =>
  readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("first-admin activation uses official Neon client Magic Link without open signup", () => {
  const page = read("src/app/admin/activation/page.tsx");
  const form = read("src/app/admin/activation/activation-form.tsx");
  assert.match(page, /AdminActivationForm/);
  assert.match(page, /index: false/);
  assert.match(form, /createAuthClient/);
  assert.match(form, /signIn.magicLink/);
  assert.match(form, /callbackURL: "\/admin\/activation-verification"/);
  assert.doesNotMatch(form, /\b(updateUserRole|app_user_roles|INSERT INTO)\b/);
  const proxy = read("src/app/api/auth/[...path]/route.ts");
  assert.match(proxy, /sign-in\/magic-link/);
  assert.match(proxy, /MAPIAP_FIRST_ADMIN_EMAIL/);
  assert.match(proxy, /VERCEL_ENV === "production"/);
  assert.match(proxy, /MAPIAP_AUTHZ_NEON_BRANCH_ID/);
});

test("session confirmation does not grant privileges and requires verified email", () => {
  const page = read("src/app/admin/activation-verification/page.tsx");
  assert.match(page, /auth.getSession/);
  assert.match(page, /emailVerified === true/);
  assert.doesNotMatch(page, /\b(UPDATE|GRANT|app_user_roles)\b/);
});

test("the password sign-in route points to secure activation", () => {
  const page = read("src/app/admin/connexion/page.tsx");
  assert.match(page, /\/admin\/activation/);
});
