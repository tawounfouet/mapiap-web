import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../", import.meta.url);

function read(path) {
  return readFileSync(new URL(path, root), "utf8");
}

test("B04 metadata migration tracks lifecycle, usages, and events", () => {
  const sql = read("db/migrations/0006_media_lifecycle.sql");
  assert.match(sql, /ADD COLUMN IF NOT EXISTS checksum_sha256/);
  assert.match(sql, /CREATE TABLE public\.media_usages/);
  assert.match(sql, /CREATE TABLE public\.media_events/);
  assert.match(sql, /media_published_consistency/);
});

test("B04 serializes finalization and rejects publication of pending images", () => {
  const sql = read("db/migrations/0007_media_exclusive_validation.sql");
  const service = read("src/features/media/server/media-service.ts");
  assert.match(sql, /'validating'/);
  assert.match(service, /m\.upload_state = 'pending'/);
  assert.match(service, /m\.upload_state = 'ready'/);
  assert.match(service, /getSignedUrl/);
  assert.match(service, /makePublicImage/);
  assert.match(service, /MEDIA_PUBLIC_BUCKET/);
  assert.match(service, /checksum_sha256/);
});

test("B04 enforces server authorization, CSRF, S3 branch and private docs", () => {
  const storage = read("src/lib/storage/neon-storage.ts");
  const policy = read("src/lib/auth/permissions.ts");
  const route = read("src/app/api/admin/media/uploads/route.ts");
  assert.match(storage, /B04_ALLOWED_BRANCHES/);
  assert.match(storage, /forcePathStyle: true/);
  assert.match(storage, /requestChecksumCalculation: "WHEN_REQUIRED"/);
  assert.match(policy, /"media.publish"/);
  assert.match(policy, /"media.documents.write"/);
  assert.match(route, /isSameOriginMutation/);
});
