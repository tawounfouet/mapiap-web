import type { Metadata } from "next";

import { ActualitesHeroSection } from "@/components/sections/actualites-hero-section";
import { ActualitesIndexSection } from "@/components/sections/actualites-index-section";
import { ContactCtaSection } from "@/components/sections/contact-cta-section";
import { actualitesIndexContent, toArticleSummary } from "@/content/actualites";
import {
  demoArticles,
  isEditorialDemoEnabled,
} from "@/content/actualites-demo";
import { getArticleRepository } from "@/features/articles/repository/get-article-repository";
import { getCanonicalUrl } from "@/lib/seo/site-url";

export const dynamic = "force-dynamic";

export function generateMetadata(): Metadata {
  const demoMode = isEditorialDemoEnabled();

  return {
    title: "Actualités",
    description: demoMode
      ? "Démonstration de la rubrique Actualités MAPIAP. Contenus non publiés par le cabinet."
      : "Retrouvez les actualités et publications de MAPIAP Audit & Conseils.",
    alternates: demoMode
      ? undefined
      : { canonical: getCanonicalUrl("/actualites") },
    robots: demoMode ? { index: false, follow: false } : undefined,
  };
}

export default async function ActualitesPage() {
  const demoMode = isEditorialDemoEnabled();
  const repository = getArticleRepository();
  const published = await repository.listPublished();
  const entries = demoMode ? [...demoArticles, ...published] : published;

  return (
    <>
      <ActualitesHeroSection
        content={actualitesIndexContent}
        demoMode={demoMode}
      />
      <ActualitesIndexSection
        demoMode={demoMode}
        items={entries.map(toArticleSummary)}
      />
      <ContactCtaSection
        content={actualitesIndexContent.contactCta}
        headingId="actualites-contact-title"
      />
    </>
  );
}
