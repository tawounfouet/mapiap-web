import Image from "next/image";

import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Text } from "@/components/ui/text";
import type { ExpertisesIndexContent } from "@/types/content";

export interface ExpertisesHeroSectionProps {
  content: Pick<ExpertisesIndexContent, "eyebrow" | "title" | "description">;
}

export function ExpertisesHeroSection({ content }: ExpertisesHeroSectionProps) {
  return (
    <section
      aria-labelledby="expertises-hero-title"
      className="bg-brand-navy relative isolate overflow-hidden py-16 sm:py-20 lg:py-24"
    >
      <Image
        alt=""
        className="object-cover opacity-25"
        fill
        priority
        sizes="100vw"
        src="/media/home/hero.jpg"
      />
      <div
        aria-hidden
        className="from-brand-navy via-brand-navy/90 absolute inset-0 bg-gradient-to-r to-transparent"
      />
      <Container className="relative z-10" size="content">
        <Text
          className="text-brand-cyan mb-5 font-semibold tracking-[0.18em] uppercase"
          size="sm"
        >
          {content.eyebrow}
        </Text>

        <Heading
          as="h1"
          className="max-w-4xl text-white"
          id="expertises-hero-title"
          size="xl"
        >
          {content.title}
        </Heading>

        <Text className="mt-7 max-w-3xl text-white/85" size="lg">
          {content.description}
        </Text>
      </Container>
    </section>
  );
}
