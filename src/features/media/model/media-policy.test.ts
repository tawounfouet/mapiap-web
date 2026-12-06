import { describe, expect, it } from "vitest";
import {
  MEDIA_LIMIT_BYTES,
  validMediaId,
  validateMediaUpload,
  safeDownloadName,
} from "./media-policy";
import { isSameOriginMutation } from "./media-origin";

const input = {
  originalFilename: "photo.webp",
  mimeType: "image/webp",
  title: "Illustration du cabinet",
  sizeBytes: 1200,
  altText: "Portrait architectural du cabinet",
  licenseNote: "Droits validés",
};

describe("B04 media safety policy", () => {
  it("accepts a bounded allowed raster file", () => {
    expect(validateMediaUpload(input)?.policy.extension).toBe("webp");
  });

  it("rejects SVG, executable names, content type mismatch, oversize", () => {
    expect(
      validateMediaUpload({ ...input, mimeType: "image/svg+xml" }),
    ).toBeNull();
    expect(
      validateMediaUpload({ ...input, originalFilename: "photo.jpg" }),
    ).toBeNull();
    expect(
      validateMediaUpload({ ...input, originalFilename: "../../photo.webp" }),
    ).toBeNull();
    expect(
      validateMediaUpload({ ...input, sizeBytes: MEDIA_LIMIT_BYTES + 1 }),
    ).toBeNull();
    expect(validateMediaUpload({ ...input, sizeBytes: 0 })).toBeNull();
  });

  it("accepts PDF as private-only input, rejects non-HTTPS source", () => {
    expect(
      validateMediaUpload({
        ...input,
        originalFilename: "rapport.pdf",
        mimeType: "application/pdf",
      })?.policy.kind,
    ).toBe("document");
    expect(
      validateMediaUpload({ ...input, sourceUrl: "http://example.test/x" }),
    ).toBeNull();
  });

  it("validates object ids and neutralizes download filenames", () => {
    expect(validMediaId("a7e4f29b-9299-467e-9ccd-a5a2c448ea86")).toBe(true);
    expect(validMediaId("../untrusted")).toBe(false);
    expect(safeDownloadName('doc"evil\r\n.pdf')).not.toContain("\r");
    expect(safeDownloadName('doc"evil\r\n.pdf')).not.toContain('"');
  });
});

describe("B04 same-origin mutation gate", () => {
  it("rejects missing and cross-origin Origin headers", () => {
    expect(
      isSameOriginMutation(
        new Request("https://mapiap.test/api/admin/media/uploads"),
      ),
    ).toBe(false);
    expect(
      isSameOriginMutation(
        new Request("https://mapiap.test/api/admin/media/uploads", {
          headers: { origin: "https://evil.example" },
        }),
      ),
    ).toBe(false);
  });

  it("accepts only matching origin", () => {
    expect(
      isSameOriginMutation(
        new Request("https://mapiap.test/api/admin/media/uploads", {
          headers: { origin: "https://mapiap.test" },
        }),
      ),
    ).toBe(true);
  });
});
