import Image from "next/image";

import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import { getExpertiseVisual } from "@/content/expertise-visuals";
import type { ExpertiseContent } from "@/types/content";

export interface ExpertiseDetailHeroSectionProps {
  expertise: ExpertiseContent;
}

export function ExpertiseDetailHeroSection({
  expertise,
}: ExpertiseDetailHeroSectionProps) {
  const visual = getExpertiseVisual(expertise.slug);

  return (
    <section
      aria-labelledby="expertise-detail-title"
      className="bg-brand-navy relative isolate overflow-hidden py-16 sm:py-20 lg:py-24"
    >
      <Image
        alt=""
        className="object-cover opacity-30"
        fill
        priority
        sizes="100vw"
        src={visual.image}
      />
      <div
        aria-hidden
        className="from-brand-navy via-brand-navy/90 absolute inset-0 bg-gradient-to-r to-transparent"
      />
      <Container className="relative z-10" size="content">
        <nav aria-label="Fil d’Ariane" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-white/85">
            <li>
              <Link
                className="text-white underline-offset-4 hover:underline"
                href="/expertises"
                variant="navigation"
              >
                Expertises
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page">{expertise.title}</li>
          </ol>
        </nav>

        <Text
          className="text-brand-cyan mb-5 font-semibold tracking-[0.18em] uppercase"
          size="sm"
        >
          Notre expertise
        </Text>

        <Heading
          as="h1"
          className="max-w-4xl text-white"
          id="expertise-detail-title"
          size="xl"
        >
          {expertise.title}
        </Heading>

        <Text className="mt-7 max-w-3xl text-white/90" size="lg">
          {expertise.introduction}
        </Text>
      </Container>
    </section>
  );
}
