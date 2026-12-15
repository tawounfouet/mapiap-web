import { ArrowRight } from "lucide-react";
import Image from "next/image";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Link } from "@/components/ui/link";
import type { CabinetFounderContent } from "@/types/content";

export interface CabinetFounderSectionProps {
  content: CabinetFounderContent;
}

export function CabinetFounderSection({ content }: CabinetFounderSectionProps) {
  const initials = `${content.person.firstName.charAt(0)}${content.person.lastName.charAt(0)}`;

  return (
    <section
      aria-labelledby="cabinet-founder-title"
      className="bg-white py-8 lg:py-10"
    >
      <Container>
        <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
          <div
            aria-label={
              content.person.portraitSrc
                ? undefined
                : "Portrait professionnel en attente de validation"
            }
            className="from-brand-navy to-brand-teal relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br max-lg:mx-auto max-lg:w-full max-lg:max-w-[420px] lg:col-span-4"
            role={content.person.portraitSrc ? undefined : "img"}
          >
            {content.person.portraitSrc ? (
              <Image
                alt={`Portrait professionnel de ${content.person.firstName} ${content.person.lastName}`}
                className="object-cover object-[50%_35%] lg:object-top"
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 460px) 420px, calc(100vw - 40px)"
                src={content.person.portraitSrc}
              />
            ) : (
              <>
                <div className="absolute inset-3 rounded-md border border-white/15" />
                <span className="relative text-5xl font-extrabold tracking-tight text-white/95">
                  {initials}
                </span>
              </>
            )}
          </div>

          <div className="lg:col-span-8">
            {content.eyebrow ? <Eyebrow>{content.eyebrow}</Eyebrow> : null}
            <h2
              className="text-brand-navy text-2xl leading-[1.18] font-extrabold tracking-tight lg:text-[1.75rem]"
              id="cabinet-founder-title"
            >
              {content.person.firstName} {content.person.lastName}
            </h2>
            <p className="text-brand-teal-dark mt-1.5 text-sm font-semibold">
              {content.person.role}
            </p>
            {content.person.shortBio ? (
              <p className="text-brand-gray mt-3 max-w-2xl text-sm leading-6 lg:text-base lg:leading-7">
                {content.person.shortBio}
              </p>
            ) : null}
            {content.action ? (
              <Link
                className="text-brand-teal-dark mt-5 inline-flex items-center gap-2 text-sm font-semibold underline-offset-4"
                href={content.action.href}
                variant="standalone"
              >
                {content.action.label}
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
