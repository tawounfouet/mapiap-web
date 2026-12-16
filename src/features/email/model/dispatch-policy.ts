export type DispatchDecision = "retry_pending" | "failed" | "unknown";

export function receiptTemplate(reference: string) {
  if (!/^[a-f0-9-]{36}$/i.test(reference)) {
    throw new Error("INVALID_RECEIPT_TEMPLATE");
  }
  const subject = "MAPIAP - Confirmation de réception de votre demande";
  const confirmation =
    "Nous avons bien reçu votre demande. Le cabinet en prendra connaissance.";
  return {
    subject,
    text: `Bonjour,\n\n${confirmation}\n\nRéférence : ${reference}\n\nMAPIAP Audit & Conseils`,
    html: `<p>Bonjour,</p><p>${confirmation}</p><p>Référence : ${reference}</p><p>MAPIAP Audit &amp; Conseils</p>`,
  };
}

export function classifyResendError(
  error: { name?: string; statusCode?: number | null } | null,
  attempt: number,
): { status: DispatchDecision; code: string; seconds: number } {
  if (!error)
    return { status: "unknown", code: "AMBIGUOUS_RESPONSE", seconds: 0 };
  const code = error.name || "RESEND_REJECTED";
  // Resend's SDK returns null after a transport or response parsing failure.
  // A 5xx can also arrive after the provider has received the message.
  if (error.statusCode == null || error.statusCode >= 500) {
    return { status: "unknown", code: code.slice(0, 80), seconds: 0 };
  }
  const retryable =
    error.statusCode === 429 ||
    code === "concurrent_idempotent_requests" ||
    code === "rate_limit_exceeded";
  if (!retryable || attempt >= 5) {
    return { status: "failed", code: code.slice(0, 80), seconds: 0 };
  }
  return {
    status: "retry_pending",
    code: code.slice(0, 80),
    seconds: Math.min(3600, 30 * Math.pow(2, Math.max(0, attempt - 1))),
  };
}

interface NotificationContact {
  fullName: string;
  email: string;
  organization: string | null;
  phone: string | null;
  message: string;
  privacyNoticeVersion: string;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function notificationTemplate(
  reference: string,
  createdAt: string,
  adminBaseUrl: string,
  contact?: NotificationContact,
) {
  const validId = /^[a-f0-9-]{36}$/i.test(reference);
  const base = new URL(adminBaseUrl);
  if (
    !validId ||
    base.protocol !== "https:" ||
    base.username ||
    base.password
  ) {
    throw new Error("INVALID_NOTIFICATION_TEMPLATE");
  }
  const link = new URL("/admin/messages/" + reference, base).toString();
  if (contact) {
    const details = [
      ["Référence", reference],
      ["Date", createdAt],
      ["Nom complet", contact.fullName],
      ["Adresse email", contact.email],
      ["Organisation", contact.organization || "Non renseignée"],
      ["Téléphone", contact.phone || "Non renseigné"],
      [
        "Confirmation de la notice de confidentialité",
        `Oui (version ${contact.privacyNoticeVersion})`,
      ],
    ];
    const text = [
      "Nouvelle demande de contact MAPIAP",
      ...details.map(([label, value]) => `${label} : ${value}`),
      `\nMessage :\n${contact.message}`,
      `\nOuvrir la demande dans l’administration : ${link}`,
    ].join("\n");
    const htmlDetails = details
      .map(
        ([label, value]) =>
          `<dt><strong>${label}</strong></dt><dd>${escapeHtml(value)}</dd>`,
      )
      .join("");
    const message = escapeHtml(contact.message).replace(/\r\n|\r|\n/g, "<br>");
    const html = `<div style="font-family:Arial,sans-serif;color:#01324b"><h1>Nouvelle demande de contact MAPIAP</h1><dl>${htmlDetails}</dl><h2>Message</h2><p>${message}</p><p><a href="${escapeHtml(link)}">Ouvrir la demande dans l’administration</a></p></div>`;
    return { subject: "MAPIAP - Nouvelle demande de contact", html, text };
  }

  // Older attempts retain their original body and Resend idempotency key.
  const text =
    "Nouvelle demande de contact MAPIAP.\nRéférence : " +
    reference +
    "\nDate : " +
    createdAt +
    "\nConsultez la demande dans l'administration : " +
    link;
  const html =
    '<div style="font-family:Arial,sans-serif;color:#01324b">' +
    "<h1>Nouvelle demande de contact MAPIAP</h1><p>Référence : " +
    reference +
    "</p><p>Date : " +
    createdAt +
    '</p><p><a href="' +
    link +
    '">Ouvrir l’administration</a></p></div>';
  return { subject: "MAPIAP - Nouvelle demande de contact", html, text };
}
