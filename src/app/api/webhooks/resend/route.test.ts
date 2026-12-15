import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  verify: vi.fn(),
  sql: vi.fn(),
  neon: vi.fn(),
}));
vi.mock("resend", () => ({
  Resend: class {
    webhooks = { verify: mocks.verify };
  },
}));
vi.mock("@neondatabase/serverless", () => ({ neon: mocks.neon }));

import { POST } from "./route";

function request(headers: Record<string, string> = {}) {
  return new Request("https://mapiap.example.test/api/webhooks/resend", {
    method: "POST",
    body: JSON.stringify({ type: "email.delivered" }),
    headers,
  });
}

describe("Resend signed webhook", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubEnv("RESEND_WEBHOOK_SECRET", "whsec_example_for_unit_test");
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    vi.stubEnv(
      "MAPIAP_WEBHOOK_DATABASE_URL",
      "postgresql://test:pass@localhost/mapiap",
    );
    vi.stubEnv("MAPIAP_WEBHOOK_NEON_BRANCH_ID", "br-dev");
    mocks.neon.mockReturnValue(mocks.sql);
    mocks.verify.mockReturnValue({
      type: "email.delivered",
      created_at: "2026-12-06T09:00:00Z",
      data: { email_id: "email-1" },
    });
    mocks.sql.mockResolvedValue([{ inserted: true }]);
  });

  it("rejects unsigned events without touching the database", async () => {
    const response = await POST(request());
    expect(response.status).toBe(400);
    expect(mocks.sql).not.toHaveBeenCalled();
  });

  it("rejects invalid signatures without touching the database", async () => {
    mocks.verify.mockImplementation(() => {
      throw new Error("signature invalid");
    });
    const response = await POST(
      request({
        "svix-id": "event-1",
        "svix-timestamp": "1796547600",
        "svix-signature": "v1,invalid",
      }),
    );
    expect(response.status).toBe(400);
    expect(mocks.sql).not.toHaveBeenCalled();
  });

  it("persists verified events and acknowledges duplicate delivery", async () => {
    mocks.sql.mockResolvedValue([{ inserted: false }]);
    const response = await POST(
      request({
        "svix-id": "event-1",
        "svix-timestamp": "1796547600",
        "svix-signature": "v1,valid_mock",
      }),
    );
    expect(response.status).toBe(200);
    expect((await response.json()).duplicate).toBe(true);
    expect(mocks.sql).toHaveBeenCalledTimes(1);
  });

  it("acknowledges an unrelated signed event without requiring an email ID", async () => {
    mocks.verify.mockReturnValue({
      type: "contact.created",
      data: { id: "contact-1" },
    });
    const response = await POST(
      request({
        "svix-id": "event-2",
        "svix-timestamp": "1796547600",
        "svix-signature": "v1,valid_mock",
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ignored: true });
    expect(mocks.sql).not.toHaveBeenCalled();
  });

  it("never acknowledges a verified event if SQL fails", async () => {
    mocks.sql.mockRejectedValue(new Error("DB down"));
    const response = await POST(
      request({
        "svix-id": "event-1",
        "svix-timestamp": "1796547600",
        "svix-signature": "v1,valid_mock",
      }),
    );
    expect(response.status).toBe(503);
  });
});
