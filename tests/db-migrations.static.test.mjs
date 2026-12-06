import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../db/migrations");
const names = readdirSync(root)
  .filter((x) => x.endsWith(".sql"))
  .sort();

test("les migrations sont numérotées et ordonnées", () => {
  assert.deepEqual(names, [
    "0001_identity_editorial_media.sql",
    "0002_contact_outbox.sql",
    "0003_contact_atomic_intake.sql",
    "0004_email_dispatch_webhooks.sql",
    "0005_contact_dispatch_scope.sql",
    "0006_media_lifecycle.sql",
    "0007_media_exclusive_validation.sql",
    "0008_media_unpublish_transition.sql",
    "0009_published_articles_read_model.sql",
    "0010_contact_tracking_history.sql",
  ]);
});

test("l'identité applicative ne référence pas directement les tables Neon Auth", () => {
  const sql = readFileSync(resolve(root, names[0]), "utf8");
  assert.match(sql, /CREATE TABLE public\.app_users/);
  assert.match(sql, /CREATE TABLE public\.app_user_roles/);
  assert.doesNotMatch(sql, /REFERENCES\s+auth\./i);
  assert.match(sql, /mapiap_schema_migrations/);
});

test("le contrat Contact et l'outbox sont créés ensemble", () => {
  const sql = readFileSync(resolve(root, names[1]), "utf8");
  assert.match(sql, /CREATE TABLE public\.contact_requests/);
  assert.match(sql, /CREATE TABLE public\.email_outbox/);
  assert.match(sql, /idempotency_key varchar\(256\) NOT NULL UNIQUE/);
  assert.match(sql, /email_delivery_events/);
});

test("aucune migration ne contient d'instruction SQL destructive", () => {
  for (const name of names) {
    const sql = readFileSync(resolve(root, name), "utf8");
    assert.doesNotMatch(sql, /\b(DROP\s+TABLE|TRUNCATE|DELETE\s+FROM)\b/i);
  }
});

test("le script compare la branche Neon réelle avant toute migration", () => {
  const script = readFileSync(
    resolve(import.meta.dirname, "../scripts/db-migrate.mjs"),
    "utf8",
  );
  assert.match(script, /current_setting\('neon\.branch_id', true\)/);
  assert.match(script, /connectedBranchId !== branchId/);
});
