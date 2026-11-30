import { ArrowRight } from "lucide-react";
import Image from "next/image";

import { Section } from "@/components/layout/section";
import { homeIcons } from "@/components/sections/home/home-icons";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import { getExpertiseVisual } from "@/content/expertise-visuals";
import { getExpertiseHref } from "@/content/expertises";
import type { ExpertiseSummary } from "@/types/content";

export interface ExpertisesIndexSectionProps {
  items: readonly ExpertiseSummary[];
}

export function ExpertisesIndexSection({ items }: ExpertisesIndexSectionProps) {
  return (
    <Section aria-labelledby="expertises-index-title" tone="muted">
      <Container>
        <div className="mb-10 max-w-3xl">
          <Text
            className="mb-4 font-medium tracking-[0.18em] uppercase"
            size="sm"
            tone="muted"
          >
            Périmètre
          </Text>

          <Heading as="h2" id="expertises-index-title" size="lg">
            Les quatre pôles d’expertise
          </Heading>

          <Text className="mt-5" tone="muted">
            Quatre domaines d’intervention présentés par MAPIAP pour accompagner
            les entreprises et les groupes.
          </Text>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {items.map((expertise) => {
            const visual = getExpertiseVisual(expertise.slug);
            const Icon = homeIcons[visual.icon];

            return (
              <article
                className="border-border group flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md"
                key={expertise.slug}
              >
                <div className="relative h-40 overflow-hidden sm:h-48">
                  <Image
                    alt=""
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    src={visual.image}
                  />
                  <div
                    aria-hidden
                    className="from-brand-navy/40 absolute inset-0 bg-gradient-to-t to-transparent"
                  />
                  <span className="bg-brand-navy absolute bottom-4 left-5 flex size-11 items-center justify-center rounded-lg text-white shadow-sm">
                    <Icon aria-hidden size={24} strokeWidth={1.7} />
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <Heading as="h3" className="text-brand-navy" size="sm">
                    {expertise.title}
                  </Heading>
                  <Text className="mt-4 flex-1" tone="muted">
                    {expertise.shortDescription}
                  </Text>
                  <Link
                    className="text-brand-teal-dark mt-6 gap-2 self-start no-underline hover:underline"
                    href={getExpertiseHref(expertise.slug)}
                    variant="standalone"
                  >
                    Découvrir cette expertise
                    <ArrowRight aria-hidden size={18} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
