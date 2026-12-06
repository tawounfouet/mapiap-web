import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const recovery = readFileSync(
  "src/features/admin/server/recovery-actions.ts",
  "utf8",
);
const login = readFileSync("src/app/admin/connexion/page.tsx", "utf8");

test("recovery delegates OTP to Neon Auth and never manipulates auth tables", () => {
  assert.match(recovery, /getManagedAuth/);
  assert.match(recovery, /emailOtp\.sendVerificationOtp/);
  assert.match(recovery, /type: "forget-password"/);
  assert.match(recovery, /emailOtp\.resetPassword/);
  assert.match(recovery, /type: "email-verification"/);
  assert.match(recovery, /emailOtp\.verifyEmail/);
  assert.doesNotMatch(
    recovery,
    /UPDATE\s+neon_auth|INSERT\s+INTO\s+neon_auth/i,
  );
  assert.doesNotMatch(recovery, /console\.log|console\.error/);
});

test("recovery routes are linked from sign-in", () => {
  assert.match(login, /\/admin\/mot-de-passe-oublie/);
  assert.match(login, /\/admin\/verifier-email/);
});
