import "server-only";

import type { AdminPermission } from "@/lib/auth/permissions";
import { hasAdminPermission } from "@/lib/auth/permissions";
import { getAdminAccess } from "@/lib/auth/authorization";
import { getEditorialDb } from "@/features/editorial/server/editorial-db";
import {
  articleDraftSchema,
  articleIdSchema,
  asArticleParagraphs,
  type EditorialArticle,
} from "@/features/editorial/model/article";

type Failure = {
  ok: false;
  status: 400 | 401 | 403 | 404 | 409 | 503;
  code: string;
};
const fail = (status: Failure["status"], code: string): Failure => ({
  ok: false,
  status,
  code,
});

async function context(permission: AdminPermission) {
  const access = await getAdminAccess(permission);
  if (access.status !== "authorized") {
    if (access.status === "unauthenticated")
      return fail(401, "UNAUTHENTICATED");
    if (access.status === "forbidden") return fail(403, "FORBIDDEN");
    return fail(503, "AUTH_UNAVAILABLE");
  }
  const sql = await getEditorialDb();
  if (!sql) return fail(503, "EDITORIAL_DB_UNAVAILABLE");
  return { ok: true as const, sql, access };
}

export async function listEditorialArticles() {
  const ctx = await context("articles.read");
  if (!ctx.ok) return ctx;
  try {
    const rows = await ctx.sql`
      SELECT id, slug, title, excerpt, body, status, version, updated_at, published_at
      FROM public.articles ORDER BY updated_at DESC LIMIT 100
    `;
    return {
      ok: true as const,
      articles: rows as unknown as EditorialArticle[],
    };
  } catch {
    return fail(503, "ARTICLES_LIST_UNAVAILABLE");
  }
}

export async function getEditorialArticle(id: string) {
  if (!articleIdSchema.safeParse(id).success) return fail(400, "INVALID_ID");
  const ctx = await context("articles.read");
  if (!ctx.ok) return ctx;
  try {
    const rows = await ctx.sql`
      SELECT id, slug, title, excerpt, body, status, version, updated_at, published_at
      FROM public.articles WHERE id = ${id}::uuid LIMIT 1
    `;
    if (!rows.length) return fail(404, "ARTICLE_NOT_FOUND");
    return {
      ok: true as const,
      article: rows[0] as unknown as EditorialArticle,
    };
  } catch {
    return fail(503, "ARTICLE_READ_UNAVAILABLE");
  }
}

export async function saveEditorialDraft(
  input: unknown,
  id?: string,
  expectedVersion?: number,
) {
  const parsed = articleDraftSchema.safeParse(input);
  if (!parsed.success) return fail(400, "INVALID_ARTICLE");
  if (
    id &&
    (!articleIdSchema.safeParse(id).success ||
      !Number.isInteger(expectedVersion) ||
      (expectedVersion ?? 0) < 1)
  ) {
    return fail(400, "INVALID_VERSION_OR_ID");
  }
  const ctx = await context("articles.write");
  if (!ctx.ok) return ctx;

  const { title, excerpt, slug, body } = parsed.data;
  const jsonBody = JSON.stringify(asArticleParagraphs(body));
  const isAdmin = hasAdminPermission(ctx.access.roles, "articles.publish");

  try {
    // All content changes and their revisions commit in one SQL statement.
    // The verified Neon Auth subject is mapped to a real active app user.
    if (!id) {
      const rows = await ctx.sql`
        WITH actor AS (
          SELECT id FROM public.app_users
          WHERE auth_subject = ${ctx.access.subject} AND status = 'active'
        ), added AS (
          INSERT INTO public.articles (slug, title, excerpt, body, author_id)
          SELECT ${slug}, ${title}, ${excerpt}, ${jsonBody}::jsonb, actor.id
          FROM actor RETURNING id, version, author_id
        ), revision AS (
          INSERT INTO public.article_revisions
            (article_id, revision_no, title, excerpt, body, author_id)
          SELECT added.id, added.version, ${title}, ${excerpt},
            ${jsonBody}::jsonb, added.author_id FROM added
          RETURNING article_id
        )
        SELECT added.id, added.version FROM added JOIN revision
          ON revision.article_id = added.id
      `;
      if (!rows.length) return fail(403, "ACCOUNT_NOT_ACTIVE");
      return {
        ok: true as const,
        id: String(rows[0].id),
        version: Number(rows[0].version),
      };
    }

    const rows = await ctx.sql`
      WITH actor AS (
        SELECT id FROM public.app_users
        WHERE auth_subject = ${ctx.access.subject} AND status = 'active'
      ), changed AS (
        UPDATE public.articles AS a
        SET title = ${title}, excerpt = ${excerpt}, slug = ${slug},
          body = ${jsonBody}::jsonb, version = a.version + 1,
          updated_at = now()
        FROM actor
        WHERE a.id = ${id}::uuid AND a.status = 'draft'
          AND a.version = ${expectedVersion!}
          AND (a.author_id = actor.id OR ${isAdmin})
        RETURNING a.id, a.version, actor.id AS actor_id
      ), revision AS (
        INSERT INTO public.article_revisions
          (article_id, revision_no, title, excerpt, body, author_id)
        SELECT changed.id, changed.version, ${title}, ${excerpt},
          ${jsonBody}::jsonb, changed.actor_id FROM changed
        RETURNING article_id
      )
      SELECT changed.id, changed.version FROM changed JOIN revision
        ON revision.article_id = changed.id
    `;
    if (!rows.length) return fail(409, "CONFLICT_OR_FORBIDDEN");
    return {
      ok: true as const,
      id: String(rows[0].id),
      version: Number(rows[0].version),
    };
  } catch {
    return fail(409, "SAVE_FAILED_OR_DUPLICATE_SLUG");
  }
}

export async function transitionEditorialArticle(
  id: string,
  next: "in_review" | "approved" | "published",
) {
  if (!articleIdSchema.safeParse(id).success) return fail(400, "INVALID_ID");
  if (!["in_review", "approved", "published"].includes(next)) {
    return fail(400, "INVALID_TRANSITION");
  }
  const permission: AdminPermission =
    next === "in_review" ? "articles.write" : "articles.publish";
  const ctx = await context(permission);
  if (!ctx.ok) return ctx;

  // Publishing is off by default even in dev and never enabled in Production.
  if (
    next === "published" &&
    process.env.MAPIAP_EDITORIAL_PUBLISH_ENABLED !== "true"
  ) {
    return fail(403, "PUBLISHING_DISABLED");
  }
  const previous =
    next === "in_review"
      ? "draft"
      : next === "approved"
        ? "in_review"
        : "approved";
  const isAdmin = hasAdminPermission(ctx.access.roles, "articles.publish");

  try {
    const rows = await ctx.sql`
      WITH actor AS (
        SELECT id FROM public.app_users
        WHERE auth_subject = ${ctx.access.subject} AND status = 'active'
      )
      UPDATE public.articles AS a
      SET status = ${next},
        published_at = CASE WHEN ${next} = 'published' THEN now() ELSE a.published_at END,
        published_revision_no = CASE WHEN ${next} = 'published' THEN a.version ELSE a.published_revision_no END,
        updated_at = now()
      FROM actor
      WHERE a.id = ${id}::uuid AND a.status = ${previous}
        AND (a.author_id = actor.id OR ${isAdmin})
      RETURNING a.id, a.slug
    `;
    if (!rows.length) return fail(409, "INVALID_STATE_OR_FORBIDDEN");
    return { ok: true as const, id, slug: String(rows[0].slug) };
  } catch {
    return fail(503, "TRANSITION_UNAVAILABLE");
  }
}
