import "server-only";

import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { Resend } from "resend";

import {
  classifyResendError,
  notificationTemplate,
  receiptTemplate,
} from "@/features/email/model/dispatch-policy";

export interface DispatchStats {
  claimed: number;
  accepted: number;
  failed: number;
  retry: number;
  unknown: number;
}

export async function dispatchContactNotifications(
  submissionId?: string,
): Promise<DispatchStats | null> {
  const branch = process.env.MAPIAP_DISPATCH_NEON_BRANCH_ID;
  const connection = process.env.MAPIAP_DISPATCH_DATABASE_URL;
  const key = process.env.RESEND_API_KEY;
  const expectedRecipient = process.env.CONTACT_NOTIFICATION_TO?.trim();
  const expectedSender = process.env.CONTACT_NOTIFICATION_FROM?.trim();
  const base = process.env.CONTACT_ADMIN_BASE_URL;
  const allowReceipts = process.env.CONTACT_RECEIPTS_ENABLED === "true";
  if (
    process.env.CONTACT_NOTIFICATIONS_ENABLED !== "true" ||
    !branch ||
    !connection ||
    !key ||
    !expectedRecipient ||
    !expectedSender ||
    !base
  ) {
    return null;
  }

  const batchSize = Math.min(
    10,
    Math.max(
      submissionId ? 2 : 1,
      Number(process.env.EMAIL_DISPATCH_BATCH_SIZE) || 5,
    ),
  );
  const worker = randomUUID();
  const sql = neon(connection);
  const resend = new Resend(key);
  const jobs = await sql`
    SELECT * FROM public.mapiap_claim_contact_emails_with_details(
      ${branch}, ${worker}, ${batchSize}, ${submissionId ?? null}::uuid, ${allowReceipts},
      ${expectedRecipient}, ${expectedSender}
    )
  `;

  const stats: DispatchStats = {
    claimed: jobs.length,
    accepted: 0,
    failed: 0,
    retry: 0,
    unknown: 0,
  };

  for (const job of jobs) {
    let outcome: "accepted" | "retry_pending" | "failed" | "unknown" =
      "unknown";
    let providerId: string | null = null;
    let errorCode: string | null = null;
    let retryDelay = 0;

    // Neon binds a receipt to the submitting address. Internal mail stays fixed.
    // Only the internal template receives the visitor’s details.
    try {
      const requestId = String(job.payload_json?.requestId ?? "");
      const receipt = job.message_type === "contact_ack";
      const idempotencyPrefix = receipt
        ? "mapiap/contact-ack/"
        : "mapiap/contact/";
      if (
        (receipt
          ? !allowReceipts
          : job.message_type !== "contact_notification" ||
            job.recipient !== expectedRecipient) ||
        job.sender_identity !== expectedSender ||
        job.idempotency_key !== idempotencyPrefix + requestId ||
        job.attempt_count > 5
      ) {
        outcome = "failed";
        errorCode = "OUTBOX_CONFIG_MISMATCH";
      } else {
        const rendered = receipt
          ? receiptTemplate(requestId)
          : notificationTemplate(
              requestId,
              String(job.payload_json.submittedAt),
              base,
              job.contact_details ?? undefined,
            );
        const { data, error } = await resend.emails.send(
          {
            from: job.sender_identity,
            to: [job.recipient],
            subject: rendered.subject,
            html: rendered.html,
            text: rendered.text,
          },
          { idempotencyKey: job.idempotency_key },
        );

        if (error) {
          const decision = classifyResendError(error, job.attempt_count);
          outcome = decision.status;
          errorCode = decision.code;
          retryDelay = decision.seconds;
        } else if (data?.id) {
          outcome = "accepted";
          providerId = data.id;
        } else {
          errorCode = "NO_PROVIDER_ID";
        }
      }
    } catch {
      // A transport timeout could have sent the email: NEVER blind-retry.
      outcome = "unknown";
      errorCode = "AMBIGUOUS_TRANSPORT";
    }

    try {
      const completed = await sql`
        SELECT public.mapiap_complete_email_outbox(
          ${branch}, ${job.id}::uuid, ${worker},
          ${outcome}, ${providerId}, ${errorCode}, ${retryDelay}
        ) AS done
      `;
      if (completed[0]?.done !== true) {
        stats.unknown++;
        continue;
      }
    } catch {
      // A failed post-send DB write is ambiguous, not a confirmed delivery.
      stats.unknown++;
      continue;
    }

    if (outcome === "accepted") stats.accepted++;
    else if (outcome === "failed") stats.failed++;
    else if (outcome === "retry_pending") stats.retry++;
    else stats.unknown++;
  }

  return stats;
}
