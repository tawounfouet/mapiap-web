import { expertises } from "@/content/expertises";
import type { HomeIconKey } from "@/types/content";

/**
 * Shared visual mapping for the homepage and the expertise pages.
 * These are existing project assets, not client-approved brand masters.
 */
export const expertiseVisuals = {
  "comptabilite-accompagnement-tpe-pme": {
    image: "/media/home/expertise-strategy.jpg",
    icon: "bar-chart",
  },
  "consolidation-comptes-groupe": {
    image: "/media/home/expertise-transformation.jpg",
    icon: "target",
  },
  "fiscalite-juridique-social": {
    image: "/media/home/cabinet.jpg",
    icon: "shield-check",
  },
  "audit-evaluation-conseil-financier": {
    image: "/media/home/expertise-audit.jpg",
    icon: "lightbulb",
  },
} satisfies Record<
  (typeof expertises)[number]["slug"],
  { image: string; icon: HomeIconKey }
>;

export function getExpertiseVisual(slug: string) {
  return (
    expertiseVisuals[slug as keyof typeof expertiseVisuals] ?? {
      image: "/media/home/hero.jpg",
      icon: "bar-chart" as HomeIconKey,
    }
  );
}
