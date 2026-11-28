import { ArrowUpRight, Clock3 } from "lucide-react";
import Image from "next/image";

import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import type { ArticleSummary } from "@/types/content";

export interface ArticleCardProps {
  article: ArticleSummary;
  href: string;
}

export function ArticleCard({ article, href }: ArticleCardProps) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-xl p-0 shadow-sm transition-shadow hover:shadow-md">
      {article.image ? (
        <div className="bg-brand-navy relative h-48 overflow-hidden sm:h-52">
          <Image
            alt={article.imageAlt ?? ""}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.035] motion-reduce:transition-none"
            fill
            sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            src={article.image}
          />
          {article.isDemo ? (
            <span className="bg-brand-navy absolute top-4 left-4 rounded-full px-3 py-1.5 text-xs font-bold text-white shadow-sm">
              Article démo
            </span>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-6">
        <div className="text-brand-teal-dark mb-4 flex flex-wrap items-center gap-3 text-xs font-bold tracking-wide uppercase">
          <span>{article.category ?? "Publication"}</span>
          {article.readingMinutes ? (
            <span className="text-brand-gray inline-flex items-center gap-1 font-medium normal-case">
              <Clock3 aria-hidden size={14} />
              {article.readingMinutes} min
            </span>
          ) : null}
        </div>

        <Heading as="h3" className="text-brand-navy" size="sm">
          {article.title}
        </Heading>

        <Text className="mt-4 flex-1" tone="muted">
          {article.excerpt}
        </Text>

        <Link
          className="text-brand-teal-dark mt-7 gap-2 self-start no-underline hover:underline"
          href={href}
          variant="standalone"
        >
          {article.isDemo ? "Lire l’exemple" : "Lire la publication"}
          <ArrowUpRight aria-hidden size={17} />
        </Link>
      </div>
    </Card>
  );
}
