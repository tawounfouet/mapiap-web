import { ArrowRight, ArrowUpRight, ChevronRight } from "lucide-react";
import Image from "next/image";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Link } from "@/components/ui/link";
import { yvesTchamoContent } from "@/content/yves-tchamo";

export function CabinetFounderProfile() {
  const {
    breadcrumb,
    hero,
    highlights,
    introduction,
    experience,
    specialisms,
    qualifications,
    approach,
    contact,
  } = yvesTchamoContent;

  return (
    <>
      <section
        aria-labelledby="founder-profile-title"
        className="bg-brand-navy relative overflow-hidden text-white"
      >
        <Container className="py-9 lg:py-14">
          <nav aria-label="Fil d'Ariane" className="mb-8 text-sm">
            <ol className="flex flex-wrap items-center gap-2 text-white/80">
              <li>
                <Link
                  className="text-white underline-offset-4 hover:text-white/80"
                  href="/"
                >
                  Accueil
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} />
              </li>
              <li>
                <Link
                  className="text-white underline-offset-4 hover:text-white/80"
                  href={breadcrumb.parentHref}
                >
                  {breadcrumb.parentLabel}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight size={14} />
              </li>
              <li aria-current="page" className="text-white">
                {breadcrumb.currentLabel}
              </li>
            </ol>
          </nav>

          <div className="grid items-center gap-8 md:grid-cols-12 lg:gap-14">
            <div className="md:col-span-7">
              <Eyebrow tone="inverse">{hero.eyebrow}</Eyebrow>
              <h1
                className="mt-2 text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl"
                id="founder-profile-title"
              >
                {hero.title}
              </h1>
              <p className="mt-4 text-base font-semibold text-[#9CE3E3] lg:text-lg">
                {hero.role}
              </p>
              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/90 lg:text-base">
                {hero.description}
              </p>
              <Link
                className="mt-7 inline-flex items-center gap-2 rounded-md border border-white/40 px-4 py-2.5 text-sm font-semibold text-white no-underline transition-colors hover:bg-white/10"
                href="#parcours"
              >
                Explorer son parcours{" "}
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>

            <div className="mx-auto w-full max-w-[340px] md:col-span-5 md:ml-auto">
              <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-xl">
                <Image
                  alt="Portrait professionnel d'Yves TCHAMO"
                  className="object-cover object-top"
                  fill
                  priority
                  sizes="(min-width: 768px) 36vw, 90vw"
                  src={hero.portraitSrc}
                />
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="founder-intro-title"
        className="bg-white py-12 lg:py-16"
      >
        <Container>
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <Eyebrow>{introduction.eyebrow}</Eyebrow>
              <h2
                className="text-brand-navy mt-2 text-2xl leading-tight font-bold tracking-tight lg:text-3xl"
                id="founder-intro-title"
              >
                {introduction.title}
              </h2>
              <div className="text-brand-gray mt-5 space-y-4 text-sm leading-7 lg:text-base">
                {introduction.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              {highlights.map(({ value, label }) => (
                <div
                  className="border-border rounded-lg border bg-[#F4F8FA] p-5"
                  key={value}
                >
                  <p className="text-brand-navy text-xl font-extrabold lg:text-2xl">
                    {value}
                  </p>
                  <p className="text-brand-gray mt-1 text-sm leading-5">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="founder-experience-title"
        className="bg-[#F4F8FA] py-12 lg:py-16"
        id="parcours"
      >
        <Container>
          <Eyebrow>{experience.eyebrow}</Eyebrow>
          <h2
            className="text-brand-navy mt-2 text-2xl font-bold tracking-tight lg:text-3xl"
            id="founder-experience-title"
          >
            {experience.title}
          </h2>
          <p className="text-brand-gray mt-3 max-w-3xl text-sm leading-6">
            {experience.description}
          </p>

          <ol className="border-brand-teal-dark/30 mt-8 space-y-5 border-l-2 pl-5 lg:ml-2 lg:pl-8">
            {experience.items.map((item) => (
              <li className="relative" key={item.organization}>
                <span
                  aria-hidden="true"
                  className="bg-brand-teal-dark absolute top-6 -left-[27px] h-3 w-3 rounded-full ring-4 ring-[#F4F8FA] lg:-left-[39px]"
                />
                <article className="border-border rounded-lg border bg-white p-5 shadow-sm lg:p-7">
                  <p className="text-brand-teal-dark text-xs font-bold tracking-wide uppercase">
                    {item.since}
                  </p>
                  <h3 className="text-brand-navy mt-2 text-lg font-bold lg:text-xl">
                    {item.role}
                  </h3>
                  <p className="text-brand-gray mt-1 text-sm font-semibold">
                    {item.organization} - {item.location}
                  </p>
                  <ul className="text-brand-gray mt-4 list-disc space-y-2 pl-5 text-sm leading-6">
                    {item.activities.map((activity) => (
                      <li key={activity}>{activity}</li>
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section
        aria-labelledby="founder-specialisms-title"
        className="bg-white py-12 lg:py-16"
      >
        <Container>
          <Eyebrow>{specialisms.eyebrow}</Eyebrow>
          <h2
            className="text-brand-navy mt-2 max-w-3xl text-2xl font-bold tracking-tight lg:text-3xl"
            id="founder-specialisms-title"
          >
            {specialisms.title}
          </h2>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {specialisms.items.map((item) => (
              <Link
                className="border-border group hover:border-brand-teal-dark focus-visible:outline-brand-teal-dark block rounded-lg border bg-white p-5 no-underline shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 lg:p-6"
                href={item.href}
                key={item.href}
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-brand-navy text-base font-bold lg:text-lg">
                    {item.title}
                  </h3>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="text-brand-teal-dark shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    size={20}
                  />
                </div>
                <p className="text-brand-gray mt-2 text-sm leading-6">
                  {item.description}
                </p>
                <span className="text-brand-teal-dark mt-4 inline-block text-sm font-semibold">
                  Découvrir cette expertise
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="founder-qualifications-title"
        className="bg-[#F4F8FA] py-12 lg:py-16"
      >
        <Container>
          <Eyebrow>{qualifications.eyebrow}</Eyebrow>
          <h2
            className="text-brand-navy mt-2 text-2xl font-bold tracking-tight lg:text-3xl"
            id="founder-qualifications-title"
          >
            {qualifications.title}
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {qualifications.items.map((item) => (
              <article
                className="border-border rounded-lg border bg-white p-5"
                key={item.acronym}
              >
                <p className="text-brand-teal-dark text-sm font-bold">
                  {item.year}
                </p>
                <h3 className="text-brand-navy mt-2 text-xl font-extrabold">
                  {item.acronym}
                </h3>
                <p className="text-brand-navy mt-2 text-sm leading-6 font-semibold">
                  {item.name}
                </p>
                <p className="text-brand-gray mt-2 text-xs leading-5">
                  {item.institution}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="founder-approach-title"
        className="bg-white py-12 lg:py-16"
      >
        <Container>
          <div className="max-w-3xl">
            <Eyebrow>{approach.eyebrow}</Eyebrow>
            <h2
              className="text-brand-navy mt-2 text-2xl font-bold tracking-tight lg:text-3xl"
              id="founder-approach-title"
            >
              {approach.title}
            </h2>
            <div className="text-brand-gray mt-5 space-y-4 text-sm leading-7 lg:text-base">
              {approach.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section
        aria-labelledby="founder-contact-title"
        className="bg-brand-navy py-12 text-white lg:py-16"
      >
        <Container>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <Eyebrow tone="inverse">{contact.eyebrow}</Eyebrow>
              <h2
                className="mt-2 text-2xl font-bold tracking-tight text-white lg:text-3xl"
                id="founder-contact-title"
              >
                {contact.title}
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/90">
                {contact.description}
              </p>
            </div>
            <Link
              className="text-brand-navy inline-flex shrink-0 items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-bold no-underline transition-colors hover:bg-[#E9F4F5]"
              href={contact.action.href}
            >
              {contact.action.label} <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <Link
            className="mt-6 inline-block text-sm text-white underline-offset-4 hover:text-white/80"
            href={contact.back.href}
          >
            {contact.back.label}
          </Link>
        </Container>
      </section>
    </>
  );
}
