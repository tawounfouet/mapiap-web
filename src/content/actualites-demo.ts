import type { ArticleContent } from "@/types/content";

/**
 * Original demonstration copy based on public reference pages.
 * The sources are linked, not reproduced. These fixtures are NOT MAPIAP posts.
 * Keep them outside `articles` and never treat them as client-approved content.
 */
export const demoArticles = [
  {
    slug: "demo-facturation-electronique-2026",
    title: "Facturation électronique : les étapes à anticiper",
    excerpt:
      "Un exemple d’article pour présenter les échéances et les questions pratiques liées à la réforme française.",
    category: "Fiscalité & digitalisation",
    readingMinutes: 3,
    image:
      "https://images.unsplash.com/photo-1707157284454-553ef0a4ed0d?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Documents et graphiques financiers disposés sur un bureau",
    imageCredit: "Photo : Jakub Żerdzicki / Unsplash",
    imageSourceUrl:
      "https://unsplash.com/photos/office-desk-with-smartphone-and-financial-charts-heiYgqp0Tsk",
    sourceLabel: "Direction générale des Finances publiques",
    sourceUrl: "https://www.impots.gouv.fr/actualite/facturation-electronique",
    isDemo: true,
    body: [
      "Depuis le 1er septembre 2026, les grandes entreprises et les entreprises de taille intermédiaire doivent émettre des factures électroniques via une plateforme agréée. Les entreprises assujetties, quelle que soit leur taille, doivent pouvoir en recevoir.",
      "Pour les PME et les microentreprises, le calendrier d’émission est fixé au 1er septembre 2027. Les obligations exactes dépendent notamment de la catégorie de l’entreprise et des opérations réalisées.",
      "Dans une démarche de préparation, il est utile de recenser les outils de facturation, de vérifier les flux avec les clients et fournisseurs, puis d’identifier la plateforme de réception et d’émission adaptée.",
      "Ce texte est un exemple de rédaction éditoriale pour la maquette. Il ne constitue pas un conseil fiscal personnalisé et doit être revu avant toute publication réelle.",
    ],
  },
  {
    slug: "demo-ifrs18-etats-financiers",
    title: "IFRS 18 : vers une présentation renouvelée des résultats",
    excerpt:
      "Aperçu de la nouvelle norme et des enjeux de lisibilité pour les équipes financières et les groupes.",
    category: "Consolidation & IFRS",
    readingMinutes: 3,
    image:
      "https://images.unsplash.com/photo-1763038311036-6d18805537e5?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Analyse de tableaux de bord et de graphiques sur un ordinateur",
    imageCredit: "Photo : Apex Virtual Education / Unsplash",
    imageSourceUrl:
      "https://unsplash.com/photos/woman-working-on-laptop-with-charts-and-graphs-KNQUEQwTCY4",
    sourceLabel: "IFRS Foundation",
    sourceUrl:
      "https://www.ifrs.org/projects/completed-projects/2024/primary-financial-statements/",
    isDemo: true,
    body: [
      "La norme IFRS 18 remplace IAS 1 pour la présentation et les informations à fournir dans les états financiers. Son application obligatoire commence pour les exercices ouverts à compter du 1er janvier 2027.",
      "L’objectif est notamment d’améliorer la comparabilité des états financiers, en structurant la présentation de la performance et en clarifiant certaines informations sur les mesures définies par la direction.",
      "Pour un groupe, l’anticipation peut passer par un inventaire des indicateurs de performance, une revue des tableaux de reporting et une préparation de la communication financière.",
      "Cet article est une démonstration de mise en page, non une prise de position professionnelle ou une publication approuvée par MAPIAP.",
    ],
  },
  {
    slug: "demo-rgpd-formulaire-contact",
    title: "Formulaire de contact : informer clairement sur les données",
    excerpt:
      "Un exemple de veille sur les bonnes pratiques de transparence lors de la collecte d’informations en ligne.",
    category: "Conformité & organisation",
    readingMinutes: 2,
    image:
      "https://images.unsplash.com/photo-1713461983836-de0a45009424?auto=format&fit=crop&w=1400&q=85",
    imageAlt:
      "Tableaux de bord et documents professionnels dans un espace de travail",
    imageCredit: "Photo : Jakub Żerdzicki / Unsplash",
    imageSourceUrl:
      "https://unsplash.com/photos/a-person-pointing-at-a-calculator-on-a-desk-eGI0aGwuE-A",
    sourceLabel: "CNIL",
    sourceUrl: "https://www.cnil.fr/fr/rgpd-en-pratique-communiquer-en-ligne",
    isDemo: true,
    body: [
      "Un formulaire de contact constitue un point de collecte de données personnelles. Il doit être accompagné d’informations adaptées sur les finalités du traitement et sur les droits des personnes concernées.",
      "La CNIL propose des repères pratiques pour la communication en ligne, dont l’information au moment de la collecte, la sécurité et le traitement des demandes de droits.",
      "La maquette illustre comment un cabinet peut proposer une information synthétique proche du formulaire et renvoyer vers une politique de confidentialité complète.",
      "Ce contenu de démonstration ne remplace ni la politique de confidentialité de MAPIAP ni sa validation par le responsable du traitement.",
    ],
  },
] as const satisfies readonly ArticleContent[];

/**
 * Visible exclusively in Vercel Preview deployments, or in a locally
 * controlled demo/testing environment. Vercel production cannot opt in via a
 * public URL or a query parameter.
 */
export function isEditorialDemoEnabled(): boolean {
  if (process.env.VERCEL_ENV === "production") {
    return false;
  }

  return (
    process.env.VERCEL_ENV === "preview" ||
    (process.env.NODE_ENV === "development" &&
      process.env.MAPIAP_NEWS_DEMO === "1") ||
    (process.env.CI === "true" && process.env.MAPIAP_NEWS_DEMO_TEST === "1")
  );
}

export function findDemoArticle(slug: string): ArticleContent | undefined {
  return isEditorialDemoEnabled()
    ? demoArticles.find((article) => article.slug === slug)
    : undefined;
}
