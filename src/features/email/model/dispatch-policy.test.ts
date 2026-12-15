import { describe, expect, it } from "vitest";
import { classifyResendError, notificationTemplate } from "./dispatch-policy";

describe("B03 Resend policy", () => {
  it("retries explicit provider rejections but bounds attempts", () => {
    expect(
      classifyResendError({ name: "rate_limit_exceeded", statusCode: 429 }, 1),
    ).toEqual({
      status: "retry_pending",
      code: "rate_limit_exceeded",
      seconds: 30,
    });
    expect(
      classifyResendError({ name: "rate_limit_exceeded", statusCode: 429 }, 5)
        .status,
    ).toBe("failed");
    expect(
      classifyResendError({ name: "invalid_from", statusCode: 422 }, 1).status,
    ).toBe("failed");
  });

  it("does not blindly retry when provider acceptance is ambiguous", () => {
    expect(classifyResendError(null, 1).status).toBe("unknown");
    expect(
      classifyResendError({ name: "application_error", statusCode: null }, 1)
        .status,
    ).toBe("unknown");
    expect(
      classifyResendError({ name: "internal_server_error", statusCode: 503 }, 1)
        .status,
    ).toBe("unknown");
  });

  it("never inserts visitor message text into notification email", () => {
    const email = notificationTemplate(
      "a7e4f29b-9299-467e-9ccd-a5a2c448ea86",
      "2026-12-06T09:00:00Z",
      "https://mapiap-conseils.com",
    );
    expect(email.html).toContain("#01324b");
    expect(email.html).toContain("/admin/messages/");
    expect(email.text).toContain("Référence");
    expect(email.html).not.toContain("marie@example.test");
  });
});
