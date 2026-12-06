import "server-only";

import { createHash, randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import {
  MEDIA_LIMIT_BYTES,
  MEDIA_UPLOAD_URL_TTL_SECONDS,
  MEDIA_TYPES,
  safeDownloadName,
  validMediaId,
  validateMediaUpload,
} from "@/features/media/model/media-policy";
import type {
  MediaListItem,
  MediaRecord,
} from "@/features/media/server/media-db";
import {
  makePublicImage,
  verifyMediaBytes,
} from "@/features/media/server/verify-media";
import { getMediaDb } from "@/features/media/server/media-db";
import { getAdminAccess } from "@/lib/auth/authorization";
import {
  hasAdminPermission,
  type AdminPermission,
} from "@/lib/auth/permissions";
import {
  getNeonStorage,
  MEDIA_PRIVATE_BUCKET,
  MEDIA_PUBLIC_BUCKET,
  getPublicMediaUrl,
} from "@/lib/storage/neon-storage";

export type MediaFailure = {
  ok: false;
  status: 400 | 401 | 403 | 404 | 409 | 503;
  code: string;
};

function fail(status: MediaFailure["status"], code: string): MediaFailure {
  return { ok: false, status, code };
}

async function resolveContext(permission: AdminPermission) {
  const access = await getAdminAccess(permission);
  if (access.status !== "authorized") {
    const status =
      access.status === "unauthenticated"
        ? 401
        : access.status === "forbidden"
          ? 403
          : 503;
    return fail(status, "MEDIA_ACCESS_DENIED");
  }
  const sql = await getMediaDb();
  const storage = getNeonStorage();
  if (
    !sql ||
    !storage ||
    process.env.MAPIAP_MEDIA_NEON_BRANCH_ID !== storage.branch
  ) {
    return fail(503, "MEDIA_STORAGE_NOT_CONFIGURED");
  }
  return { ok: true as const, sql, storage, access };
}

export async function listMedia() {
  const ctx = await resolveContext("media.read");
  if (!ctx.ok) return ctx;

  const canWrite = hasAdminPermission(ctx.access.roles, "media.write");
  const canReadDocuments = hasAdminPermission(
    ctx.access.roles,
    "media.documents.read",
  );
  try {
    const rows = await ctx.sql`
      SELECT m.id, m.mime_type, m.original_filename, m.size_bytes,
        m.title, m.alt_text, m.license_note, m.upload_state
      FROM public.media_assets AS m
      WHERE (m.upload_state = 'published' OR ${canWrite})
        AND (m.mime_type <> 'application/pdf' OR ${canReadDocuments})
      ORDER BY m.created_at DESC LIMIT 100
    `;
    return { ok: true as const, items: rows as unknown as MediaListItem[] };
  } catch {
    return fail(503, "MEDIA_LIST_UNAVAILABLE");
  }
}

export async function reserveMediaUpload(input: unknown) {
  const validated = validateMediaUpload(input);
  if (!validated) return fail(400, "INVALID_MEDIA_UPLOAD");
  const ctx = await resolveContext("media.write");
  if (!ctx.ok) return ctx;
  if (
    validated.policy.kind === "document" &&
    !hasAdminPermission(ctx.access.roles, "media.documents.write")
  ) {
    return fail(403, "DOCUMENT_UPLOAD_FORBIDDEN");
  }

  const id = randomUUID();
  const key = "incoming/" + id + "." + validated.policy.extension;
  const ttlSeconds = MEDIA_UPLOAD_URL_TTL_SECONDS;

  try {
    const command = new PutObjectCommand({
      Bucket: MEDIA_PRIVATE_BUCKET,
      Key: key,
      ContentType: validated.mimeType,
      ContentLength: validated.sizeBytes,
    });
    const uploadUrl = await getSignedUrl(ctx.storage.client, command, {
      expiresIn: ttlSeconds,
    });

    // A media row must exist before the signed URL is returned.
    const rows = await ctx.sql`
      WITH asset AS (
        INSERT INTO public.media_assets (
          id, bucket, object_key, access_scope, upload_state,
          mime_type, size_bytes, original_filename, title, alt_text,
          source_url, author_credit, license_note, uploaded_by, pending_expires_at
        )
        SELECT ${id}::uuid, ${MEDIA_PRIVATE_BUCKET}, ${key}, 'private', 'pending',
          ${validated.mimeType}, ${validated.sizeBytes}, ${validated.originalFilename},
          ${validated.title}, ${validated.altText ?? null},
          ${validated.sourceUrl ?? null}, ${validated.authorCredit ?? null},
          ${validated.licenseNote ?? null}, u.id, now() + interval '15 minutes'
        FROM public.app_users u
        WHERE u.auth_subject = ${ctx.access.subject} AND u.status = 'active'
          AND (SELECT count(*) FROM public.media_assets existing
               WHERE existing.uploaded_by = u.id
                 AND existing.created_at > now() - interval '1 hour') < 20
        RETURNING id, uploaded_by
      )
      INSERT INTO public.media_events(media_id, actor_id, event_type)
      SELECT id, uploaded_by, 'reserved' FROM asset
      RETURNING media_id
    `;
    if (rows.length !== 1) return fail(403, "MEDIA_ACCOUNT_UNAVAILABLE");
    return {
      ok: true as const,
      id,
      url: uploadUrl,
      method: "PUT" as const,
      headers: { "Content-Type": validated.mimeType },
      expiresIn: ttlSeconds,
    };
  } catch {
    return fail(503, "UPLOAD_INIT_UNAVAILABLE");
  }
}

async function rejectOrReleaseValidation(
  ctx: Exclude<Awaited<ReturnType<typeof resolveContext>>, MediaFailure>,
  mediaId: string,
  rejected: boolean,
) {
  const nextStatus = rejected ? "rejected" : "pending";
  try {
    await ctx.sql`
      WITH changed AS (
        UPDATE public.media_assets m
        SET upload_state = ${nextStatus}, updated_at = now()
        WHERE m.id = ${mediaId}::uuid AND m.upload_state = 'validating'
        RETURNING m.id, m.uploaded_by
      )
      INSERT INTO public.media_events(media_id, actor_id, event_type)
      SELECT id, uploaded_by, 'rejected' FROM changed
      WHERE ${rejected}
    `;
  } catch {
    // Reconciliation runbook handles interrupted validations.
  }
}

export async function finalizeMediaUpload(id: string) {
  if (!validMediaId(id)) return fail(400, "INVALID_MEDIA_ID");
  const ctx = await resolveContext("media.write");
  if (!ctx.ok) return ctx;

  let row: MediaRecord;
  try {
    // Claim the pending item atomically before doing any S3 I/O.
    const claimed = await ctx.sql`
      UPDATE public.media_assets AS m
      SET upload_state = 'validating', updated_at = now()
      FROM public.app_users AS u
      WHERE m.id = ${id}::uuid AND m.uploaded_by = u.id
        AND u.auth_subject = ${ctx.access.subject} AND u.status = 'active'
        AND m.upload_state = 'pending' AND m.pending_expires_at > now()
      RETURNING m.*
    `;
    if (claimed.length !== 1) return fail(409, "MEDIA_NOT_PENDING");
    row = claimed[0] as unknown as MediaRecord;
  } catch {
    return fail(503, "MEDIA_CLAIM_UNAVAILABLE");
  }

  const extension = MEDIA_TYPES[row.mime_type]?.extension;
  if (!extension) {
    await rejectOrReleaseValidation(ctx, id, true);
    return fail(400, "UNSUPPORTED_MEDIA");
  }
  const finalKey = "private/" + id + "." + extension;
  let completed = false;
  let finalObjectWritten = false;
  let rejected = false;

  try {
    const head = await ctx.storage.client.send(
      new HeadObjectCommand({
        Bucket: MEDIA_PRIVATE_BUCKET,
        Key: row.object_key,
      }),
    );
    if (
      Number(head.ContentLength) !== Number(row.size_bytes) ||
      Number(head.ContentLength) > MEDIA_LIMIT_BYTES ||
      head.ContentType !== row.mime_type
    ) {
      rejected = true;
      throw new Error("BAD_MEDIA_HEADER");
    }
    const received = await ctx.storage.client.send(
      new GetObjectCommand({
        Bucket: MEDIA_PRIVATE_BUCKET,
        Key: row.object_key,
      }),
    );
    const raw = await received.Body?.transformToByteArray();
    if (!raw) throw new Error("MEDIA_EMPTY_BODY");
    const buffer = Buffer.from(raw);
    if (buffer.length !== Number(row.size_bytes)) {
      rejected = true;
      throw new Error("MEDIA_SIZE_CHANGED");
    }
    let dimensions: { width: number | null; height: number | null };
    try {
      dimensions = await verifyMediaBytes(buffer, row.mime_type);
    } catch {
      rejected = true;
      throw new Error("MEDIA_REJECTED_BY_VALIDATOR");
    }
    const sha256 = createHash("sha256").update(buffer).digest("hex");

    // Commit validated bytes to a DIFFERENT immutable key. The presigned PUT
    // can still be reused until expiry, but only on the untrusted incoming key.
    await ctx.storage.client.send(
      new PutObjectCommand({
        Bucket: MEDIA_PRIVATE_BUCKET,
        Key: finalKey,
        Body: buffer,
        ContentLength: buffer.length,
        ContentType: row.mime_type,
        ContentDisposition:
          row.mime_type === "application/pdf" ? "attachment" : "inline",
        CacheControl: "private, no-store",
        Metadata: { sha256 },
      }),
    );
    finalObjectWritten = true;

    const saved = await ctx.sql`
      WITH changed AS (
        UPDATE public.media_assets AS m
        SET object_key = ${finalKey}, upload_state = 'ready',
          checksum_sha256 = ${sha256}, width_px = ${dimensions.width},
          height_px = ${dimensions.height}, finalized_at = now(), updated_at = now(),
          pending_expires_at = NULL
        WHERE m.id = ${id}::uuid AND m.upload_state = 'validating'
          AND m.object_key = ${row.object_key}
        RETURNING m.id, m.uploaded_by
      )
      INSERT INTO public.media_events(media_id, actor_id, event_type)
      SELECT id, uploaded_by, 'finalized' FROM changed
      RETURNING media_id
    `;
    if (saved.length !== 1) throw new Error("MEDIA_COMMIT_FAILED");
    completed = true;

    // Staging cleanup is best effort. A failed cleanup NEVER removes the
    // validated private original, and is handled by the maintenance runbook.
    try {
      await ctx.storage.client.send(
        new DeleteObjectCommand({
          Bucket: MEDIA_PRIVATE_BUCKET,
          Key: row.object_key,
        }),
      );
    } catch {
      /* staging residue only */
    }

    return { ok: true as const, id, state: "ready" as const, sha256 };
  } catch {
    if (!completed) {
      if (finalObjectWritten) {
        try {
          await ctx.storage.client.send(
            new DeleteObjectCommand({
              Bucket: MEDIA_PRIVATE_BUCKET,
              Key: finalKey,
            }),
          );
        } catch {
          /* orphan reconciliation */
        }
      }
      await rejectOrReleaseValidation(ctx, id, rejected);
    }
    return fail(
      rejected ? 400 : 503,
      rejected ? "MEDIA_CONTENT_REJECTED" : "MEDIA_FINALIZE_UNAVAILABLE",
    );
  }
}

export async function publishMedia(id: string) {
  if (!validMediaId(id)) return fail(400, "INVALID_MEDIA_ID");
  const ctx = await resolveContext("media.publish");
  if (!ctx.ok) return ctx;

  let row: MediaRecord;
  try {
    const rows = await ctx.sql`
      UPDATE public.media_assets m
      SET upload_state = 'validating', updated_at = now()
      WHERE m.id = ${id}::uuid AND m.upload_state = 'ready'
        AND m.mime_type IN ('image/jpeg', 'image/png', 'image/webp')
        AND m.checksum_sha256 IS NOT NULL
        AND length(btrim(coalesce(m.alt_text, ''))) > 0
        AND length(btrim(coalesce(m.license_note, ''))) > 0
      RETURNING m.*
    `;
    if (rows.length !== 1) return fail(409, "MEDIA_NOT_PUBLISHABLE");
    row = rows[0] as unknown as MediaRecord;
  } catch {
    return fail(503, "MEDIA_PUBLICATION_UNAVAILABLE");
  }

  const extension = MEDIA_TYPES[row.mime_type].extension;
  const publicKey = "published/" + id + "." + extension;
  let written = false;
  try {
    const object = await ctx.storage.client.send(
      new GetObjectCommand({
        Bucket: MEDIA_PRIVATE_BUCKET,
        Key: row.object_key,
      }),
    );
    const raw = await object.Body?.transformToByteArray();
    if (!raw || raw.length > MEDIA_LIMIT_BYTES)
      throw new Error("PRIVATE_OBJECT_MISSING");
    const bytes = Buffer.from(raw);
    const sha = createHash("sha256").update(bytes).digest("hex");
    if (sha !== row.checksum_sha256) throw new Error("PRIVATE_OBJECT_TAMPERED");
    await verifyMediaBytes(bytes, row.mime_type);
    const publicBytes = await makePublicImage(bytes, row.mime_type);
    await ctx.storage.client.send(
      new PutObjectCommand({
        Bucket: MEDIA_PUBLIC_BUCKET,
        Key: publicKey,
        Body: publicBytes,
        ContentLength: publicBytes.length,
        ContentType: row.mime_type,
        ContentDisposition: "inline",
        CacheControl: "public, max-age=60",
      }),
    );
    written = true;

    const updated = await ctx.sql`
      WITH changed AS (
        UPDATE public.media_assets m
        SET upload_state = 'published', access_scope = 'public',
          public_object_key = ${publicKey}, published_at = now(), updated_at = now()
        WHERE m.id = ${id}::uuid AND m.upload_state = 'validating'
        RETURNING m.id, m.uploaded_by
      )
      INSERT INTO public.media_events(media_id, actor_id, event_type)
      SELECT id, ${null}::uuid, 'published' FROM changed
      RETURNING media_id
    `;
    if (updated.length !== 1) throw new Error("PUBLICATION_COMMIT_FAILED");
    return {
      ok: true as const,
      id,
      state: "published" as const,
      url: getPublicMediaUrl(ctx.storage.endpoint, publicKey),
    };
  } catch {
    if (written) {
      try {
        await ctx.storage.client.send(
          new DeleteObjectCommand({
            Bucket: MEDIA_PUBLIC_BUCKET,
            Key: publicKey,
          }),
        );
      } catch {
        /* Never report publication success on uncertain state */
      }
    }
    try {
      await ctx.sql`UPDATE public.media_assets SET upload_state = 'ready', updated_at = now()
        WHERE id = ${id}::uuid AND upload_state = 'validating'`;
    } catch {
      /* manual reconciliation */
    }
    return fail(503, "MEDIA_PUBLICATION_UNAVAILABLE");
  }
}

export async function unpublishMedia(id: string) {
  if (!validMediaId(id)) return fail(400, "INVALID_MEDIA_ID");
  const ctx = await resolveContext("media.publish");
  if (!ctx.ok) return ctx;
  try {
    const claimed = await ctx.sql`
      UPDATE public.media_assets
      SET upload_state = 'validating', updated_at = now()
      WHERE id = ${id}::uuid AND upload_state = 'published'
      RETURNING public_object_key
    `;
    if (claimed.length !== 1 || !claimed[0].public_object_key) {
      return fail(409, "MEDIA_NOT_PUBLISHED");
    }
    const key = String(claimed[0].public_object_key);
    // Delete the globally readable copy BEFORE updating the DB.
    await ctx.storage.client.send(
      new DeleteObjectCommand({
        Bucket: MEDIA_PUBLIC_BUCKET,
        Key: key,
      }),
    );
    const result = await ctx.sql`
      WITH changed AS (
        UPDATE public.media_assets
        SET upload_state = 'ready', access_scope = 'private',
          public_object_key = NULL, published_at = NULL, updated_at = now()
        WHERE id = ${id}::uuid AND upload_state = 'validating'
        RETURNING id
      )
      INSERT INTO public.media_events(media_id, actor_id, event_type)
      SELECT changed.id, u.id, 'unpublished' FROM changed
      JOIN public.app_users u ON u.auth_subject = ${ctx.access.subject}
      RETURNING media_id
    `;
    if (result.length !== 1) return fail(503, "MEDIA_UNPUBLISH_RECONCILE");
    return { ok: true as const, id, state: "ready" as const };
  } catch {
    // May have removed the public object; do not restore publication blindly.
    return fail(503, "MEDIA_UNPUBLISH_RECONCILE");
  }
}

export async function archiveMedia(id: string) {
  if (!validMediaId(id)) return fail(400, "INVALID_MEDIA_ID");
  const ctx = await resolveContext("media.publish");
  if (!ctx.ok) return ctx;
  try {
    const rows = await ctx.sql`
      WITH changed AS (
        UPDATE public.media_assets m
        SET upload_state = 'archived', archived_at = now(), updated_at = now()
        WHERE m.id = ${id}::uuid AND m.upload_state = 'ready'
          AND NOT EXISTS (SELECT 1 FROM public.media_usages u WHERE u.media_id = m.id)
        RETURNING m.id
      )
      INSERT INTO public.media_events(media_id, actor_id, event_type)
      SELECT changed.id, u.id, 'archived' FROM changed
      JOIN public.app_users u ON u.auth_subject = ${ctx.access.subject}
      RETURNING media_id
    `;
    if (rows.length !== 1) return fail(409, "MEDIA_IN_USE_OR_NOT_READY");
    return { ok: true as const, id, state: "archived" as const };
  } catch {
    return fail(503, "MEDIA_ARCHIVE_UNAVAILABLE");
  }
}

export async function privateMediaDownload(id: string, preview = false) {
  if (!validMediaId(id)) return fail(400, "INVALID_MEDIA_ID");
  const ctx = await resolveContext("media.read");
  if (!ctx.ok) return ctx;

  try {
    const rows = await ctx.sql`
      SELECT * FROM public.media_assets
      WHERE id = ${id}::uuid AND upload_state IN ('ready', 'published') LIMIT 1
    `;
    if (rows.length !== 1) return fail(404, "MEDIA_NOT_FOUND");
    const row = rows[0] as unknown as MediaRecord;
    if (preview && !row.mime_type.startsWith("image/")) {
      return fail(400, "PREVIEW_RESTRICTED_TO_IMAGES");
    }
    if (
      row.mime_type === "application/pdf" &&
      !hasAdminPermission(ctx.access.roles, "media.documents.read")
    ) {
      return fail(403, "PRIVATE_DOCUMENT_FORBIDDEN");
    }
    if (!hasAdminPermission(ctx.access.roles, "media.write")) {
      // Readers may access the explicitly released public image only.
      // Never issue a signed URL for the private original to a reader.
      if (
        row.upload_state !== "published" ||
        row.mime_type === "application/pdf" ||
        !row.public_object_key
      ) {
        return fail(403, "PRIVATE_MEDIA_FORBIDDEN");
      }
      return {
        ok: true as const,
        url: getPublicMediaUrl(ctx.storage.endpoint, row.public_object_key),
      };
    }

    // Private GET is audited before issuing a capability URL.
    const logged = await ctx.sql`
      INSERT INTO public.media_events(media_id, actor_id, event_type)
      SELECT ${id}::uuid, u.id, 'viewed_private' FROM public.app_users u
      WHERE u.auth_subject = ${ctx.access.subject} AND u.status = 'active'
      RETURNING id
    `;
    if (logged.length !== 1) return fail(503, "MEDIA_AUDIT_FAILED");

    const url = await getSignedUrl(
      ctx.storage.client,
      new GetObjectCommand({
        Bucket: MEDIA_PRIVATE_BUCKET,
        Key: row.object_key,
        ResponseContentDisposition: preview
          ? "inline"
          : 'attachment; filename="' +
            safeDownloadName(row.original_filename) +
            '"',
        ResponseContentType:
          row.mime_type === "application/pdf"
            ? "application/octet-stream"
            : row.mime_type,
      }),
      { expiresIn: 60 },
    );
    return { ok: true as const, url };
  } catch {
    return fail(503, "MEDIA_DOWNLOAD_UNAVAILABLE");
  }
}

export async function cleanupAbandonedUploads() {
  const ctx = await resolveContext("media.publish");
  if (!ctx.ok) return ctx;

  try {
    // Cleanup is intentionally limited to the untrusted incoming/ prefix.
    // Never delete a validated private original, even if its status is
    // "validating" after a failed publish or unpublish.
    const rows = await ctx.sql`
      SELECT id, object_key
      FROM public.media_assets
      WHERE object_key LIKE 'incoming/%'
        AND upload_state IN ('pending', 'validating', 'rejected')
        AND pending_expires_at < now() - interval '24 hours'
      ORDER BY created_at ASC LIMIT 20
    `;
    let cleaned = 0;
    for (const row of rows) {
      const key = String(row.object_key);
      if (!/^incoming\/[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/.test(key)) continue;
      try {
        await ctx.storage.client.send(
          new DeleteObjectCommand({
            Bucket: MEDIA_PRIVATE_BUCKET,
            Key: key,
          }),
        );
        const done = await ctx.sql`
          WITH changed AS (
            UPDATE public.media_assets
            SET upload_state = 'rejected', updated_at = now()
            WHERE id = ${row.id}::uuid AND object_key = ${key}
              AND upload_state IN ('pending', 'validating', 'rejected')
            RETURNING id
          )
          INSERT INTO public.media_events(media_id, actor_id, event_type)
          SELECT changed.id, u.id, 'cleanup' FROM changed
          JOIN public.app_users u ON u.auth_subject = ${ctx.access.subject}
          RETURNING media_id
        `;
        if (done.length === 1) cleaned++;
      } catch {
        // Retry through a later admin-invoked maintenance request.
      }
    }
    return { ok: true as const, examined: rows.length, cleaned };
  } catch {
    return fail(503, "MEDIA_CLEANUP_UNAVAILABLE");
  }
}
