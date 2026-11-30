import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  ANALYTICS_CONSENT_STORAGE_KEY,
  writeAnalyticsConsent,
} from "./consent";
import { sendAnalyticsEvent } from "./send-analytics-event";

const example = {
  type: "page_view" as const,
  path: "/cabinet",
  timestamp: "2026-11-30T12:00:00.000Z",
};

describe("analytics transport consent gate", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("never sends analytics before a decision", () => {
    sendAnalyticsEvent(example);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("does not send requests after refusal or withdrawal", () => {
    writeAnalyticsConsent("declined");
    sendAnalyticsEvent(example);
    expect(fetch).not.toHaveBeenCalled();

    writeAnalyticsConsent("accepted");
    sendAnalyticsEvent(example);
    expect(fetch).toHaveBeenCalledTimes(1);

    writeAnalyticsConsent("declined");
    sendAnalyticsEvent(example);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("rejects an invalidated preference at the final send boundary", () => {
    writeAnalyticsConsent("accepted");
    window.localStorage.setItem(ANALYTICS_CONSENT_STORAGE_KEY, "invalid");
    sendAnalyticsEvent(example);
    expect(fetch).not.toHaveBeenCalled();
  });
});
