import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import sharp from "sharp";

import { makePublicImage, verifyMediaBytes } from "./verify-media";

describe("B04 media byte validation", () => {
  it("recognizes and validates a real PNG and image dimensions", async () => {
    const bytes = await sharp({
      create: { width: 10, height: 8, channels: 3, background: "#ffffff" },
    })
      .png()
      .toBuffer();
    expect(await verifyMediaBytes(bytes, "image/png")).toEqual({
      width: 10,
      height: 8,
    });
    await expect(verifyMediaBytes(bytes, "image/jpeg")).rejects.toThrow(
      "MIME_MISMATCH",
    );
  });

  it("does not accept an SVG disguised as an image", async () => {
    const malicious = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
    );
    await expect(verifyMediaBytes(malicious, "image/png")).rejects.toThrow(
      "MIME_MISMATCH",
    );
  });

  it("publishes a re-encoded image without EXIF and location metadata", async () => {
    const original = await sharp({
      create: { width: 8, height: 8, channels: 3, background: "#123456" },
    })
      .jpeg({ quality: 95 })
      .withExif({
        IFD0: { Artist: "Unit Test" },
      })
      .toBuffer();
    const publicImage = await makePublicImage(original, "image/jpeg");
    const info = await sharp(publicImage).metadata();
    expect(info.exif).toBeUndefined();
    expect(await verifyMediaBytes(publicImage, "image/jpeg")).toEqual({
      width: 8,
      height: 8,
    });
  });
});
