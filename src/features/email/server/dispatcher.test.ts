import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sql: vi.fn(),
  neon: vi.fn(),
  send: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@neondatabase/serverless", () => ({ neon: mocks.neon }));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: mocks.send };
  },
}));

import { dispatchContactNotifications } from "./dispatcher";

const id = "a7e4f29b-9299-467e-9ccd-a5a2c448ea86";
const job = {
  id: "c0203e29-04eb-445b-ac10-72950a8408aa",
  recipient: "cabinet@example.test",
  message_type: "contact_notification",
  sender_identity: "notifications@example.test",
  idempotency_key: "mapiap/contact/" + id,
  payload_json: { requestId: id, submittedAt: "2026-12-06T09:00:00Z" },
  attempt_count: 1,
  created_at: "2026-12-06T09:00:00Z",
};

describe("B03 email dispatcher", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("CONTACT_NOTIFICATIONS_ENABLED", "true");
    vi.stubEnv("MAPIAP_DISPATCH_NEON_BRANCH_ID", "br-test");
    vi.stubEnv(
      "MAPIAP_DISPATCH_DATABASE_URL",
      "postgresql://test:pass@localhost/mapiap",
    );
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("CONTACT_NOTIFICATION_TO", "cabinet@example.test");
    vi.stubEnv("CONTACT_NOTIFICATION_FROM", "notifications@example.test");
    vi.stubEnv("CONTACT_ADMIN_BASE_URL", "https://mapiap-conseils.com");
    mocks.neon.mockReturnValue(mocks.sql);
    mocks.sql.mockImplementation(async (strings: TemplateStringsArray) => {
      if (strings.join("").includes("mapiap_claim_contact_emails"))
        return [job];
      return [{ done: true }];
    });
    mocks.send.mockResolvedValue({
      data: { id: "resend-email-1" },
      error: null,
    });
  });

  afterEach(() => vi.unstubAllEnvs());

  it("sends a fixed minimal email with a stable Resend idempotency key", async () => {
    const stats = await dispatchContactNotifications();
    expect(stats).toEqual({
      claimed: 1,
      accepted: 1,
      retry: 0,
      failed: 0,
      unknown: 0,
    });
    expect(mocks.send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: ["cabinet@example.test"],
        from: "notifications@example.test",
      }),
      { idempotencyKey: "mapiap/contact/" + id },
    );
    expect(mocks.sql).toHaveBeenCalledTimes(2);
  });

  it("never sends when notifications are disabled", async () => {
    vi.stubEnv("CONTACT_NOTIFICATIONS_ENABLED", "false");
    expect(await dispatchContactNotifications()).toBeNull();
    expect(mocks.neon).not.toHaveBeenCalled();
  });

  it("sends a separate minimal receipt for a scoped submission in a single dispatch", async () => {
    vi.stubEnv("CONTACT_RECEIPTS_ENABLED", "true");
    vi.stubEnv("EMAIL_DISPATCH_BATCH_SIZE", "1");
    mocks.sql.mockResolvedValueOnce([
      job,
      {
        ...job,
        id: "c0203e29-04eb-445b-ac10-72950a8408ab",
        message_type: "contact_ack",
        recipient: "visitor@example.test",
        idempotency_key: "mapiap/contact-ack/" + id,
      },
    ]);

    expect(await dispatchContactNotifications(id)).toMatchObject({
      accepted: 2,
    });
    expect(mocks.sql.mock.calls[0]?.slice(1)).toEqual([
      "br-test",
      expect.any(String),
      2,
      id,
      true,
      "cabinet@example.test",
      "notifications@example.test",
    ]);
    expect(mocks.send).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        to: ["visitor@example.test"],
        text: expect.not.stringContaining("/admin/"),
      }),
      { idempotencyKey: "mapiap/contact-ack/" + id },
    );
  });

  it("does not blindly retry after an ambiguous provider timeout", async () => {
    mocks.send.mockRejectedValue(new Error("network timeout"));
    const result = await dispatchContactNotifications();
    expect(result?.unknown).toBe(1);
    expect(mocks.sql).toHaveBeenCalledTimes(2);
  });

  it("retries explicit provider rejection with a stable idempotency key", async () => {
    mocks.send.mockResolvedValue({
      data: null,
      error: { name: "rate_limit_exceeded", statusCode: 429 },
    });
    const result = await dispatchContactNotifications();
    expect(result?.retry).toBe(1);
  });
});
