import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const root = new URL("../db/migrations/", import.meta.url);

test("B03 migrations are versioned and deny public function execution", () => {
  const intake = readFileSync(
    new URL("0003_contact_atomic_intake.sql", root),
    "utf8",
  );
  const dispatch = readFileSync(
    new URL("0004_email_dispatch_webhooks.sql", root),
    "utf8",
  );
  assert.match(intake, /SECURITY DEFINER/);
  assert.match(intake, /REVOKE ALL ON FUNCTION public\.mapiap_submit_contact/);
  assert.match(intake, /pg_advisory_xact_lock/);
  assert.match(intake, /submission_id = p_submission_id/);
  assert.match(intake, /INSERT INTO public\.email_outbox/);
  assert.match(dispatch, /FOR UPDATE SKIP LOCKED/);
  assert.match(dispatch, /LEASE_EXPIRED_UNCERTAIN/);
  assert.match(
    dispatch,
    /REVOKE ALL ON FUNCTION public\.mapiap_record_delivery_event/,
  );
  assert.match(dispatch, /ON CONFLICT \(provider_event_id\) DO NOTHING/);
});

test("B03 routes require cryptographic verification and a bearer secret", () => {
  const webhook = readFileSync(
    new URL("../src/app/api/webhooks/resend/route.ts", import.meta.url),
    "utf8",
  );
  const dispatcher = readFileSync(
    new URL("../src/app/api/internal/email-dispatch/route.ts", import.meta.url),
    "utf8",
  );
  assert.match(webhook, /resend\.webhooks\.verify/);
  assert.match(webhook, /svix-signature/);
  assert.match(webhook, /await request\.text\(\)/);
  assert.match(dispatcher, /timingSafeEqual/);
  assert.match(dispatcher, /DISPATCH_NOT_ENABLED/);
});
