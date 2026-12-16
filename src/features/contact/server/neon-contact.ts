import "server-only";
import { neon } from "@neondatabase/serverless";
import type { ContactFormInput } from "@/features/contact/model/contact";

export type PersistOutcome =
  "saved" | "duplicate" | "unavailable" | "rate_limited" | "error";

function validEmail(value: string) {
  return /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(value) && value.length <= 254;
}

export async function persistContact(
  input: ContactFormInput,
): Promise<PersistOutcome> {
  const url = process.env.MAPIAP_CONTACT_DATABASE_URL;
  const branch = process.env.MAPIAP_CONTACT_NEON_BRANCH_ID;
  const recipient = process.env.CONTACT_NOTIFICATION_TO?.trim() ?? "";
  const sender = process.env.CONTACT_NOTIFICATION_FROM?.trim() ?? "";
  const privacyVersion =
    process.env.CONTACT_PRIVACY_NOTICE_VERSION?.trim() ?? "";
  const receiptTestTo =
    process.env.CONTACT_RECEIPT_TEST_TO?.trim().toLowerCase();
  const enqueueReceipt =
    process.env.CONTACT_RECEIPTS_ENABLED === "true" &&
    (!receiptTestTo || input.email.trim().toLowerCase() === receiptTestTo);

  // A missing receiver, sender or privacy notice must not create misleading
  // pending jobs. Real Resend delivery is gated separately at dispatch.
  if (
    !url ||
    !branch ||
    !validEmail(recipient) ||
    !validEmail(sender) ||
    !privacyVersion ||
    privacyVersion.length > 40 ||
    !input.submissionId
  ) {
    return "unavailable";
  }

  try {
    const sql = neon(url);
    const rows = await sql`
      SELECT * FROM public.mapiap_submit_contact_with_receipt(
        ${branch}, ${input.submissionId}::uuid, ${input.fullName}, ${input.email},
        ${input.organization ?? ""}, ${input.phone ?? ""}, ${input.message},
        ${privacyVersion}, ${sender}, ${recipient}, ${enqueueReceipt}
      )
    `;
    if (!rows[0]?.request_id || !rows[0]?.outbox_id) return "error";
    return rows[0].created === true ? "saved" : "duplicate";
  } catch (error) {
    // No names, IPs, email addresses, message bodies or credentials in logs.
    if (error instanceof Error && error.message.includes("RATE_LIMITED"))
      return "rate_limited";
    return "error";
  }
}
