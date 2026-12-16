"use server";

import {
  contactFormSchema,
  type ContactFieldErrors,
  type ContactFormInput,
  type ContactFormState,
} from "@/features/contact/model/contact";
import { persistContact } from "@/features/contact/server/neon-contact";

function readString(formData: FormData, key: string) {
  const value = formData.get(key);

  return typeof value === "string" ? value : "";
}

function toCandidate(formData: FormData) {
  return {
    fullName: readString(formData, "fullName"),
    email: readString(formData, "email"),
    organization: readString(formData, "organization"),
    phone: readString(formData, "phone"),
    message: readString(formData, "message"),
    privacyAccepted: formData.get("privacyAccepted") === "on",
    website: readString(formData, "website"),
    submissionId: readString(formData, "submissionId") || undefined,
  };
}

function getWebhookEndpoint() {
  const configured = process.env.CONTACT_WEBHOOK_URL?.trim();

  if (!configured) {
    return null;
  }

  try {
    const url = new URL(configured);
    const localDevelopment =
      process.env.NODE_ENV === "development" &&
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1"].includes(url.hostname);

    // Refuse unencrypted or credential-bearing URLs for personal data.
    if (
      (url.protocol !== "https:" && !localDevelopment) ||
      url.username ||
      url.password ||
      url.hash
    ) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

async function deliverContactRequest(input: ContactFormInput) {
  const endpoint = getWebhookEndpoint();

  if (!endpoint) {
    return { status: "unavailable" as const };
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source: "mapiap-web",
        submittedAt: new Date().toISOString(),
        contact: {
          fullName: input.fullName,
          email: input.email,
          organization: input.organization || undefined,
          phone: input.phone || undefined,
          message: input.message,
        },
      }),
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(8000),
    });

    return { status: response.ok ? ("success" as const) : ("error" as const) };
  } catch {
    // No personal content or secret endpoint is written to application logs.
    return { status: "error" as const };
  }
}

export async function submitContactForm(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const candidate = toCandidate(formData);

  // The honeypot must be checked before Zod's max(0) constraint. An
  // automated submission is silently ignored without contacting the webhook.
  if (candidate.website.trim().length > 0) {
    return {
      status: "success",
      message: "Votre demande a été prise en compte.",
    };
  }

  const result = contactFormSchema.safeParse(candidate);

  if (!result.success) {
    return {
      status: "invalid",
      message: "Vérifiez les champs signalés puis réessayez.",
      fieldErrors: result.error.flatten().fieldErrors as ContactFieldErrors,
    };
  }

  if (process.env.CONTACT_BACKEND_MODE === "neon_outbox") {
    if (!result.data.submissionId) {
      return { status: "error", message: "Actualisez la page puis réessayez." };
    }
    const outcome = await persistContact(result.data);
    if (outcome === "saved" || outcome === "duplicate") {
      // Best-effort near-real-time dispatch, but never block Contact on email.
      // Scheduled recovery independently handles known provider rejections.
      if (
        outcome === "saved" &&
        process.env.CONTACT_NOTIFICATIONS_ENABLED === "true"
      ) {
        try {
          const { after } = await import("next/server");
          after(async () => {
            try {
              const { dispatchContactNotifications } =
                await import("@/features/email/server/dispatcher");
              await dispatchContactNotifications(result.data.submissionId);
            } catch {
              // The durable outbox remains the source of truth.
            }
          });
        } catch {
          // No timer in memory; the scheduled worker remains the fallback.
        }
      }
      return {
        status: "success",
        message: "Votre demande a bien été enregistrée par le cabinet.",
      };
    }
    if (outcome === "rate_limited") {
      return {
        status: "error",
        message: "Trop de demandes rapprochées. Réessayez plus tard.",
      };
    }
    if (outcome === "unavailable") {
      return {
        status: "unavailable",
        message:
          "Service de réception indisponible. Aucun message n’a été enregistré.",
      };
    }
    return {
      status: "error",
      message:
        "Votre demande n’a pas pu être enregistrée. Réessayez ultérieurement.",
    };
  }

  // Existing HTTPS webhook remains the fallback only when Neon is not enabled.
  const delivery = await deliverContactRequest(result.data);

  if (delivery.status === "unavailable") {
    return {
      status: "unavailable",
      message:
        "L’envoi n’est pas encore configuré. Aucun message n’a été transmis.",
    };
  }

  if (delivery.status === "error") {
    return {
      status: "error",
      message:
        "L’envoi n’a pas abouti. Aucun succès n’est enregistré ; réessayez ultérieurement.",
    };
  }

  return {
    status: "success",
    message:
      "Votre demande a été transmise au service de réception du cabinet.",
  };
}
