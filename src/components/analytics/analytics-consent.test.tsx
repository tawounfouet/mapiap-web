import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  openAnalyticsConsentPreferences,
  readAnalyticsConsent,
  readConsentReceipt,
  writeAnalyticsConsent,
} from "@/features/analytics/client/consent";

import { AnalyticsConsentBanner } from "./analytics-consent";

describe("analytics consent banner", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("does not display a popup when optional analytics are disabled", () => {
    render(<AnalyticsConsentBanner enabled={false} />);
    expect(
      screen.queryByRole("complementary", {
        name: "Choix relatifs aux cookies",
      }),
    ).not.toBeInTheDocument();
  });

  it("shows equivalent accept and refuse actions, privacy policy and customization", () => {
    render(<AnalyticsConsentBanner enabled />);

    expect(
      screen.getByRole("heading", { name: "Respect de votre vie privée" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tout accepter" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Tout refuser" })).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Personnaliser mes choix" }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Politique de confidentialité" }),
    ).toHaveAttribute("href", "/politique-de-confidentialite");
  });

  it("saves refusal and dismisses the banner", () => {
    render(<AnalyticsConsentBanner enabled />);
    fireEvent.click(screen.getByRole("button", { name: "Tout refuser" }));

    expect(readAnalyticsConsent()).toBe("declined");
    expect(
      screen.queryByTestId("cookie-consent-banner"),
    ).not.toBeInTheDocument();
  });

  it("can save a granular refusal and reopen settings from the footer event", () => {
    render(<AnalyticsConsentBanner enabled />);
    fireEvent.click(
      screen.getByRole("button", { name: "Personnaliser mes choix" }),
    );

    const audience = screen.getByRole("checkbox", {
      name: /Mesure d’audience/,
    });
    expect(audience).not.toBeChecked();
    fireEvent.click(audience);
    fireEvent.click(
      screen.getByRole("button", { name: "Enregistrer mes choix" }),
    );

    expect(readConsentReceipt()?.action).toBe("custom");
    expect(readAnalyticsConsent()).toBe("accepted");

    act(() => openAnalyticsConsentPreferences());
    expect(
      screen.getByRole("heading", { name: "Personnaliser mes choix" }),
    ).toBeVisible();
    expect(
      screen.getByRole("checkbox", { name: /Mesure d’audience/ }),
    ).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Tout refuser" }));
    expect(readAnalyticsConsent()).toBe("declined");
  });

  it("keeps analytics disabled when storage cannot be accessed", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("storage disabled");
    });
    render(<AnalyticsConsentBanner enabled />);
    fireEvent.click(screen.getByRole("button", { name: "Tout accepter" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Impossible d’enregistrer votre choix",
    );
    expect(readAnalyticsConsent()).toBeUndefined();
  });

  it("does not reopen the banner when there is a valid stored decision", () => {
    writeAnalyticsConsent("declined");
    render(<AnalyticsConsentBanner enabled />);
    expect(
      screen.queryByTestId("cookie-consent-banner"),
    ).not.toBeInTheDocument();
  });
});
