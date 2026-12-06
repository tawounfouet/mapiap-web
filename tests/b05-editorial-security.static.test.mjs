import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) =>
  readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("B05 refuses production and unknown Neon branches", () => {
  const text = read("src/features/editorial/server/editorial-db.ts");
  assert.match(text, /VERCEL_ENV === "production"/);
  assert.match(text, /BRANCH_ROLES\[branch\]/);
  assert.match(text, /current_setting\('neon.branch_id'/);
  assert.match(text, /current_user AS role_name/);
});

test("B05 publishes only after explicit non-production opt-in", () => {
  const text = read("src/features/editorial/server/editorial-service.ts");
  assert.match(text, /MAPIAP_EDITORIAL_PUBLISH_ENABLED/);
  assert.match(text, /getAdminAccess\(permission\)/);
  assert.match(text, /articles\.publish/);
  assert.match(text, /public\.article_revisions/);
  assert.match(text, /a\.version = /);
});

test("B05 public source reads published view, not draft table", () => {
  const text = read(
    "src/features/articles/repository/neon-article-repository.ts",
  );
  assert.match(text, /FROM public\.published_articles/);
  assert.match(text, /MAPIAP_ARTICLE_PUBLIC_DATABASE_URL/);
  assert.match(text, /MAPIAP_EDITORIAL_NEON_BRANCH_ID/);
  const migration = read(
    "db/migrations/0009_published_articles_read_model.sql",
  );
  assert.match(migration, /status = 'published'/);
  assert.match(migration, /security_barrier = true/);
});
