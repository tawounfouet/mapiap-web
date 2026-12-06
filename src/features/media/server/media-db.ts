import "server-only";
import { neon } from "@neondatabase/serverless";

export interface MediaRecord {
  id: string;
  bucket: string;
  object_key: string;
  access_scope: "private" | "public";
  upload_state:
    | "pending"
    | "validating"
    | "ready"
    | "published"
    | "rejected"
    | "quarantined"
    | "archived";
  mime_type: string;
  original_filename: string;
  size_bytes: number;
  title: string | null;
  alt_text: string | null;
  author_credit: string | null;
  license_note: string | null;
  source_url: string | null;
  checksum_sha256: string | null;
  width_px: number | null;
  height_px: number | null;
  public_object_key: string | null;
  pending_expires_at: string | null;
  created_at: string;
  updated_at: string;
  uploaded_by: string | null;
}

export async function getMediaDb() {
  const url = process.env.MAPIAP_MEDIA_DATABASE_URL;
  const expectedBranch = process.env.MAPIAP_MEDIA_NEON_BRANCH_ID;
  if (
    !url ||
    !expectedBranch ||
    !["br-tiny-lab-bgnhrra9", "br-morning-waterfall-bgaag1y2"].includes(
      expectedBranch,
    )
  )
    return null;
  try {
    const sql = neon(url);
    const rows =
      await sql`SELECT current_setting('neon.branch_id', true) AS branch_id`;
    if (rows[0]?.branch_id !== expectedBranch) return null;
    return sql;
  } catch {
    return null;
  }
}

export type MediaListItem = Pick<
  MediaRecord,
  | "id"
  | "mime_type"
  | "original_filename"
  | "size_bytes"
  | "title"
  | "alt_text"
  | "license_note"
  | "upload_state"
>;
