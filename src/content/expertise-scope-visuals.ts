import { expertises } from "@/content/expertises";

/**
 * Photographies éditoriales d'illustration (personnes sans lien attesté avec MAPIAP).
 * Fichiers locaux optimisés dans public/media/expertises/.
 * Provenance et licence détaillées dans docs/audit/REM_12_EXPERTISE_SCOPE_IMAGES.md.
 */
export interface ExpertiseScopeVisual {
  image: string;
  alt: string;
  caption: string;
  tags: readonly string[];
  sourceUrl: string;
  photographer: string;
  licenseUrl: string;
}

export const expertiseScopeVisuals = {
  "comptabilite-accompagnement-tpe-pme": {
    image: "/media/expertises/comptabilite-accompagnement.webp",
    alt: "Professionnels réunis autour de documents et de tableaux financiers.",
    caption: "Comptabilité et pilotage",
    tags: ["Comptes annuels", "Révision", "Indicateurs de gestion"],
    sourceUrl:
      "https://www.pexels.com/photo/business-partners-having-a-meeting-at-the-office-7433874/",
    photographer: "Vlada Karpovich",
    licenseUrl: "https://www.pexels.com/license/",
  },
  "consolidation-comptes-groupe": {
    image: "/media/expertises/consolidation-groupe.webp",
    alt: "Collègues examinant ensemble des rapports chiffrés et des graphiques.",
    caption: "Consolidation et reporting",
    tags: ["Consolidation", "Normes ANC / IFRS", "Reporting groupe"],
    sourceUrl:
      "https://www.pexels.com/photo/two-people-holding-documents-7109240/",
    photographer: "Tiger Lily",
    licenseUrl: "https://www.pexels.com/license/",
  },
  "fiscalite-juridique-social": {
    image: "/media/expertises/fiscalite-juridique-social.webp",
    alt: "Échange entre deux professionnels consultant des documents de gestion.",
    caption: "Accompagnement au quotidien",
    tags: ["Fiscalité", "Vie juridique", "Gestion sociale"],
    sourceUrl:
      "https://www.pexels.com/photo/a-man-and-a-woman-discussing-a-document-5816300/",
    photographer: "AI25.Studio",
    licenseUrl: "https://www.pexels.com/license/",
  },
  "audit-evaluation-conseil-financier": {
    image: "/media/expertises/audit-evaluation.webp",
    alt: "Professionnels examinant des documents pendant une réunion de travail.",
    caption: "Analyse et prise de décision",
    tags: ["Audit contractuel", "Évaluation", "Due diligence"],
    sourceUrl:
      "https://www.pexels.com/photo/a-close-up-shot-of-people-reviewing-documents-8730981/",
    photographer: "Mikhail Nilov",
    licenseUrl: "https://www.pexels.com/license/",
  },
} as const satisfies Record<
  (typeof expertises)[number]["slug"],
  ExpertiseScopeVisual
>;

export function getExpertiseScopeVisual(
  slug: string,
): ExpertiseScopeVisual | undefined {
  return expertiseScopeVisuals[slug as keyof typeof expertiseScopeVisuals];
}
