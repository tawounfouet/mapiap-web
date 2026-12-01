export type AnalyticsConsent = "accepted" | "declined";
export type ConsentAction = "accept_all" | "reject_all" | "custom";

export const ANALYTICS_CONSENT_STORAGE_KEY = "mapiap.analytics-consent.v2";
export const LEGACY_ANALYTICS_CONSENT_STORAGE_KEY =
  "mapiap.analytics-consent.v1";
export const ANALYTICS_CONSENT_CHANGED_EVENT =
  "mapiap:analytics-consent-changed";
export const ANALYTICS_CONSENT_OPEN_EVENT = "mapiap:analytics-consent-open";

// Changing the purposes or the information shown to visitors requires a new
// policy version. Unknown or legacy records are never treated as consent.
export const CONSENT_POLICY_VERSION = "mapiap-analytics-r1-2026-11";
export const CONSENT_SCHEMA_VERSION = 2;

// A storage failure must never re-enable a previously saved acceptance
// in the current page session, even when withdrawal cannot be persisted.
let denyForCurrentSession = false;

export interface ConsentReceipt {
  version: typeof CONSENT_SCHEMA_VERSION;
  policyVersion: typeof CONSENT_POLICY_VERSION;
  recordedAt: number;
  expiresAt: number;
  purposes: {
    audience: boolean;
  };
  action: ConsentAction;
}

/** Six calendar months, clamped to the last day of the destination month. */
export function getConsentExpiry(recordedAt: number): number {
  const date = new Date(recordedAt);
  const targetYear =
    date.getUTCFullYear() + Math.floor((date.getUTCMonth() + 6) / 12);
  const targetMonth = (date.getUTCMonth() + 6) % 12;
  const lastDay = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0),
  ).getUTCDate();
  return Date.UTC(
    targetYear,
    targetMonth,
    Math.min(date.getUTCDate(), lastDay),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds(),
  );
}

function isConsentReceipt(value: unknown): value is ConsentReceipt {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Partial<ConsentReceipt>;
  return (
    record.version === CONSENT_SCHEMA_VERSION &&
    record.policyVersion === CONSENT_POLICY_VERSION &&
    typeof record.recordedAt === "number" &&
    typeof record.expiresAt === "number" &&
    Number.isSafeInteger(record.recordedAt) &&
    Number.isSafeInteger(record.expiresAt) &&
    record.recordedAt >= 0 &&
    record.expiresAt === getConsentExpiry(record.recordedAt) &&
    record.purposes !== null &&
    typeof record.purposes === "object" &&
    typeof record.purposes?.audience === "boolean" &&
    (record.action === "accept_all" ||
      record.action === "reject_all" ||
      record.action === "custom")
  );
}

export function readConsentReceipt(
  now = Date.now(),
): ConsentReceipt | undefined {
  if (denyForCurrentSession || typeof window === "undefined") {
    return undefined;
  }

  try {
    const raw = window.localStorage.getItem(ANALYTICS_CONSENT_STORAGE_KEY);
    if (!raw) {
      return undefined;
    }

    const record: unknown = JSON.parse(raw);
    if (!isConsentReceipt(record)) {
      return undefined;
    }

    // Reject invalid clocks, expired selections and future-dated receipts.
    if (record.recordedAt > now || record.expiresAt <= now) {
      return undefined;
    }

    return record;
  } catch {
    // Storage may be disabled or a record may be malformed: fail closed.
    return undefined;
  }
}

export function readAnalyticsConsent(): AnalyticsConsent | undefined {
  const receipt = readConsentReceipt();
  if (!receipt) {
    return undefined;
  }
  return receipt.purposes.audience ? "accepted" : "declined";
}

export function hasAnalyticsConsent(): boolean {
  return readAnalyticsConsent() === "accepted";
}

export function notifyAnalyticsConsentChanged(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ANALYTICS_CONSENT_CHANGED_EVENT));
  }
}

export function subscribeAnalyticsConsent(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  function handleStorage(event: StorageEvent) {
    if (
      event.key === ANALYTICS_CONSENT_STORAGE_KEY ||
      event.key === LEGACY_ANALYTICS_CONSENT_STORAGE_KEY ||
      event.key === null
    ) {
      callback();
    }
  }

  function handleVisibility() {
    if (document.visibilityState === "visible") {
      callback();
    }
  }

  window.addEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  document.addEventListener("visibilitychange", handleVisibility);

  return () => {
    window.removeEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
    document.removeEventListener("visibilitychange", handleVisibility);
  };
}

/**
 * Persists the visitor's choice locally. Returns false if the preference
 * cannot be stored, in which case optional analytics remain disabled.
 * This is not a centrally verifiable record of legal consent.
 */
export function writeAnalyticsConsent(
  value: AnalyticsConsent,
  action: ConsentAction = value === "accepted" ? "accept_all" : "reject_all",
): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const recordedAt = Date.now();
  const receipt: ConsentReceipt = {
    version: CONSENT_SCHEMA_VERSION,
    policyVersion: CONSENT_POLICY_VERSION,
    recordedAt,
    expiresAt: getConsentExpiry(recordedAt),
    purposes: { audience: value === "accepted" },
    action,
  };

  try {
    window.localStorage.setItem(
      ANALYTICS_CONSENT_STORAGE_KEY,
      JSON.stringify(receipt),
    );
    // Old v1 strings never authorize tracking, even if they were accepted.
    window.localStorage.removeItem(LEGACY_ANALYTICS_CONSENT_STORAGE_KEY);
  } catch {
    denyForCurrentSession = true;
    try {
      // If deletion is still possible, remove the stale acceptance.
      window.localStorage.removeItem(ANALYTICS_CONSENT_STORAGE_KEY);
    } catch {
      // Storage may be completely unavailable.
    }
    notifyAnalyticsConsentChanged();
    return false;
  }

  denyForCurrentSession = false;
  notifyAnalyticsConsentChanged();
  return true;
}

export function openAnalyticsConsentPreferences(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(ANALYTICS_CONSENT_OPEN_EVENT));
  }
}
