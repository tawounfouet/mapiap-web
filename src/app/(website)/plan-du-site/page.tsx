import { ArrowRight, FileCode2 } from "lucide-react";
import type { Metadata } from "next";

import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { expertises, getExpertiseHref } from "@/content/expertises";
import { legalNavigation, mainNavigation } from "@/content/navigation";

export const metadata: Metadata = {
  title: "Plan du site",
  description:
    "Retrouvez les pages principales, les quatre expertises et les informations pratiques du site MAPIAP Audit & Conseils.",
};

const practicalNavigation = [
  ...legalNavigation,
  { label: "Accessibilité", href: "/accessibilite" },
] as const;

export default function PlanDuSitePage() {
  const groups = [
    {
      id: "plan-pages",
      title: "Pages principales",
      links: mainNavigation,
    },
    {
      id: "plan-expertises",
      title: "Nos expertises",
      links: expertises.map(({ slug, title }) => ({
        label: title,
        href: getExpertiseHref(slug),
      })),
    },
    {
      id: "plan-informations",
      title: "Informations pratiques et juridiques",
      links: practicalNavigation,
    },
  ] as const;

  return (
    <Section className="bg-surface-muted" spacing="lg">
      <Container size="reading">
        <p className="text-brand-teal-dark mb-3 text-xs font-bold tracking-[0.16em] uppercase">
          Navigation
        </p>
        <Heading as="h1" size="xl">
          Plan du site
        </Heading>
        <p className="text-brand-gray mt-5 max-w-2xl text-base leading-7">
          Accédez directement aux différentes rubriques de MAPIAP. Ce plan est
          destiné à la navigation humaine et complète le fichier XML utilisé
          par les moteurs de recherche.
        </p>

        <nav aria-label="Rubriques du plan du site" className="mt-8 space-y-6">
          {groups.map((group) => (
            <section
              aria-labelledby={group.id}
              className="border-border rounded-2xl border bg-white p-5 sm:p-7"
              key={group.id}
            >
              <h2
                className="text-brand-navy text-xl font-bold tracking-tight"
                id={group.id}
              >
                {group.title}
              </h2>
              <ul className="mt-5 grid gap-3">
                {group.links.map((item) => (
                  <li key={item.href}>
                    <Link
                      className="border-border text-brand-navy hover:border-brand-teal-dark group flex min-h-12 items-center justify-between gap-4 rounded-lg border px-4 py-3 text-sm font-medium no-underline transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2"
                      href={item.href}
                    >
                      <span>{item.label}</span>
                      <ArrowRight
                        aria-hidden="true"
                        className="text-brand-teal-dark shrink-0"
                        size={17}
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="border-border mt-7 flex flex-wrap items-start gap-3 rounded-xl border bg-white p-5 sm:p-6">
          <FileCode2
            aria-hidden="true"
            className="text-brand-teal-dark shrink-0"
            size={24}
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-brand-navy text-base font-bold">
              Plan du site XML
            </h2>
            <p className="text-brand-gray mt-2 text-sm leading-6">
              Une version XML est également générée automatiquement pour les
              moteurs de recherche. Elle ne contient pas les pages
              provisoires exclues de l’indexation.
            </p>
            <Link
              className="text-brand-teal-dark mt-3 inline-block text-sm font-semibold"
              href="/sitemap.xml"
            >
              Consulter sitemap.xml
            </Link>
          </div>
        </div>
      </Container>
    </Section>
  );
}
