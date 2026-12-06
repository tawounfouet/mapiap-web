import "server-only";

import { neon } from "@neondatabase/serverless";

import { getManagedAuth } from "@/lib/auth/server";
import {
  evaluateMembership,
  hasAdminPermission,
  type AdminPermission,
  type AdminRole,
} from "@/lib/auth/permissions";

export type AdminAccess =
  | { status: "unauthenticated" }
  | { status: "forbidden" }
  | { status: "unavailable" }
  | {
      status: "authorized";
      subject: string;
      displayName: string;
      roles: readonly AdminRole[];
    };

export async function getAdminAccess(
  permission: AdminPermission = "dashboard.read",
): Promise<AdminAccess> {
  const auth = getManagedAuth();
  if (!auth) {
    return { status: "unavailable" };
  }

  let subject: string;
  let displayName: string;

  try {
    const { data: session, error } = await auth.getSession();
    if (error) {
      return { status: "unavailable" };
    }
    if (!session?.user?.id) {
      return { status: "unauthenticated" };
    }
    if (session.user.emailVerified !== true) {
      return { status: "forbidden" };
    }

    subject = session.user.id;
    displayName = session.user.name || "Collaborateur MAPIAP";
  } catch {
    return { status: "unavailable" };
  }

  const connectionString = process.env.MAPIAP_AUTHZ_DATABASE_URL;
  const expectedBranch = process.env.MAPIAP_AUTHZ_NEON_BRANCH_ID;
  if (!connectionString || !expectedBranch) {
    return { status: "unavailable" };
  }

  try {
    const sql = neon(connectionString);
    const branch = await sql`
      SELECT current_setting('neon.branch_id', true) AS branch_id
    `;
    if (branch[0]?.branch_id !== expectedBranch) {
      return { status: "unavailable" };
    }

    // Only the authenticated subject from the server-validated session is used.
    // No browser-provided email, role, or user ID can authorize a request.
    const records = await sql`
      SELECT u.status, r.role
      FROM public.app_users AS u
      LEFT JOIN public.app_user_roles AS r ON r.user_id = u.id
      WHERE u.auth_subject = ${subject}
    `;

    const status = (records[0]?.status as string | undefined) ?? null;
    const roles = evaluateMembership(
      status,
      records.map((record) => record.role),
    );

    if (!hasAdminPermission(roles, permission)) {
      return { status: "forbidden" };
    }

    return { status: "authorized", subject, displayName, roles };
  } catch {
    // A provider/DB failure MUST NEVER turn into an authorized session.
    return { status: "unavailable" };
  }
}
