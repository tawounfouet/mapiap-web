import { ArrowRight } from "lucide-react";

import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import { getExpertiseHref, expertises } from "@/content/expertises";
import type { ExpertiseContent } from "@/types/content";

export interface ExpertiseDetailContentSectionProps {
  expertise: ExpertiseContent;
}

export function ExpertiseDetailContentSection({
  expertise,
}: ExpertiseDetailContentSectionProps) {
  const otherExpertises = expertises.filter(
    (item) => item.slug !== expertise.slug,
  );

  return (
    <Section aria-labelledby="expertise-detail-content-title" tone="muted">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]">
          <div>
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
          </div>

          <div className="max-w-2xl space-y-5">
            <div className="border-brand-teal rounded-r-lg border-l-4 bg-white px-6 py-5">
              <Text className="font-semibold" size="lg">
                {expertise.shortDescription}
              </Text>
            </div>

            {expertise.body.map((paragraph) => (
              <Text key={paragraph} tone="muted">
                {paragraph}
              </Text>
            ))}
          </div>
        </div>

        <div className="border-border mt-16 border-t pt-12">
          <Heading as="h2" id="expertise-related-title" size="md">
            Explorer nos autres expertises
          </Heading>
          <div
            aria-labelledby="expertise-related-title"
            className="mt-6 grid gap-4 md:grid-cols-3"
          >
            {otherExpertises.map((item) => (
              <Link
                className="border-border group flex min-h-24 items-center justify-between gap-4 rounded-lg border bg-white p-5 no-underline transition-shadow hover:shadow-md"
                href={getExpertiseHref(item.slug)}
                key={item.slug}
                variant="standalone"
              >
                <span className="text-brand-navy text-sm font-semibold">
                  {item.title}
                </span>
                <ArrowRight
                  aria-hidden
                  className="text-brand-teal shrink-0"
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
