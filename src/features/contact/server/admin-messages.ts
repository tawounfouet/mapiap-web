import "server-only";

import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

import {
  isAdminMessageStatus,
  type AdminMessageStatus,
} from "@/features/contact/model/admin-message";

export interface AdminMessageRow {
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

export interface AdminMessageDetails extends AdminMessageRow {
  source: string;
  priority: string;
  category: string | null;
  privacy_notice_version: string;
  updated_at: string;
  receipt_status: string | null;
}

export interface AdminMessageSummary {
  total: number;
  new: number;
  inProgress: number;
  resolved: number;
}

export interface AdminMessageDashboard {
  summary: AdminMessageSummary;
  recent: AdminMessageRow[];
}

export interface AdminMessageListResult {
  items: AdminMessageRow[];
  page: number;
  pageSize: number;
  total: number;
}

interface AdminMessageListOptions {
  page?: number;
  query?: string;
  status?: AdminMessageStatus;
}

type NeonClient = NeonQueryFunction<false, false>;

function readConnection() {
  const url = process.env.MAPIAP_MESSAGES_DATABASE_URL;
  const branch = process.env.MAPIAP_MESSAGES_NEON_BRANCH_ID;
  if (!url || !branch) return null;
  return { url, branch };
}

async function getVerifiedClient(): Promise<NeonClient | null> {
  const config = readConnection();
  if (!config) return null;

  try {
    const sql = neon(config.url);
    const branch =
      await sql`SELECT current_setting('neon.branch_id', true) AS id`;
    if (branch[0]?.id !== config.branch) return null;
    return sql;
  } catch {
    return null;
  }
}

export async function getAdminMessageDashboard(): Promise<AdminMessageDashboard | null> {
  const sql = await getVerifiedClient();
  if (!sql) return null;

  try {
    const [summaryRows, recentRows] = await Promise.all([
      sql`
        SELECT
          count(*)::int AS total,
          count(*) FILTER (WHERE status = 'new')::int AS new_count,
          count(*) FILTER (WHERE status = 'in_progress')::int AS in_progress_count,
          count(*) FILTER (WHERE status = 'resolved')::int AS resolved_count
        FROM public.contact_requests
        WHERE deleted_at IS NULL
      `,
      sql`
        SELECT c.id, c.full_name, c.email, c.organization, c.phone, c.message,
          c.status, c.submitted_at,
          (SELECT o.status FROM public.email_outbox AS o
           WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
           AND o.message_type = 'contact_notification' LIMIT 1) AS notification_status
        FROM public.contact_requests AS c
        WHERE c.deleted_at IS NULL
        ORDER BY c.submitted_at DESC, c.id DESC
        LIMIT 5
      `,
    ]);

    const summary = summaryRows[0];
    return {
      summary: {
        total: Number(summary?.total ?? 0),
        new: Number(summary?.new_count ?? 0),
        inProgress: Number(summary?.in_progress_count ?? 0),
        resolved: Number(summary?.resolved_count ?? 0),
      },
      recent: recentRows as unknown as AdminMessageRow[],
    };
  } catch {
    return null;
  }
}

export async function listAdminMessages(
  options: AdminMessageListOptions = {},
): Promise<AdminMessageListResult | null> {
  const sql = await getVerifiedClient();
  if (!sql) return null;

  const pageSize = 20;
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const query = options.query?.trim().slice(0, 160) || null;
  const status = isAdminMessageStatus(options.status) ? options.status : null;
  const offset = (page - 1) * pageSize;

  try {
    const [countRows, rows] = await Promise.all([
      sql`
        SELECT count(*)::int AS total
        FROM public.contact_requests AS c
        WHERE c.deleted_at IS NULL
          AND (${query}::text IS NULL OR
            c.full_name ILIKE '%' || ${query}::text || '%' OR
            c.email ILIKE '%' || ${query}::text || '%' OR
            coalesce(c.organization, '') ILIKE '%' || ${query}::text || '%')
          AND (${status}::text IS NULL OR c.status = ${status}::text)
      `,
      sql`
        SELECT c.id, c.full_name, c.email, c.organization, c.phone, c.message,
          c.status, c.submitted_at,
          (SELECT o.status FROM public.email_outbox AS o
           WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
           AND o.message_type = 'contact_notification' LIMIT 1) AS notification_status
        FROM public.contact_requests AS c
        WHERE c.deleted_at IS NULL
          AND (${query}::text IS NULL OR
            c.full_name ILIKE '%' || ${query}::text || '%' OR
            c.email ILIKE '%' || ${query}::text || '%' OR
            coalesce(c.organization, '') ILIKE '%' || ${query}::text || '%')
          AND (${status}::text IS NULL OR c.status = ${status}::text)
        ORDER BY c.submitted_at DESC, c.id DESC
        LIMIT ${pageSize} OFFSET ${offset}
      `,
    ]);

    return {
      items: rows as unknown as AdminMessageRow[],
      page,
      pageSize,
      total: Number(countRows[0]?.total ?? 0),
    };
  } catch {
    return null;
  }
}

export async function getAdminMessage(
  id: string,
): Promise<AdminMessageDetails | null> {
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;

  const sql = await getVerifiedClient();
  if (!sql) return null;

  try {
    const rows = await sql`
      SELECT c.id, c.full_name, c.email, c.organization, c.phone, c.message,
        c.status, c.submitted_at, c.source, c.priority, c.category,
        c.privacy_notice_version, c.updated_at,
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
    return (rows[0] as unknown as AdminMessageDetails) ?? null;
  } catch {
    return null;
  }
}
