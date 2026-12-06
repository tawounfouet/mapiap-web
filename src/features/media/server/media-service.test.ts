import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  db: vi.fn(),
  storage: vi.fn(),
  presign: vi.fn(),
  query: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/authorization", () => ({ getAdminAccess: mocks.auth }));
vi.mock("@/features/media/server/media-db", () => ({ getMediaDb: mocks.db }));
vi.mock("@/lib/storage/neon-storage", () => ({
  MEDIA_PRIVATE_BUCKET: "mapiap-private-documents",
  MEDIA_PUBLIC_BUCKET: "mapiap-public-media",
  getNeonStorage: mocks.storage,
  getPublicMediaUrl: vi.fn(),
}));
vi.mock("@aws-sdk/s3-request-presigner", () => ({
  getSignedUrl: mocks.presign,
}));

import {
  reserveMediaUpload,
  privateMediaDownload,
  publishMedia,
} from "./media-service";

const valid = {
  originalFilename: "test.png",
  mimeType: "image/png",
  sizeBytes: 1024,
  title: "B04 QA",
  altText: "QA illustration",
  licenseNote: "Droits QA",
};

describe("B04 RBAC media access", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.auth.mockResolvedValue({ status: "unauthenticated" });
    mocks.db.mockResolvedValue(mocks.query);
    mocks.storage.mockReturnValue({
      branch: "br-tiny-lab-bgnhrra9",
      endpoint: "https://branch.example.test",
      client: { send: vi.fn() },
    });
    vi.stubEnv("MAPIAP_MEDIA_NEON_BRANCH_ID", "br-tiny-lab-bgnhrra9");
    mocks.presign.mockResolvedValue("https://signed.example.test/temporary");
  });

  it("never creates signed URLs for unauthenticated visitors", async () => {
    expect(await reserveMediaUpload(valid)).toMatchObject({
      ok: false,
      status: 401,
    });
    expect(mocks.db).not.toHaveBeenCalled();
    expect(mocks.presign).not.toHaveBeenCalled();
  });

  it("denies public publication to editor-only session", async () => {
    mocks.auth.mockResolvedValue({ status: "forbidden" });
    expect(
      await publishMedia("a7e4f29b-9299-467e-9ccd-a5a2c448ea86"),
    ).toMatchObject({
      ok: false,
      status: 403,
    });
    expect(mocks.storage).not.toHaveBeenCalled();
  });

  it("denies PDF uploads to non-admin editors", async () => {
    mocks.auth.mockResolvedValue({
      status: "authorized",
      subject: "editor-qa",
      displayName: "QA",
      roles: ["editor"],
    });
    expect(
      await reserveMediaUpload({
        ...valid,
        originalFilename: "finance.pdf",
        mimeType: "application/pdf",
      }),
    ).toMatchObject({ ok: false, status: 403 });
    expect(mocks.presign).not.toHaveBeenCalled();
  });

  it("fails closed on a branch mismatch even with a valid admin", async () => {
    mocks.auth.mockResolvedValue({
      status: "authorized",
      subject: "admin-qa",
      displayName: "QA",
      roles: ["admin"],
    });
    mocks.storage.mockReturnValue({
      branch: "br-wrong",
      client: { send: vi.fn() },
    });
    expect(await reserveMediaUpload(valid)).toMatchObject({
      ok: false,
      status: 503,
    });
    expect(mocks.presign).not.toHaveBeenCalled();
  });

  it("never reveals a private URL to a non-privileged visitor", async () => {
    expect(
      await privateMediaDownload("a7e4f29b-9299-467e-9ccd-a5a2c448ea86"),
    ).toMatchObject({ ok: false, status: 401 });
    expect(mocks.presign).not.toHaveBeenCalled();
  });
});
