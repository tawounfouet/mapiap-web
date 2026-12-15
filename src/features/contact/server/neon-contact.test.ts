import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ neon: vi.fn(), sql: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@neondatabase/serverless", () => ({ neon: mocks.neon }));

import { persistContact } from "@/features/contact/server/neon-contact";

const input = {
  fullName: "Marie Exemple",
  email: "marie@example.test",
  organization: "",
  phone: "",
  message: "Nous souhaitons organiser une réunion de conseil.",
  privacyAccepted: true,
  website: "",
  submissionId: "a7e4f29b-9299-467e-9ccd-a5a2c448ea86",
};

describe("B03 atomic Contact persistence", () => {
  beforeEach(() => {
    vi.stubEnv(
      "MAPIAP_CONTACT_DATABASE_URL",
      "postgresql://test:pass@localhost/mapiap",
    );
    vi.stubEnv("MAPIAP_CONTACT_NEON_BRANCH_ID", "br-test-development");
    vi.stubEnv("CONTACT_NOTIFICATION_TO", "cabinet@example.test");
    vi.stubEnv("CONTACT_NOTIFICATION_FROM", "notifications@example.test");
    vi.stubEnv("CONTACT_PRIVACY_NOTICE_VERSION", "test-v1");
    vi.resetAllMocks();
    mocks.neon.mockReturnValue(mocks.sql);
    mocks.sql.mockResolvedValue([
      { request_id: "id-1", outbox_id: "job-1", created: true },
    ]);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("uses one atomic SQL function and acknowledges only a committed result", async () => {
    expect(await persistContact(input)).toBe("saved");
    expect(mocks.sql).toHaveBeenCalledTimes(1);
    expect(mocks.sql.mock.calls[0]?.slice(1)).toContain(input.submissionId);
  });

  it("deduplicates retries using the same submission ID", async () => {
    mocks.sql.mockResolvedValue([
      { request_id: "id-1", outbox_id: "job-1", created: false },
    ]);
    expect(await persistContact(input)).toBe("duplicate");
  });

  it("enqueues a receipt only for the allowed address when Preview is restricted", async () => {
    vi.stubEnv("CONTACT_RECEIPTS_ENABLED", "true");
    vi.stubEnv("CONTACT_RECEIPT_TEST_TO", "MARIE@example.test");
    expect(await persistContact(input)).toBe("saved");
    expect(
      await persistContact({ ...input, email: "someone@example.test" }),
    ).toBe("saved");
    expect(mocks.sql.mock.calls[0]?.at(-1)).toBe(true);
    expect(mocks.sql.mock.calls[1]?.at(-1)).toBe(false);
  });

  it("refuses incomplete configuration before any database connection", async () => {
    vi.stubEnv("CONTACT_NOTIFICATION_TO", "");
    expect(await persistContact(input)).toBe("unavailable");
    expect(mocks.neon).not.toHaveBeenCalled();
  });

  it("never reports success when SQL fails", async () => {
    mocks.sql.mockRejectedValue(new Error("network unavailable"));
    expect(await persistContact(input)).toBe("error");
  });

  it("maps SQL rate limiting without revealing personal data", async () => {
    mocks.sql.mockRejectedValue(new Error("RATE_LIMITED"));
    expect(await persistContact(input)).toBe("rate_limited");
  });
});
