import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ persistContact: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/features/contact/server/neon-contact", () => ({
  persistContact: mocks.persistContact,
}));

import { initialContactFormState } from "@/features/contact/model/contact";
import { submitContactForm } from "@/features/contact/server/submit-contact";

function form(overrides: Record<string, string> = {}) {
  const values = {
    fullName: "Marie Exemple",
    email: "marie@example.test",
    organization: "",
    phone: "",
    message: "Nous souhaitons organiser une réunion sur notre projet.",
    privacyAccepted: "on",
    website: "",
    submissionId: "a7e4f29b-9299-467e-9ccd-a5a2c448ea86",
    ...overrides,
  };
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value) data.set(key, value);
  }
  return data;
}

describe("B03 submitContactForm with Neon Outbox enabled", () => {
  beforeEach(() => {
    vi.stubEnv("CONTACT_BACKEND_MODE", "neon_outbox");
    vi.stubEnv("CONTACT_NOTIFICATIONS_ENABLED", "false");
    vi.resetAllMocks();
  });

  afterEach(() => vi.unstubAllEnvs());

  it("acknowledges a committed request and a repeated submission ID", async () => {
    mocks.persistContact
      .mockResolvedValueOnce("saved")
      .mockResolvedValueOnce("duplicate");
    expect(
      (await submitContactForm(initialContactFormState, form())).status,
    ).toBe("success");
    expect(
      (await submitContactForm(initialContactFormState, form())).status,
    ).toBe("success");
    expect(mocks.persistContact).toHaveBeenCalledTimes(2);
  });

  it("does not write for invalid input or a filled honeypot", async () => {
    expect(
      (
        await submitContactForm(
          initialContactFormState,
          form({ email: "not-an-email" }),
        )
      ).status,
    ).toBe("invalid");
    expect(
      (
        await submitContactForm(
          initialContactFormState,
          form({ website: "spam" }),
        )
      ).status,
    ).toBe("success");
    expect(mocks.persistContact).not.toHaveBeenCalled();
  });

  it("rejects a missing stable submission ID", async () => {
    expect(
      (
        await submitContactForm(
          initialContactFormState,
          form({ submissionId: "" }),
        )
      ).status,
    ).toBe("error");
    expect(mocks.persistContact).not.toHaveBeenCalled();
  });

  it("never claims success for database errors", async () => {
    mocks.persistContact.mockResolvedValue("error");
    expect(
      (await submitContactForm(initialContactFormState, form())).status,
    ).toBe("error");
  });

  it("surfaces quota refusal without accepting the contact", async () => {
    mocks.persistContact.mockResolvedValue("rate_limited");
    expect(
      (await submitContactForm(initialContactFormState, form())).status,
    ).toBe("error");
  });
});
