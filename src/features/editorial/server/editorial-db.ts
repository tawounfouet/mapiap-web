import "server-only";

import { neon } from "@neondatabase/serverless";

const BRANCH_ROLES: Record<string, string> = {
  "br-tiny-lab-bgnhrra9": "mapiap_editorial_dev",
  "br-morning-waterfall-bgaag1y2": "mapiap_editorial_preview",
};

export function editorialRuntimeConfig() {
  // Production requires a separately reviewed migration and release decision.
  if (process.env.VERCEL_ENV === "production") return null;

  const url = process.env.MAPIAP_EDITORIAL_DATABASE_URL;
  const branch = process.env.MAPIAP_EDITORIAL_NEON_BRANCH_ID;
  if (!url || !branch || !BRANCH_ROLES[branch]) return null;
  if (process.env.MAPIAP_AUTHZ_NEON_BRANCH_ID !== branch) return null;

  return { url, branch, expectedRole: BRANCH_ROLES[branch] };
}

export async function getEditorialDb() {
  const config = editorialRuntimeConfig();
  if (!config) return null;

  try {
    const sql = neon(config.url);
    const rows = await sql`
      SELECT current_setting('neon.branch_id', true) AS branch_id,
        current_user AS role_name
    `;
    if (
      rows[0]?.branch_id !== config.branch ||
      rows[0]?.role_name !== config.expectedRole
    ) {
      return null;
    }
    return sql;
  } catch {
    return null;
  }
}
