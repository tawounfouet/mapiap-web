import "server-only";

import {
  MEDIA_LIMIT_BYTES,
  MEDIA_TYPES,
} from "@/features/media/model/media-policy";

export async function verifyMediaBytes(bytes: Buffer, declaredType: string) {
  if (
    bytes.length < 1 ||
    bytes.length > MEDIA_LIMIT_BYTES ||
    !MEDIA_TYPES[declaredType]
  ) {
    throw new Error("INVALID_MEDIA_SIZE");
  }
  const { fileTypeFromBuffer } = await import("file-type");
  // Normalize to the active runtime's Uint8Array realm. In Vitest/JSDOM,
  // Buffer may originate in a different realm and fail file-type's guard.
  const sniffed = await fileTypeFromBuffer(new Uint8Array(bytes));
  if (!sniffed || sniffed.mime !== declaredType) {
    throw new Error("MIME_MISMATCH");
  }
  if (declaredType === "application/pdf") {
    // PDFs never enter the public bucket in B04 P0.
    return { width: null, height: null };
  }
  const sharp = (await import("sharp")).default;
  const meta = await sharp(bytes, {
    failOn: "error",
    limitInputPixels: 40_000_000,
  }).metadata();
  if (
    !meta.width ||
    !meta.height ||
    meta.width > 8192 ||
    meta.height > 8192 ||
    (meta.pages && meta.pages > 1) ||
    meta.width * meta.height > 40_000_000
  ) {
    throw new Error("INVALID_IMAGE_DIMENSIONS");
  }
  return { width: meta.width, height: meta.height };
}

export async function makePublicImage(bytes: Buffer, mime: string) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
    throw new Error("PUBLIC_IMAGE_ONLY");
  }
  const sharp = (await import("sharp")).default;
  const instance = sharp(bytes, {
    failOn: "error",
    limitInputPixels: 40_000_000,
  }).rotate();
  const output =
    mime === "image/jpeg"
      ? await instance.jpeg({ quality: 85 }).toBuffer()
      : mime === "image/webp"
        ? await instance.webp({ quality: 85 }).toBuffer()
        : await instance.png({ compressionLevel: 9 }).toBuffer();
  if (output.length < 1 || output.length > MEDIA_LIMIT_BYTES) {
    throw new Error("PUBLIC_IMAGE_TOO_LARGE");
  }
  // Sharp strips EXIF/GPS and other metadata unless keepMetadata is requested.
  await verifyMediaBytes(output, mime);
  return output;
}
