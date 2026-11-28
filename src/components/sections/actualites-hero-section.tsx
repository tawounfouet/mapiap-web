import Image from "next/image";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { ActualitesIndexContent } from "@/types/content";

export interface ActualitesHeroSectionProps {
  content: Pick<ActualitesIndexContent, "eyebrow" | "title" | "description">;
  demoMode?: boolean;
}

export function ActualitesHeroSection({
  content,
  demoMode = false,
}: ActualitesHeroSectionProps) {
  return (
    <section
      aria-labelledby="actualites-hero-title"
      className="bg-brand-navy relative isolate overflow-hidden py-16 text-white sm:py-20 lg:py-24"
    >
      <Image
        alt=""
        className="-z-10 object-cover object-[62%_center] opacity-40"
        fill
        priority
        sizes="100vw"
        src="/media/home/hero.jpg"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "linear-gradient(90deg, var(--mapiap-hero-overlay-start), var(--mapiap-hero-overlay-mid) 55%, var(--mapiap-hero-overlay-end))",
        }}
      />
      <Container size="content">
        <Eyebrow tone="inverse">{content.eyebrow}</Eyebrow>
        <h1
          className="max-w-3xl text-[2.25rem] leading-tight font-extrabold tracking-tight text-white sm:text-5xl"
          id="actualites-hero-title"
        >
          {content.title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-white/90 sm:text-lg">
          {demoMode
            ? "Une sélection d’exemples pour découvrir la future expérience éditoriale du cabinet."
            : content.description}
        </p>
        {demoMode ? (
          <span className="mt-6 inline-flex rounded-full border border-white/40 bg-white/15 px-4 py-2 text-xs font-bold tracking-wide text-white">
            Démonstration - aucun article approuvé par MAPIAP
          </span>
        ) : null}
      </Container>
    </section>
  );
}
