import "server-only";

import { neon } from "@neondatabase/serverless";

import {
  isContactPriority,
  isContactStatus,
  normalizedMessagePage,
  normalizedMessageSearch,
  type ContactPriority,
  type ContactStatus,
} from "@/features/contact/model/message-workflow";

export interface MessageRow {
  id: string;
  full_name: string;
  email: string;
  organization: string | null;
  phone: string | null;
  message: string;
  status: ContactStatus;
  priority: ContactPriority;
  submitted_at: string;
  updated_at: string;
  resolved_at: string | null;
  archived_at: string | null;
  notification_status: string | null;
}

export interface MessageEvent {
  id: string;
  previous_status: ContactStatus;
  next_status: ContactStatus;
  previous_priority: ContactPriority;
  next_priority: ContactPriority;
  internal_note: string | null;
  created_at: string;
  actor_name: string | null;
}

export interface MessageFilters {
  q?: string;
  status?: string;
  priority?: string;
  page?: string;
}

export interface MessageList {
  items: MessageRow[];
  total: number;
  page: number;
  pages: number;
  pageSize: number;
  stats: { new: number; in_progress: number; resolved: number; all: number };
}

const PAGE_SIZE = 25;
const READ_ROLES: Record<string, string> = {
  "br-tiny-lab-bgnhrra9": "mapiap_messages_read_dev",
  "br-morning-waterfall-bgaag1y2": "mapiap_messages_read_preview",
};

async function readConnection() {
  if (process.env.VERCEL_ENV === "production") return null;
  const url = process.env.MAPIAP_MESSAGES_DATABASE_URL;
  const branch = process.env.MAPIAP_MESSAGES_NEON_BRANCH_ID;
  if (!url || !branch || !READ_ROLES[branch]) return null;
  if (process.env.MAPIAP_AUTHZ_NEON_BRANCH_ID !== branch) return null;
  try {
    const sql = neon(url);
    const rows = await sql`
      SELECT current_setting('neon.branch_id', true) AS branch_id,
        current_user AS role_name
    `;
    if (rows[0]?.branch_id !== branch || rows[0]?.role_name !== READ_ROLES[branch]) {
      return null;
    }
    return sql;
  } catch {
    return null;
  }
}

export async function listAdminMessages(filters: MessageFilters = {}): Promise<MessageList | null> {
  const sql = await readConnection();
  if (!sql) return null;

  const q = normalizedMessageSearch(filters.q).toLocaleLowerCase("fr");
  const status = isContactStatus(filters.status) ? filters.status : "";
  const priority = isContactPriority(filters.priority) ? filters.priority : "";
  const requestedPage = normalizedMessagePage(filters.page);

  try {
    const totals = await sql`
      SELECT count(*)::int AS all,
        count(*) FILTER (WHERE status = 'new')::int AS new,
        count(*) FILTER (WHERE status = 'in_progress')::int AS in_progress,
        count(*) FILTER (WHERE status = 'resolved')::int AS resolved
      FROM public.contact_requests WHERE deleted_at IS NULL
    `;
    const count = await sql`
      SELECT count(*)::int AS total
      FROM public.contact_requests AS c
      WHERE c.deleted_at IS NULL
        AND (${status === ""} OR c.status = ${status})
        AND (${priority === ""} OR c.priority = ${priority})
        AND (${q === ""} OR strpos(lower(
          coalesce(c.full_name, '') || ' ' || coalesce(c.email, '') ||
          ' ' || coalesce(c.organization, '') || ' ' || coalesce(c.message, '')
        ), ${q}) > 0)
    `;
    const total = Number(count[0]?.total ?? 0);
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const page = Math.min(requestedPage, pages);
    const offset = (page - 1) * PAGE_SIZE;
    const items = await sql`
      SELECT c.id, c.full_name, c.email, c.organization, c.phone,
        left(c.message, 180) AS message, c.status, c.priority,
        c.submitted_at, c.updated_at, c.resolved_at, c.archived_at,
        (SELECT o.status FROM public.email_outbox AS o
         WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
           AND o.message_type = 'contact_notification'
         ORDER BY o.created_at DESC LIMIT 1) AS notification_status
      FROM public.contact_requests AS c
      WHERE c.deleted_at IS NULL
        AND (${status === ""} OR c.status = ${status})
        AND (${priority === ""} OR c.priority = ${priority})
        AND (${q === ""} OR strpos(lower(
          coalesce(c.full_name, '') || ' ' || coalesce(c.email, '') ||
          ' ' || coalesce(c.organization, '') || ' ' || coalesce(c.message, '')
        ), ${q}) > 0)
      ORDER BY c.submitted_at DESC, c.id DESC
      LIMIT ${PAGE_SIZE} OFFSET ${offset}
    `;
    return {
      items: items as unknown as MessageRow[],
      total,
      page,
      pages,
      pageSize: PAGE_SIZE,
      stats: {
        all: Number(totals[0]?.all ?? 0),
        new: Number(totals[0]?.new ?? 0),
        in_progress: Number(totals[0]?.in_progress ?? 0),
        resolved: Number(totals[0]?.resolved ?? 0),
      },
    };
  } catch {
    return null;
  }
}

export async function getAdminMessage(id: string): Promise<MessageRow | null> {
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  const sql = await readConnection();
  if (!sql) return null;
  try {
    const rows = await sql`
      SELECT c.id, c.full_name, c.email, c.organization, c.phone, c.message,
        c.status, c.priority, c.submitted_at, c.updated_at,
        c.resolved_at, c.archived_at,
        (SELECT o.status FROM public.email_outbox AS o
         WHERE o.aggregate_id = c.id AND o.aggregate_type = 'contact_request'
           AND o.message_type = 'contact_notification'
         ORDER BY o.created_at DESC LIMIT 1) AS notification_status
      FROM public.contact_requests AS c
      WHERE c.id = ${id}::uuid AND c.deleted_at IS NULL LIMIT 1
    `;
    return (rows[0] as unknown as MessageRow) ?? null;
  } catch {
    return null;
  }
}

export async function listAdminMessageEvents(id: string): Promise<MessageEvent[] | null> {
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  const sql = await readConnection();
  if (!sql) return null;
  try {
    const rows = await sql`
      SELECT e.id, e.previous_status, e.next_status,
        e.previous_priority, e.next_priority, e.internal_note, e.created_at,
        u.display_name AS actor_name
      FROM public.contact_request_events AS e
      LEFT JOIN public.app_users AS u ON u.id = e.actor_id
      WHERE e.request_id = ${id}::uuid
      ORDER BY e.created_at DESC, e.id DESC LIMIT 100
    `;
    return rows as unknown as MessageEvent[];
  } catch {
    return null;
  }
}
