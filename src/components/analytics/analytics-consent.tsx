"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import NextLink from "next/link";

import { Button } from "@/components/ui/button";
import {
  ANALYTICS_CONSENT_OPEN_EVENT,
  notifyAnalyticsConsentChanged,
  readAnalyticsConsent,
  readConsentReceipt,
  subscribeAnalyticsConsent,
  writeAnalyticsConsent,
  type AnalyticsConsent,
  type ConsentAction,
} from "@/features/analytics/client/consent";

export interface AnalyticsConsentBannerProps {
  enabled: boolean;
}

export function AnalyticsConsentBanner({
  enabled,
}: AnalyticsConsentBannerProps) {
  const consent = useSyncExternalStore(
    subscribeAnalyticsConsent,
    readAnalyticsConsent,
    () => undefined,
  );
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [panel, setPanel] = useState<"summary" | "details">("summary");
  const [audience, setAudience] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const settingsHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    function handleOpenPreferences() {
      setAudience(readAnalyticsConsent() === "accepted");
      setStorageError(false);
      setPanel("details");
      setPreferencesOpen(true);
    }

    window.addEventListener(
      ANALYTICS_CONSENT_OPEN_EVENT,
      handleOpenPreferences,
    );

    // Check expiration while the tab remains open. The consent gate itself
    // also checks the timestamp before sending any analytics event.
    const expiryCheck = window.setInterval(
      notifyAnalyticsConsentChanged,
      60_000,
    );

    return () => {
      window.removeEventListener(
        ANALYTICS_CONSENT_OPEN_EVENT,
        handleOpenPreferences,
      );
      window.clearInterval(expiryCheck);
    };
  }, [enabled]);

  useEffect(() => {
    if (preferencesOpen && panel === "details") {
      settingsHeadingRef.current?.focus();
    }
  }, [preferencesOpen, panel]);

  const open = enabled && (consent === undefined || preferencesOpen);

  function saveConsent(value: AnalyticsConsent, action: ConsentAction) {
    if (!writeAnalyticsConsent(value, action)) {
      setStorageError(true);
      return;
    }

    setStorageError(false);
    setPreferencesOpen(false);
    setPanel("summary");
  }

  if (!open) {
    return null;
  }

  return (
    <aside
      aria-label="Choix relatifs aux cookies"
      className="border-border bg-background fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto border-t shadow-[0_-8px_35px_-12px_rgba(1,50,75,0.22)]"
      data-testid="cookie-consent-banner"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            {panel === "details" ? (
              <>
                <h2
                  className="text-brand-navy text-lg font-bold"
                  ref={settingsHeadingRef}
                  tabIndex={-1}
                >
                  Personnaliser mes choix
                </h2>
                <p className="text-brand-gray mt-2 text-sm leading-6">
                  Les fonctions nécessaires au site restent actives. Vous pouvez
                  choisir séparément la mesure d’audience facultative. Vos
                  préférences sont conservées pendant six mois et peuvent être
                  modifiées à tout moment.
                </p>
                <div className="border-border bg-surface-muted mt-4 space-y-3 rounded-xl border p-4">
                  <div className="flex items-start justify-between gap-5">
                    <div>
                      <p className="text-brand-navy text-sm font-semibold">
                        Fonctionnement essentiel
                      </p>
                      <p className="text-brand-gray mt-1 text-xs leading-5">
                        Technologies nécessaires à la navigation et à la
                        mémorisation de votre choix.
                      </p>
                    </div>
                    <span className="text-brand-teal-dark shrink-0 text-xs font-semibold">
                      Toujours actif
                    </span>
                  </div>
                  <div className="border-border flex items-center justify-between gap-4 border-t pt-3">
                    <label className="min-w-0" htmlFor="cookie-audience">
                      <span className="text-brand-navy block text-sm font-semibold">
                        Mesure d’audience
                      </span>
                      <span className="text-brand-gray mt-1 block text-xs leading-5">
                        Pages consultées et performances techniques (Web
                        Vitals), sans champs du formulaire.
                      </span>
                    </label>
                    <input
                      checked={audience}
                      className="accent-brand-teal-dark size-5 shrink-0 cursor-pointer"
                      id="cookie-audience"
                      onChange={(event) => setAudience(event.target.checked)}
                      type="checkbox"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-brand-navy text-lg font-bold">
                  Respect de votre vie privée
                </h2>
                <p className="text-brand-gray mt-2 text-sm leading-6">
                  Le site utilise des technologies nécessaires à son
                  fonctionnement. Avec votre accord, MAPIAP peut aussi mesurer
                  les pages consultées et les performances du site pour
                  l’améliorer. Vous pouvez accepter, refuser ou personnaliser ce
                  choix, sans conséquence sur l’accès au site.
                </p>
                <p className="text-brand-gray mt-2 text-xs leading-5">
                  Vos choix sont conservés pendant six mois. Vous pouvez les
                  modifier à tout moment via « Gérer les cookies » en pied de
                  page.
                </p>
              </>
            )}
            <NextLink
              className="text-brand-teal-dark mt-3 inline-block text-sm font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
              href="/politique-de-confidentialite"
            >
              Politique de confidentialité
            </NextLink>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:min-w-64">
            <div className="grid grid-cols-2 gap-2">
              <Button
                className="border-brand-teal-dark text-brand-teal-dark w-full"
                onClick={() => saveConsent("declined", "reject_all")}
                variant="secondary"
              >
                Tout refuser
              </Button>
              <Button
                className="border-brand-teal-dark text-brand-teal-dark w-full"
                onClick={() => saveConsent("accepted", "accept_all")}
                variant="secondary"
              >
                Tout accepter
              </Button>
            </div>
            {panel === "details" ? (
              <Button
                className="w-full"
                onClick={() =>
                  saveConsent(audience ? "accepted" : "declined", "custom")
                }
              >
                Enregistrer mes choix
              </Button>
            ) : (
              <Button
                className="text-brand-teal-dark w-full"
                onClick={() => {
                  setAudience(readConsentReceipt()?.purposes.audience ?? false);
                  setPanel("details");
                }}
                variant="tertiary"
              >
                Personnaliser mes choix
              </Button>
            )}
            {storageError ? (
              <p className="text-sm text-red-700" role="alert">
                Impossible de mémoriser votre choix sur cet appareil. Le
                suivi est bloqué dans cet onglet ; réessayez pour enregistrer
                durablement votre préférence.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </aside>
  );
}
