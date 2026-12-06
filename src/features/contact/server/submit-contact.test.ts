vi.mock("server-only", () => ({}));
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { initialContactFormState } from "@/features/contact/model/contact";

import { submitContactForm } from "./submit-contact";

function validFormData(overrides: Record<string, string> = {}) {
  const values = {
    fullName: "Jean Dupont",
    email: "jean@example.com",
    organization: "Entreprise Test",
    phone: "",
    message: "Je souhaite échanger au sujet d’un besoin professionnel précis.",
    privacyAccepted: "on",
    website: "",
    ...overrides,
  };

  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value) {
      formData.set(key, value);
    }
  }

  return formData;
}

describe("submitContactForm", () => {
  beforeEach(() => {
    vi.stubEnv("CONTACT_WEBHOOK_URL", "");
    vi.stubEnv("CONTACT_BACKEND_MODE", "legacy_webhook");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("rejects invalid data without attempting delivery", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const state = await submitContactForm(
      initialContactFormState,
      validFormData({ email: "invalid", message: "trop court" }),
    );

    expect(state.status).toBe("invalid");
    expect(state.fieldErrors?.email).toBeDefined();
    expect(state.fieldErrors?.message).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ignores honeypot submissions before validation and delivery", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("CONTACT_WEBHOOK_URL", "https://example.test/contact");

    const state = await submitContactForm(
      initialContactFormState,
      validFormData({ website: "https://spam.invalid", email: "invalid" }),
    );

    expect(state.status).toBe("success");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("never reports success without a configured transport", async () => {
    const state = await submitContactForm(
      initialContactFormState,
      validFormData(),
    );

    expect(state.status).toBe("unavailable");
    expect(state.message).toContain("Aucun message n’a été transmis");
  });

  it("refuses an unencrypted or invalid webhook URL", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("CONTACT_WEBHOOK_URL", "http://example.test/contact");

    const state = await submitContactForm(
      initialContactFormState,
      validFormData(),
    );

    expect(state.status).toBe("unavailable");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports acceptance only on a successful HTTPS webhook response", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("CONTACT_WEBHOOK_URL", "https://example.test/contact");

    const state = await submitContactForm(
      initialContactFormState,
      validFormData(),
    );

    expect(state.status).toBe("success");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://example.test/contact",
      expect.objectContaining({
        method: "POST",
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
      }),
    );
    const options = fetchMock.mock.calls[0]?.[1] as RequestInit;
    const payload = JSON.parse(String(options.body)) as {
      contact: { email: string; message: string };
    };
    expect(payload.contact.email).toBe("jean@example.com");
    expect(payload.contact.message).toContain("besoin professionnel");
  });

  it("returns an error when the webhook rejects the request", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("CONTACT_WEBHOOK_URL", "https://example.test/contact");

    const state = await submitContactForm(
      initialContactFormState,
      validFormData(),
    );

    expect(state.status).toBe("error");
  });

  it("returns an error when delivery times out or fails", async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error("network timeout"));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("CONTACT_WEBHOOK_URL", "https://example.test/contact");

    const state = await submitContactForm(
      initialContactFormState,
      validFormData(),
    );

    expect(state.status).toBe("error");
    expect(state.message).not.toContain("transmise au service");
  });

  it("requires the data-use checkbox", async () => {
    const state = await submitContactForm(
      initialContactFormState,
      validFormData({ privacyAccepted: "" }),
    );

    expect(state.status).toBe("invalid");
    expect(state.fieldErrors?.privacyAccepted).toBeDefined();
  });
});
