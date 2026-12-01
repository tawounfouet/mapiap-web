import { ArrowRight } from "lucide-react";
import Image from "next/image";

import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import { getExpertiseScopePresentation } from "@/content/expertise-scope-presentation";
import { getExpertiseScopeVisual } from "@/content/expertise-scope-visuals";
import { getExpertiseHref, expertises } from "@/content/expertises";
import type { ExpertiseContent } from "@/types/content";

export interface ExpertiseDetailContentSectionProps {
  expertise: ExpertiseContent;
}

export function ExpertiseDetailContentSection({
  expertise,
}: ExpertiseDetailContentSectionProps) {
  const visual = getExpertiseScopeVisual(expertise.slug);
  const presentation = getExpertiseScopePresentation(expertise.slug);
  const otherExpertises = expertises.filter(
    (item) => item.slug !== expertise.slug,
  );

  return (
    <Section
      aria-labelledby="expertise-detail-content-title"
      className="bg-surface-muted"
      tone="muted"
    >
      <Container>
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            <Text
              className="mb-4 font-medium tracking-[0.18em] uppercase"
              size="sm"
              tone="muted"
            >
              Périmètre
            </Text>

            <Heading as="h2" id="expertise-detail-content-title" size="lg">
              Notre accompagnement
            </Heading>

            {visual ? (
              <>
                <figure className="border-border mt-7 overflow-hidden rounded-2xl border bg-white shadow-sm">
                  <div
                    data-testid="expertise-scope-photo"
                    className={`relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9] ${
                      presentation?.imageAspect === "landscape"
                        ? "lg:aspect-[5/4]"
                        : presentation?.imageAspect === "square"
                          ? "lg:aspect-square"
                          : "lg:aspect-[4/5]"
                    }`}
                  >
                    <Image
                      alt={visual.alt}
                      className="object-cover transition-transform duration-500 motion-reduce:transition-none"
                      fill
                      sizes="(min-width: 1280px) 390px, (min-width: 1024px) 35vw, (min-width: 640px) 70vw, calc(100vw - 40px)"
                      src={visual.image}
                    />
                    <div
                      aria-hidden="true"
                      className="from-brand-navy/35 pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t to-transparent"
                    />
                  </div>
                  <figcaption className="text-brand-gray border-border border-t px-4 py-3 text-xs leading-5">
                    Photographie d’illustration - {visual.caption}
                  </figcaption>
                </figure>

                <div
                  aria-label="Thématiques de cette expertise"
                  className="mt-4 flex flex-wrap gap-2"
                >
                  {visual.tags.map((tag) => (
                    <span
                      className="border-border text-brand-teal-dark rounded-full border bg-white px-3 py-1.5 text-xs font-semibold"
                      key={tag}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <div className="min-w-0 space-y-6 lg:pt-1">
            <div className="border-brand-teal rounded-l-sm rounded-r-xl border-l-4 bg-white px-5 py-5 shadow-sm sm:px-7 sm:py-6">
              <Text
                className="text-brand-navy text-lg leading-8 font-bold"
                size="lg"
              >
                {expertise.shortDescription}
              </Text>
            </div>

            <div className="max-w-3xl space-y-5">
              {expertise.body.map((paragraph, index) => {
                const topic = /^(Fiscalité|Juridique|Social)\s*:\s*/.exec(
                  paragraph,
                );

                const cardHeading =
                  topic?.[1] ?? presentation?.cardHeadings[index];

                if (cardHeading) {
                  return (
                    <section
                      data-testid="expertise-scope-card"
                      className="border-border rounded-xl border bg-white px-5 py-4 sm:px-6 sm:py-5"
                      key={paragraph}
                    >
                      <h3 className="text-brand-navy mb-2 text-base font-bold">
                        {cardHeading}
                      </h3>
                      <p className="text-brand-gray text-sm leading-7 sm:text-base">
                        {topic ? paragraph.slice(topic[0].length) : paragraph}
                      </p>
                    </section>
                  );
                }

                return (
                  <p
                    className="text-brand-gray text-sm leading-7 sm:text-base sm:leading-8"
                    key={paragraph}
                  >
                    {paragraph}
                  </p>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-border mt-14 border-t pt-10 lg:mt-16 lg:pt-12">
          <Heading as="h2" id="expertise-related-title" size="md">
            Explorer nos autres expertises
          </Heading>
          <div
            aria-labelledby="expertise-related-title"
            className="mt-6 grid gap-4 md:grid-cols-3"
          >
            {otherExpertises.map((item) => (
              <Link
                className="border-border group hover:border-brand-teal-dark/40 focus-visible:outline-brand-teal-dark flex min-h-28 items-center justify-between gap-4 rounded-xl border bg-white p-5 no-underline shadow-sm transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transform-none motion-reduce:transition-none"
                href={getExpertiseHref(item.slug)}
                key={item.slug}
                variant="standalone"
              >
                <span className="text-brand-navy text-sm leading-6 font-semibold">
                  {item.title}
                </span>
                <ArrowRight
                  aria-hidden
                  className="text-brand-teal shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  size={18}
                />
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
