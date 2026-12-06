import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) =>
  readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("first-admin activation is restricted to Neon development and approved address", () => {
  const action = read("src/features/admin/server/activation-actions.ts");
  assert.match(action, /MAPIAP_FIRST_ADMIN_EMAIL/);
  assert.match(action, /VERCEL_ENV === "production"/);
  assert.match(action, /br-tiny-lab-bgnhrra9/);
  assert.match(action, /auth.signIn.magicLink/);
  assert.match(action, /callbackURL: "\/admin\/activation-verification"/);
  assert.doesNotMatch(
    action,
    /\b(updateUserRole|app_user_roles|INSERT INTO)\b/,
  );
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
  const activation = read("src/app/admin/activation/page.tsx");
  assert.match(activation, /noindex|index: false/);
  assert.match(activation, /AdminActivationForm/);
});
