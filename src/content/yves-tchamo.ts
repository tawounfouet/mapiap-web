/**
 * Profil public éditorialisé à partir des CV Word et PDF fournis par Yves TCHAMO.
 *
 * Les dates sont des dates de début telles qu'indiquées dans les sources.
 * Les fins de contrat et les éventuels intervalles ne sont pas reconstitués.
 * Les textes, le droit d'utilisation du portrait et les titres réglementés
 * restent à valider par le client avant publication officielle (REM-06 / RC-004 / RC-011).
 * Ne pas publier les coordonnées personnelles présentes dans le CV.
 */
export const yvesTchamoContent = {
  breadcrumb: {
    parentLabel: "Le cabinet",
    parentHref: "/cabinet",
    currentLabel: "Yves TCHAMO",
  },
  hero: {
    eyebrow: "Parcours professionnel",
    title: "Yves TCHAMO",
    role: "Révision comptable, consolidation et conseil",
    description:
      "Un parcours construit depuis 2017 autour de la fiabilité des comptes, de la consolidation des groupes et de l'accompagnement des équipes et des dirigeants.",
    portraitSrc: "/media/cabinet/portrait-yves-tchamo.jpg",
  },
  highlights: [
    {
      value: "2017",
      label: "Début du parcours professionnel présenté",
    },
    {
      value: "2024",
      label: "Diplôme d'expertise comptable obtenu",
    },
    {
      value: "ANC / IFRS",
      label: "Référentiels de consolidation pratiqués",
    },
  ],
  introduction: {
    eyebrow: "Portrait",
    title:
      "Une expérience à la croisée de l'expertise comptable et des groupes",
    paragraphs: [
      "Yves TCHAMO a développé son expérience au sein de cabinets d'expertise comptable, auprès de TPE, de PME et de groupes de sociétés. Son parcours associe révision des comptes, production des états financiers, fiscalité et missions de consolidation.",
      "Ses responsabilités ont progressivement évolué vers la supervision et la formation des collaborateurs, les opérations de restructuration et le développement de missions de consolidation en normes françaises et internationales.",
    ],
  },
  experience: {
    eyebrow: "Expérience",
    title: "Parcours professionnel",
    description:
      "Les dates ci-dessous correspondent aux débuts de fonction indiqués dans le CV. Aucune date de fin non documentée n'est déduite.",
    items: [
      {
        since: "Depuis janvier 2026",
        role: "Directeur de mission",
        organization: "Cabinet A2CS",
        location: "Paris",
        activities: [
          "Révision comptable de groupes de TPE et PME et supervision d'une équipe de cinq collaborateurs.",
          "Consolidation en normes ANC 2020-01 et IFRS, ainsi que contribution au développement du pôle de consolidation.",
          "Accompagnement d'opérations de restructuration, d'évaluation et de suivi fiscal des groupes.",
        ],
      },
      {
        since: "À partir de septembre 2022",
        role: "Responsable de mission",
        organization: "NEXIA S&A",
        location: "Paris",
        activities: [
          "Révision des comptes, préparation des comptes annuels et des liasses fiscales pour des TPE et PME.",
          "Encadrement et formation des équipes sur les cycles de révision et les travaux de clôture.",
          "Consolidation ANC 2020-01, écarts d'acquisition, impôts différés et suivi de covenants bancaires.",
        ],
      },
      {
        since: "À partir de décembre 2019",
        role: "Collaborateur comptable confirmé",
        organization: "In Extenso - Deloitte",
        location: "Boulogne",
        activities: [
          "Tenue et révision d'un portefeuille de quinze dossiers TPE et PME, établissement des comptes et déclarations fiscales.",
          "Consolidation, reporting et amélioration des processus de collecte des données intragroupe.",
          "Participation à l'organisation des centres de services partagés pour de grandes entreprises.",
        ],
      },
      {
        since: "À partir d'octobre 2017",
        role: "Collaborateur comptable confirmé",
        organization: "Cabinet LHECC",
        location: "Paris",
        activities: [
          "Gestion d'un portefeuille de vingt-cinq à trente dossiers TPE.",
          "Révision, établissement des comptes annuels, liasses fiscales et déclarations périodiques.",
        ],
      },
    ],
  },
  specialisms: {
    eyebrow: "Savoir-faire",
    title: "Des compétences au service des enjeux de votre entreprise",
    items: [
      {
        title: "Comptabilité et accompagnement TPE/PME",
        description:
          "Révision comptable, clôtures et production des comptes annuels.",
        href: "/expertises/comptabilite-accompagnement-tpe-pme",
      },
      {
        title: "Consolidation de groupes",
        description:
          "Comptes consolidés, retraitements intragroupe et référentiels ANC 2020-01 et IFRS.",
        href: "/expertises/consolidation-comptes-groupe",
      },
      {
        title: "Fiscalité et restructurations",
        description:
          "Suivi fiscal des groupes et appui aux opérations de réorganisation.",
        href: "/expertises/fiscalite-juridique-social",
      },
      {
        title: "Audit, évaluation et conseil financier",
        description:
          "Travaux de due diligence, d'évaluation et d'analyse financière.",
        href: "/expertises/audit-evaluation-conseil-financier",
      },
    ],
  },
  qualifications: {
    eyebrow: "Formation",
    title: "Diplômes et qualifications",
    items: [
      {
        year: "2024",
        acronym: "DEC",
        name: "Diplôme d'expertise comptable",
        institution: "Paris",
      },
      {
        year: "2018",
        acronym: "DSCG",
        name: "Diplôme supérieur de comptabilité et de gestion",
        institution: "Cnam - Intec Paris / Académie de Paris",
      },
      {
        year: "2016",
        acronym: "DCG",
        name: "Diplôme de comptabilité et de gestion",
        institution: "Cnam - Intec Paris / Académie de Paris",
      },
    ],
  },
  approach: {
    eyebrow: "Approche professionnelle",
    title: "Rigueur, transmission et clarté",
    paragraphs: [
      "La fiabilité des comptes et la qualité du reporting reposent sur une méthode structurée, une attention aux détails et une bonne compréhension des organisations.",
      "L'encadrement et la formation des équipes font aussi partie de ce parcours, avec une place importante donnée à la transmission des méthodes et à l'amélioration de la collecte d'informations financières.",
    ],
  },
  contact: {
    eyebrow: "Échangeons",
    title: "Parlons des enjeux de votre entreprise",
    description:
      "Vous recherchez un accompagnement en expertise comptable, consolidation ou conseil financier ? Présentez votre besoin à MAPIAP Audit & Conseils.",
    action: {
      label: "Contacter le cabinet",
      href: "/contact",
    },
    back: {
      label: "Retour au cabinet",
      href: "/cabinet",
    },
  },
} as const;
