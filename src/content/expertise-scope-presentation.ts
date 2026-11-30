import { expertises } from "@/content/expertises";

/**
 * Présentation éditoriale des paragraphes métier existants.
 *
 * Les titres sont des aides à la lecture : le texte validable du client reste
 * exclusivement dans `src/content/expertises.ts`. Fiscalité est le modèle
 * visuel de référence ; son dernier paragraphe reste une conclusion libre.
 */
export const expertiseScopePresentation = {
  "comptabilite-accompagnement-tpe-pme": {
    cardHeadings: [
      "Une comptabilité fiable",
      "Des indicateurs pour piloter",
      "Un interlocuteur dédié",
    ],
    imageAspect: "square",
  },
  "consolidation-comptes-groupe": {
    cardHeadings: [
      "Périmètre et retraitements",
      "Reporting et organisation",
      "Une méthode reproductible",
    ],
    imageAspect: "square",
  },
  "fiscalite-juridique-social": {
    cardHeadings: ["Fiscalité", "Juridique", "Social"],
    imageAspect: "portrait",
  },
  "audit-evaluation-conseil-financier": {
    cardHeadings: [
      "Analyse et sécurisation",
      "Prévisions et financement",
    ],
    imageAspect: "landscape",
  },
} as const satisfies Record<
  (typeof expertises)[number]["slug"],
  {
    cardHeadings: readonly string[];
    imageAspect: "portrait" | "square" | "landscape";
  }
>;

export function getExpertiseScopePresentation(slug: string) {
  return expertiseScopePresentation[
    slug as keyof typeof expertiseScopePresentation
  ];
}
