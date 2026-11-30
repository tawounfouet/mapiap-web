import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";

import { PreviewBanner } from "@/components/layout/preview-banner";
import { ArticleBodySection } from "@/components/sections/article-body-section";
import { ArticleDetailHeroSection } from "@/components/sections/article-detail-hero-section";
import { ContactCtaSection } from "@/components/sections/contact-cta-section";
import { actualitesIndexContent, getArticleHref } from "@/content/actualites";
import { findDemoArticle } from "@/content/actualites-demo";
import { getArticleRepository } from "@/features/articles/repository/get-article-repository";
import { isProvisionalSlug } from "@/lib/seo/provisional";
import { getCanonicalUrl } from "@/lib/seo/site-url";

interface ArticlePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const { isEnabled: previewEnabled } = await draftMode();
  const repository = getArticleRepository();
  const article =
    findDemoArticle(slug) ??
    (previewEnabled
      ? await repository.findPreviewBySlug(slug)
      : await repository.findPublishedBySlug(slug));

  if (!article) {
    notFound();
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates:
      previewEnabled || article.isDemo
        ? undefined
        : { canonical: getCanonicalUrl(getArticleHref(slug)) },
    robots:
      previewEnabled || article.isDemo || isProvisionalSlug(slug)
        ? {
            index: false,
            follow: false,
          }
        : undefined,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const { isEnabled: previewEnabled } = await draftMode();
  const repository = getArticleRepository();
  const article =
    findDemoArticle(slug) ??
    (previewEnabled
      ? await repository.findPreviewBySlug(slug)
      : await repository.findPublishedBySlug(slug));

  if (!article) {
    notFound();
  }

  return (
    <>
      {previewEnabled ? <PreviewBanner /> : null}
      <ArticleDetailHeroSection article={article} />
      <ArticleBodySection article={article} />
      <ContactCtaSection
        content={actualitesIndexContent.contactCta}
        headingId="article-contact-title"
      />
    </>
  );
}
