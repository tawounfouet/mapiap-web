import { z } from "zod";

export const MEDIA_LIMIT_BYTES = 5 * 1024 * 1024;
export const MEDIA_UPLOAD_URL_TTL_SECONDS = 120;

export const MEDIA_TYPES: Record<
  string,
  { extension: string; kind: "image" | "document" }
> = {
  "image/jpeg": { extension: "jpg", kind: "image" },
  "image/png": { extension: "png", kind: "image" },
  "image/webp": { extension: "webp", kind: "image" },
  "application/pdf": { extension: "pdf", kind: "document" },
};

export const mediaUploadSchema = z.object({
  originalFilename: z.string().min(1).max(255),
  title: z.string().min(1).max(200),
  mimeType: z.string().max(128),
  sizeBytes: z.number().int().min(1).max(MEDIA_LIMIT_BYTES),
  altText: z.string().max(500).optional(),
  authorCredit: z.string().max(200).optional(),
  sourceUrl: z.string().max(1000).optional(),
  licenseNote: z.string().max(500).optional(),
});

export type MediaUploadInput = z.infer<typeof mediaUploadSchema>;

export function validateMediaUpload(input: unknown) {
  const validated = mediaUploadSchema.safeParse(input);
  if (!validated.success) return null;
  const data = validated.data;
  const policy = MEDIA_TYPES[data.mimeType];
  if (!policy) return null;
  const extension = data.originalFilename.split(".").at(-1)?.toLowerCase();
  const validExtensions: Record<string, string[]> = {
    "image/jpeg": ["jpg", "jpeg"],
    "image/png": ["png"],
    "image/webp": ["webp"],
    "application/pdf": ["pdf"],
  };
  if (!extension || !validExtensions[data.mimeType].includes(extension))
    return null;
  if (
    data.originalFilename.includes("/") ||
    data.originalFilename.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(data.originalFilename)
  )
    return null;
  if (data.sourceUrl) {
    try {
      const url = new URL(data.sourceUrl);
      if (url.protocol !== "https:" || url.username || url.password)
        return null;
    } catch {
      return null;
    }
  }
  return { ...data, policy };
}

export function validMediaId(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

export function safeDownloadName(name: string) {
  const clean = name
    .replace(/[\r\n"\\\/\u0000-\u001f\u007f]/g, "_")
    .slice(0, 180);
  return clean || "mapiap-media";
}
