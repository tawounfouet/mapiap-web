import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import type { ArticleContent } from "@/types/content";

export interface ArticleBodySectionProps {
  article: ArticleContent;
}

export function ArticleBodySection({ article }: ArticleBodySectionProps) {
  return (
    <Section aria-labelledby="article-body-title" tone="muted">
      <Container size="reading">
        <Text
          className="text-brand-teal-dark mb-4 font-medium tracking-[0.18em] uppercase"
          size="sm"
        >
          {article.isDemo ? "Exemple de publication" : "Article"}
        </Text>

        <Heading as="h2" id="article-body-title" size="lg">
          {article.isDemo ? "Comprendre l’essentiel" : "À retenir"}
        </Heading>

        <div className="mt-8 space-y-6">
          {article.body.map((paragraph) => (
            <Text key={paragraph} size="lg" tone="muted">
              {paragraph}
            </Text>
          ))}
        </div>

        {article.sourceUrl ? (
          <aside className="border-brand-teal mt-12 rounded-r-xl border-l-4 bg-white p-6">
            <Heading as="h3" size="sm">
              Sources et crédits
            </Heading>
            <p className="mt-3 text-sm leading-6">
              Article de démonstration rédigé à partir de ressources publiques.
              Il ne représente ni un conseil personnalisé ni une publication
              approuvée par le cabinet.
            </p>
            <a
              className="text-brand-teal-dark mt-4 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"
              href={article.sourceUrl}
              rel="noopener noreferrer"
              target="_blank"
            >
              Consulter la source : {article.sourceLabel ?? "référence externe"}
              <ArrowUpRight aria-hidden size={16} />
            </a>
            {article.imageCredit && article.imageSourceUrl ? (
              <p className="mt-3 text-sm">
                <a
                  className="text-brand-teal-dark underline underline-offset-4"
                  href={article.imageSourceUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {article.imageCredit}
                </a>
              </p>
            ) : null}
          </aside>
        ) : null}

        <Link
          className="text-brand-teal-dark mt-10 gap-2 no-underline hover:underline"
          href="/actualites"
          variant="standalone"
        >
          <ArrowLeft aria-hidden size={17} />
          Retour aux actualités
        </Link>
      </Container>
    </Section>
  );
}
