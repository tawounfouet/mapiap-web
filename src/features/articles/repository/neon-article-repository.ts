import "server-only";

import { neon } from "@neondatabase/serverless";

import { getEditorialDb } from "@/features/editorial/server/editorial-db";
import type { ArticleRepository } from "@/features/articles/repository/article-repository";
import type { ArticleContent } from "@/types/content";

type PublicRow = {
  slug: string;
  title: string;
  excerpt: string;
  body: unknown;
};

const PUBLIC_ROLES: Record<string, string> = {
  "br-tiny-lab-bgnhrra9": "mapiap_editorial_public_dev",
  "br-morning-waterfall-bgaag1y2": "mapiap_editorial_public_preview",
};

function normalizeRow(row: PublicRow): ArticleContent {
  if (
    !Array.isArray(row.body) ||
    !row.body.every((paragraph) => typeof paragraph === "string")
  ) {
    throw new Error("INVALID_STORED_ARTICLE");
  }
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    body: row.body as string[],
  };
}

async function getPublicSql() {
  if (process.env.VERCEL_ENV === "production") return null;
  const url = process.env.MAPIAP_ARTICLE_PUBLIC_DATABASE_URL;
  const branch = process.env.MAPIAP_ARTICLE_PUBLIC_NEON_BRANCH_ID;
  if (!url || !branch || !PUBLIC_ROLES[branch]) return null;
  if (process.env.MAPIAP_EDITORIAL_NEON_BRANCH_ID !== branch) return null;

  try {
    const sql = neon(url);
    const rows = await sql`
      SELECT current_setting('neon.branch_id', true) AS branch_id,
        current_user AS role_name
    `;
    if (
      rows[0]?.branch_id !== branch ||
      rows[0]?.role_name !== PUBLIC_ROLES[branch]
    ) {
      return null;
    }
    return sql;
  } catch {
    return null;
  }
}

export class NeonArticleRepository implements ArticleRepository {
  async listPublished() {
    const sql = await getPublicSql();
    if (!sql) throw new Error("NEON_PUBLIC_ARTICLES_NOT_CONFIGURED");
    const rows = await sql`
      SELECT slug, title, excerpt, body FROM public.published_articles
      ORDER BY slug ASC LIMIT 100
    `;
    return (rows as unknown as PublicRow[]).map(normalizeRow);
  }

  async findPublishedBySlug(slug: string) {
    const sql = await getPublicSql();
    if (!sql) throw new Error("NEON_PUBLIC_ARTICLES_NOT_CONFIGURED");
    const rows = await sql`
      SELECT slug, title, excerpt, body
      FROM public.published_articles WHERE slug = ${slug} LIMIT 1
    `;
    return rows.length
      ? normalizeRow(rows[0] as unknown as PublicRow)
      : undefined;
  }

  async findPreviewBySlug(slug: string) {
    // Called only by the existing secret-protected draft-mode workflow.
    // Preview uses the private, branch-verified editorial role.
    const sql = await getEditorialDb();
    if (!sql) throw new Error("NEON_DRAFT_PREVIEW_NOT_CONFIGURED");
    const rows = await sql`
      SELECT slug, title, excerpt, body FROM public.articles
      WHERE slug = ${slug} AND status <> 'archived' LIMIT 1
    `;
    return rows.length
      ? normalizeRow(rows[0] as unknown as PublicRow)
      : undefined;
  }
}
