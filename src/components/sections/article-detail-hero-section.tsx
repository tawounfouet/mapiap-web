import Image from "next/image";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Link } from "@/components/ui/link";
import type { ArticleContent } from "@/types/content";

export interface ArticleDetailHeroSectionProps {
  article: ArticleContent;
}

export function ArticleDetailHeroSection({
  article,
}: ArticleDetailHeroSectionProps) {
  return (
    <section
      aria-labelledby="article-detail-title"
      className="bg-brand-navy relative isolate overflow-hidden py-14 text-white sm:py-20 lg:py-24"
    >
      {article.image ? (
        <Image
          alt=""
          className="-z-10 object-cover opacity-25"
          fill
          priority
          sizes="100vw"
          src={article.image}
        />
      ) : null}
      <div
        aria-hidden
        className="from-brand-navy via-brand-navy/90 absolute inset-0 -z-10 bg-gradient-to-r to-transparent"
      />
      <Container size="content">
        <nav aria-label="Fil d’Ariane" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-white/85">
            <li>
              <Link
                className="text-white underline-offset-4 hover:underline"
                href="/actualites"
                variant="navigation"
              >
                Actualités
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page">{article.title}</li>
          </ol>
        </nav>

        <Eyebrow tone="inverse">
          {article.category ?? "Publication"}
        </Eyebrow>

        {article.isDemo ? (
          <span className="mb-5 inline-flex rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-xs font-bold">
            Démonstration - article non publié par MAPIAP
          </span>
        ) : null}

        <h1
          className="max-w-4xl text-[2rem] leading-tight font-extrabold tracking-tight text-white sm:text-5xl"
          id="article-detail-title"
        >
          {article.title}
        </h1>

        <p className="mt-6 max-w-3xl text-base leading-7 text-white/90 sm:text-lg">
          {article.excerpt}
        </p>
      </Container>
    </section>
  );
}
