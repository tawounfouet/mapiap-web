import { ArticleCard } from "@/components/domain/article-card";
import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import { getArticleHref } from "@/content/actualites";
import type { ArticleSummary } from "@/types/content";

export interface ActualitesIndexSectionProps {
  items: readonly ArticleSummary[];
  demoMode?: boolean;
}

export function ActualitesIndexSection({
  items,
  demoMode = false,
}: ActualitesIndexSectionProps) {
  return (
    <Section aria-labelledby="actualites-index-title" tone="muted">
      <Container>
        <div className="mb-10 max-w-3xl">
          <Text
            className="text-brand-teal-dark mb-4 font-medium tracking-[0.18em] uppercase"
            size="sm"
          >
            {demoMode ? "Sélection de démonstration" : "Publications"}
          </Text>

          <Heading as="h2" id="actualites-index-title" size="lg">
            {demoMode ? "Explorer notre future rubrique" : "Espace éditorial"}
          </Heading>

          <Text className="mt-5" tone="muted">
            {demoMode
              ? "Ces contenus de démonstration illustrent la présentation des articles, leur lecture et leur navigation. Ils s’appuient sur des sources externes citées, mais ne sont pas des publications du cabinet."
              : "Les articles du cabinet apparaîtront ici une fois leur contenu définitivement validé."}
          </Text>
        </div>

        {items.length === 0 ? (
          <div
            className="border-border bg-surface rounded-xl border p-6 text-sm"
            role="status"
          >
            Aucune publication pour le moment.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {items.map((article) => (
              <ArticleCard
                article={article}
                href={getArticleHref(article.slug)}
                key={article.slug}
              />
            ))}
          </div>
        )}
      </Container>
    </Section>
  );
}
