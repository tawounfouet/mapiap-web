import { createHash } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { Resend } from "resend";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const eventSchema = z.object({
  type: z.string().max(80),
  created_at: z.string().datetime({ offset: true }),
  data: z.object({ email_id: z.string().min(1).max(120) }).passthrough(),
});

const eventTypeSchema = z.object({ type: eventSchema.shape.type });
const monitoredEvents = new Set([
  "email.sent",
  "email.delivered",
  "email.delivery_delayed",
  "email.failed",
  "email.bounced",
  "email.complained",
  "email.suppressed",
]);

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const key = process.env.RESEND_API_KEY;
  const connection = process.env.MAPIAP_WEBHOOK_DATABASE_URL;
  const branch = process.env.MAPIAP_WEBHOOK_NEON_BRANCH_ID;
  if (!secret || !key || !connection || !branch) {
    return Response.json(
      { error: "WEBHOOK_NOT_CONFIGURED" },
      { status: 503, headers },
    );
  }

  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signature = request.headers.get("svix-signature");
  if (!id || !timestamp || !signature || id.length > 200) {
    return Response.json(
      { error: "INVALID_SIGNATURE" },
      { status: 400, headers },
    );
  }
  // HTTP content-length may be missing or forged: enforce limit after reading.
  if (Number(request.headers.get("content-length")) > 100_000) {
    return Response.json(
      { error: "PAYLOAD_TOO_LARGE" },
      { status: 413, headers },
    );
  }
  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > 100_000) {
    return Response.json(
      { error: "PAYLOAD_TOO_LARGE" },
      { status: 413, headers },
    );
  }

  let verified: unknown;
  try {
    const resend = new Resend(key);
    verified = resend.webhooks.verify({
      payload: raw,
      headers: { id, timestamp, signature },
      webhookSecret: secret,
    });
  } catch {
    return Response.json(
      { error: "INVALID_SIGNATURE" },
      { status: 400, headers },
    );
  }

  const envelope = eventTypeSchema.safeParse(verified);
  if (!envelope.success) {
    return Response.json({ error: "INVALID_EVENT" }, { status: 400, headers });
  }
  if (!monitoredEvents.has(envelope.data.type)) {
    return Response.json({ ignored: true }, { headers });
  }
  const event = eventSchema.safeParse(verified);
  if (!event.success) {
    return Response.json({ error: "INVALID_EVENT" }, { status: 400, headers });
  }

  const digest = createHash("sha256").update(raw).digest("hex");
  try {
    const sql = neon(connection);
    const rows = await sql`
      SELECT public.mapiap_record_delivery_event(
        ${branch}, ${id}, ${event.data.data.email_id},
        ${event.data.type}, ${event.data.created_at}::timestamptz,
        ${digest}
      ) AS inserted
    `;
    return Response.json(
      { received: true, duplicate: rows[0]?.inserted === false },
      { headers },
    );
  } catch {
    // Let Resend retry; do not ack an event that was not durably recorded.
    return Response.json(
      { error: "EVENT_PERSISTENCE_FAILED" },
      { status: 503, headers },
    );
  }
}
