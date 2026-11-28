import Image from "next/image";

import { Container } from "@/components/ui/container";
import type { ContactPageContent } from "@/types/content";

export interface ContactHeroSectionProps {
  content: Pick<ContactPageContent, "eyebrow" | "title" | "description">;
}

export function ContactHeroSection({ content }: ContactHeroSectionProps) {
  return (
    <section
      aria-labelledby="contact-hero-title"
      className="bg-brand-navy relative isolate overflow-hidden py-16 text-white sm:py-20 lg:py-24"
    >
      <Image
        alt=""
        className="-z-10 object-cover object-[62%_center] opacity-40"
        fill
        priority
        sizes="100vw"
        src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=85"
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
        <div className="mb-2.5 flex items-center gap-2">
          <span aria-hidden className="bg-brand-cyan h-0.5 w-6" />
          <span className="text-brand-cyan text-[0.6875rem] font-bold tracking-[0.18em] uppercase">
            {content.eyebrow}
          </span>
        </div>
        <h1
          className="max-w-3xl text-[2.25rem] leading-tight font-extrabold tracking-tight text-white sm:text-5xl"
          id="contact-hero-title"
        >
          {content.title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-white/90 sm:text-lg">
          {content.description}
        </p>
      </Container>
    </section>
  );
}
