"use client";

import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { useCallback, useEffect } from "react";

import {
  hasAnalyticsConsent,
  subscribeAnalyticsConsent,
} from "@/features/analytics/client/consent";
import { sendAnalyticsEvent } from "@/features/analytics/client/send-analytics-event";

export interface AnalyticsRuntimeProps {
  enabled: boolean;
}

export function AnalyticsRuntime({ enabled }: AnalyticsRuntimeProps) {
  const pathname = usePathname();

  const reportWebVital = useCallback(
    (
      metric: Parameters<typeof useReportWebVitals>[0] extends (
        metric: infer Metric,
      ) => void
        ? Metric
        : never,
    ) => {
      if (!enabled || !hasAnalyticsConsent()) {
        return;
      }

      sendAnalyticsEvent({
        type: "web_vital",
        path: window.location.pathname,
        timestamp: new Date().toISOString(),
        metric: {
          id: metric.id,
          name: metric.name,
          value: metric.value,
          delta: metric.delta,
          rating: metric.rating,
        },
      });
    },
    [enabled],
  );

  useReportWebVitals(reportWebVital);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let previouslyAllowed = hasAnalyticsConsent();

    function trackPageView() {
      if (!hasAnalyticsConsent()) {
        return;
      }

      sendAnalyticsEvent({
        type: "page_view",
        path: pathname,
        timestamp: new Date().toISOString(),
      });
    }

    if (previouslyAllowed) {
      trackPageView();
    }

    // Same-tab, other-tab and focus changes all use the current valid receipt.
    // The change from declined/absent to accepted triggers a single page view.
    return subscribeAnalyticsConsent(() => {
      const allowedNow = hasAnalyticsConsent();
      if (allowedNow && !previouslyAllowed) {
        trackPageView();
      }
      previouslyAllowed = allowedNow;
    });
  }, [enabled, pathname]);

  return null;
}
