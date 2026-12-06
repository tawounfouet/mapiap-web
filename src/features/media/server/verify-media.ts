import "server-only";

import { MEDIA_LIMIT_BYTES, MEDIA_TYPES } from "@/features/media/model/media-policy";

export async function verifyMediaBytes(bytes: Buffer, declaredType: string) {
  if (bytes.length < 1 || bytes.length > MEDIA_LIMIT_BYTES || !MEDIA_TYPES[declaredType]) {
    throw new Error("INVALID_MEDIA_SIZE");
  }
  const { fileTypeFromBuffer } = await import("file-type");
  const sniffed = await fileTypeFromBuffer(bytes);
  if (!sniffed || sniffed.mime !== declaredType) {
    throw new Error("MIME_MISMATCH");
  }
  if (declaredType === "application/pdf") {
    // PDFs never enter the public bucket in B04 P0.
    return { width: null, height: null };
  }
  const sharp = (await import("sharp")).default;
  const meta = await sharp(bytes, { failOn: "error", limitInputPixels: 40_000_000 }).metadata();
  if (!meta.width || !meta.height || meta.width > 8192 || meta.height > 8192 ||
      meta.pages && meta.pages > 1 || meta.width * meta.height > 40_000_000) {
    throw new Error("INVALID_IMAGE_DIMENSIONS");
  }
  return { width: meta.width, height: meta.height };
}

