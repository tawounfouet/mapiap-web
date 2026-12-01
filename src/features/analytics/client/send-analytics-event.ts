import { hasAnalyticsConsent } from "@/features/analytics/client/consent";
import type { AnalyticsEvent } from "@/features/analytics/model/analytics-event";

export function sendAnalyticsEvent(event: AnalyticsEvent) {
  // Defence in depth: no optional requests from direct callers after a refusal
  // or withdrawal, even if a component forgot to check consent.
  if (!hasAnalyticsConsent() || typeof navigator === "undefined") {
    return;
  }

  const body = JSON.stringify(event);

  if (typeof navigator.sendBeacon === "function") {
    const payload = new Blob([body], {
      type: "application/json",
    });

    if (navigator.sendBeacon("/api/analytics", payload)) {
      return;
    }
  }

  void fetch("/api/analytics", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body,
    keepalive: true,
  }).catch(() => {
    // Consent does not guarantee network availability.
  });
}
