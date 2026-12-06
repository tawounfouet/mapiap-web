import "server-only";

import { neon } from "@neondatabase/serverless";

import {
  canTransitionContact,
  isContactPriority,
  isContactStatus,
  type ContactStatus,
  type ContactPriority,
} from "@/features/contact/model/message-workflow";
import { getAdminAccess } from "@/lib/auth/authorization";

const MANAGE_ROLES: Record<string, string> = {
  "br-tiny-lab-bgnhrra9": "mapiap_messages_manage_dev",
  "br-morning-waterfall-bgaag1y2": "mapiap_messages_manage_preview",
};

export function messageManagementConfigured(): boolean {
  const branch = process.env.MAPIAP_MESSAGES_MANAGE_NEON_BRANCH_ID;
  return (
    process.env.VERCEL_ENV !== "production" &&
    !!branch &&
    !!MANAGE_ROLES[branch] &&
    branch === process.env.MAPIAP_MESSAGES_NEON_BRANCH_ID &&
    branch === process.env.MAPIAP_AUTHZ_NEON_BRANCH_ID &&
    !!process.env.MAPIAP_MESSAGES_MANAGE_DATABASE_URL
  );
}

export interface MessageWorkflowInput {
  id: string;
  expectedStatus: string;
  expectedPriority: string;
  nextStatus: string;
  nextPriority: string;
  internalNote: string;
}

type ManageResult =
  | { ok: true }
  | { ok: false; code: "INVALID_INPUT" | "ACCESS_DENIED" | "UNAVAILABLE" | "CONFLICT" };

export async function manageMessage(input: MessageWorkflowInput): Promise<ManageResult> {
  const idIsValid = /^[a-f0-9-]{36}$/i.test(input.id);
  if (
    !idIsValid ||
    !isContactStatus(input.expectedStatus) ||
    !isContactStatus(input.nextStatus) ||
    !isContactPriority(input.expectedPriority) ||
    !isContactPriority(input.nextPriority) ||
    input.internalNote.length > 1000 ||
    !canTransitionContact(input.expectedStatus, input.nextStatus) ||
    (input.expectedStatus === "archived") ||
    (input.expectedStatus === input.nextStatus &&
      input.expectedPriority === input.nextPriority &&
      !input.internalNote.trim())
  ) {
    return { ok: false, code: "INVALID_INPUT" };
  }

  const access = await getAdminAccess("contacts.manage");
  if (access.status !== "authorized") return { ok: false, code: "ACCESS_DENIED" };
  if (!messageManagementConfigured()) return { ok: false, code: "UNAVAILABLE" };

  const branch = process.env.MAPIAP_MESSAGES_MANAGE_NEON_BRANCH_ID!;
  const url = process.env.MAPIAP_MESSAGES_MANAGE_DATABASE_URL!;

  try {
    const sql = neon(url);
    const connection = await sql`
      SELECT current_setting('neon.branch_id', true) AS branch_id,
        current_user AS role_name
    `;
    if (
      connection[0]?.branch_id !== branch ||
      connection[0]?.role_name !== MANAGE_ROLES[branch]
    ) {
      return { ok: false, code: "UNAVAILABLE" };
    }
    const result = await sql`
      SELECT public.mapiap_manage_contact(
        ${branch}, ${access.subject}, ${input.id}::uuid,
        ${input.expectedStatus}, ${input.expectedPriority},
        ${input.nextStatus}, ${input.nextPriority}, ${input.internalNote}
      ) AS changed
    `;
    return result[0]?.changed === true
      ? { ok: true }
      : { ok: false, code: "CONFLICT" };
  } catch {
    return { ok: false, code: "UNAVAILABLE" };
  }
}
