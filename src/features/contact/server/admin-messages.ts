import "server-only";

import { neon } from "@neondatabase/serverless";

interface MessageRow {
  id: string;
  full_name: string;
  email: string;
  organization: string | null;
  phone: string | null;
  message: string;
  status: string;
  submitted_at: string;
  notification_status: string | null;
}

interface MessageDetails extends MessageRow {
  receipt_status: string | null;
}

function readConnection() {
  const url = process.env.MAPIAP_MESSAGES_DATABASE_URL;
  const branch = process.env.MAPIAP_MESSAGES_NEON_BRANCH_ID;
  if (!url || !branch) return null;
  return { url, branch };
}

export async function listAdminMessages(): Promise<MessageRow[] | null> {
  const config = readConnection();
  if (!config) return null;
  try {
    const sql = neon(config.url);
    const branch =
      await sql`SELECT current_setting('neon.branch_id', true) AS id`;
    if (branch[0]?.id !== config.branch) return null;
    const rows = await sql`
      SELECT c.id, c.full_name, c.email, c.organization, c.phone, c.message,
        c.status, c.submitted_at,
        (SELECT o.status FROM public.email_outbox AS o
         WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
         AND o.message_type = 'contact_notification' LIMIT 1) AS notification_status
      FROM public.contact_requests AS c
      WHERE c.deleted_at IS NULL
      ORDER BY c.submitted_at DESC, c.id DESC LIMIT 50
    `;
    return rows as unknown as MessageRow[];
  } catch {
    return null;
  }
}

export async function getAdminMessage(
  id: string,
): Promise<MessageDetails | null> {
  const config = readConnection();
  if (!config || !/^[a-f0-9-]{36}$/i.test(id)) return null;
  try {
    const sql = neon(config.url);
    const branch =
      await sql`SELECT current_setting('neon.branch_id', true) AS id`;
    if (branch[0]?.id !== config.branch) return null;
    const rows = await sql`
      SELECT c.id, c.full_name, c.email, c.organization, c.phone, c.message,
        c.status, c.submitted_at,
        (SELECT o.status FROM public.email_outbox AS o
         WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
         AND o.message_type = 'contact_notification' LIMIT 1) AS notification_status,
        (SELECT o.status FROM public.email_outbox AS o
         WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
         AND o.message_type = 'contact_ack' LIMIT 1) AS receipt_status
      FROM public.contact_requests AS c
      WHERE c.id = ${id}::uuid AND c.deleted_at IS NULL
      LIMIT 1
    `;
    return (rows[0] as unknown as MessageDetails) ?? null;
  } catch {
    return null;
  }
}
