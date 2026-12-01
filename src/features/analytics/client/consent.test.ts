import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ANALYTICS_CONSENT_CHANGED_EVENT,
  ANALYTICS_CONSENT_STORAGE_KEY,
  CONSENT_POLICY_VERSION,
  CONSENT_SCHEMA_VERSION,
  LEGACY_ANALYTICS_CONSENT_STORAGE_KEY,
  getConsentExpiry,
  hasAnalyticsConsent,
  readAnalyticsConsent,
  readConsentReceipt,
  subscribeAnalyticsConsent,
  writeAnalyticsConsent,
} from "./consent";

const today = new Date("2026-11-30T12:00:00.000Z");

describe("analytics consent receipt (REM-15)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(today);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("does not grant consent on a first visit", () => {
    expect(readConsentReceipt()).toBeUndefined();
    expect(readAnalyticsConsent()).toBeUndefined();
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("stores an explicit six-month acceptance and broadcasts the change", () => {
    const listener = vi.fn();
    window.addEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, listener);

    expect(writeAnalyticsConsent("accepted")).toBe(true);
    const record = readConsentReceipt();

    expect(record).toEqual({
      version: CONSENT_SCHEMA_VERSION,
      policyVersion: CONSENT_POLICY_VERSION,
      recordedAt: today.valueOf(),
      expiresAt: getConsentExpiry(today.valueOf()),
      purposes: { audience: true },
      action: "accept_all",
    });
    expect(hasAnalyticsConsent()).toBe(true);
    expect(listener).toHaveBeenCalledOnce();
    window.removeEventListener(ANALYTICS_CONSENT_CHANGED_EVENT, listener);
  });

  it("stores explicit refusal just as long as acceptance", () => {
    expect(writeAnalyticsConsent("declined")).toBe(true);
    expect(readAnalyticsConsent()).toBe("declined");
    expect(readConsentReceipt()?.expiresAt).toBe(
      getConsentExpiry(today.valueOf()),
    );
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("stores a granular purpose decision without any other implicit purpose", () => {
    expect(writeAnalyticsConsent("accepted", "custom")).toBe(true);
    expect(readConsentReceipt()?.purposes).toEqual({ audience: true });
    expect(readConsentReceipt()?.action).toBe("custom");

    expect(writeAnalyticsConsent("declined", "custom")).toBe(true);
    expect(readConsentReceipt()?.purposes).toEqual({ audience: false });
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("expires at the six-calendar-month boundary", () => {
    writeAnalyticsConsent("accepted");
    vi.setSystemTime(new Date(getConsentExpiry(today.valueOf()) - 1));
    expect(hasAnalyticsConsent()).toBe(true);
    vi.setSystemTime(new Date(getConsentExpiry(today.valueOf())));
    expect(hasAnalyticsConsent()).toBe(false);
    expect(readAnalyticsConsent()).toBeUndefined();
  });

  it("clamps the day at the end of the destination month", () => {
    const may31 = Date.parse("2026-05-31T12:00:00.000Z");
    expect(new Date(getConsentExpiry(may31)).toISOString()).toBe(
      "2026-11-30T12:00:00.000Z",
    );
  });

  it("ignores legacy acceptance and removes it on any new explicit choice", () => {
    window.localStorage.setItem(
      LEGACY_ANALYTICS_CONSENT_STORAGE_KEY,
      "accepted",
    );
    expect(hasAnalyticsConsent()).toBe(false);
    expect(writeAnalyticsConsent("declined")).toBe(true);
    expect(
      window.localStorage.getItem(LEGACY_ANALYTICS_CONSENT_STORAGE_KEY),
    ).toBeNull();
  });

  it("fails closed for malformed records and unknown versions", () => {
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, "{bad json");
    expect(hasAnalyticsConsent()).toBe(false);

    window.localStorage.setItem(
      ANALYTICS_CONSENT_STORAGE_KEY,
      JSON.stringify({
        version: 3,
        policyVersion: CONSENT_POLICY_VERSION,
        recordedAt: today.valueOf(),
        expiresAt: getConsentExpiry(today.valueOf()),
        purposes: { audience: true },
        action: "accept_all",
      }),
    );
    expect(readAnalyticsConsent()).toBeUndefined();
  });

  it("invalidates future-dated receipts, preventing clock-based bypass", () => {
    writeAnalyticsConsent("accepted");
    vi.setSystemTime(new Date(today.valueOf() - 10_000));
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("does not activate analytics if localStorage cannot persist a choice", () => {
    const storage = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("storage blocked");
      });
    expect(writeAnalyticsConsent("accepted")).toBe(false);
    expect(hasAnalyticsConsent()).toBe(false);
    storage.mockRestore();
  });

  it("notifies listeners when another tab updates the consent key", () => {
    const callback = vi.fn();
    const unsubscribe = subscribeAnalyticsConsent(callback);
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: ANALYTICS_CONSENT_STORAGE_KEY,
      }),
    );
    expect(callback).toHaveBeenCalledOnce();
    unsubscribe();
  });

  it("fails closed when withdrawal cannot overwrite a previously accepted receipt", () => {
    writeAnalyticsConsent("accepted");
    expect(hasAnalyticsConsent()).toBe(true);

    const blocked = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("storage blocked");
      });
    expect(writeAnalyticsConsent("declined")).toBe(false);
    expect(hasAnalyticsConsent()).toBe(false);
    blocked.mockRestore();

    // A subsequently valid decision can restore a clean state.
    expect(writeAnalyticsConsent("declined")).toBe(true);
    expect(hasAnalyticsConsent()).toBe(false);
  });

  it("revocation prevents subsequent optional events", () => {
    writeAnalyticsConsent("accepted");
    expect(hasAnalyticsConsent()).toBe(true);
    writeAnalyticsConsent("declined");
    expect(hasAnalyticsConsent()).toBe(false);
  });
});
