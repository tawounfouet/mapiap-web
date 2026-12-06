// One-off synthetic Resend delivery QA, isolated to a dedicated preview branch.
// This code must never execute on main or production.
import { Resend } from "resend";

const branch = "qa/mapiap-b03-resend-smoke-20261206";
const enabled = process.env.MAPIAP_B03_RESEND_SMOKE_ARMED === "true";

if (!enabled) {
  console.log("B03_RESEND_SMOKE_SKIPPED: QA flag is not enabled");
} else if (
  process.env.VERCEL_ENV !== "preview" ||
  process.env.VERCEL_GIT_COMMIT_REF !== branch
) {
  console.error("B03_RESEND_SMOKE_BLOCKED: wrong environment or branch");
  process.exitCode = 1;
} else if (!process.env.RESEND_API_KEY) {
  console.error("B03_RESEND_SMOKE_BLOCKED: Resend API key not configured");
  process.exitCode = 1;
} else {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send(
    {
      from: "MAPIAP QA <contact@mapiap-conseils.com>",
      to: ["delivered@resend.dev"],
      subject: "MAPIAP B03 - Test technique webhook - 2026-12-06",
      text: "Essai de livraison Resend sur environnement Preview. Aucune donnee personnelle ou demande client.",
    },
    { idempotencyKey: "mapiap-b03-webhook-qa-20261206-first" },
  );

  if (error || !data?.id) {
    console.error("B03_RESEND_SMOKE_FAILED", {
      type: error?.name ?? "MISSING_PROVIDER_ID",
      statusCode: error?.statusCode ?? null,
    });
    process.exitCode = 1;
  } else {
    console.log("B03_RESEND_SMOKE_ACCEPTED", {
      providerEmailId: data.id,
      destination: "delivered@resend.dev",
      simulation: true,
    });
  }
}
