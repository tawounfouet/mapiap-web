import { Gauge, Gem, Sparkles } from "lucide-react";

import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { CabinetPillarsContent } from "@/types/content";

export interface BrandPillarsSectionProps {
  content: CabinetPillarsContent;
}

const pillarIcons = [Gem, Sparkles, Gauge] as const;

export function BrandPillarsSection({ content }: BrandPillarsSectionProps) {
  return (
    <section
      aria-labelledby="cabinet-pillars-title"
      className="bg-surface-muted py-10 lg:py-14"
    >
      <Container>
        <div className="max-w-3xl">
          {content.eyebrow ? <Eyebrow>{content.eyebrow}</Eyebrow> : null}
          <h2
            className="text-brand-navy text-2xl leading-[1.18] font-extrabold tracking-tight lg:text-[1.75rem]"
            id="cabinet-pillars-title"
          >
            {content.title}
          </h2>

          {content.description ? (
            <p className="text-brand-gray mt-3 max-w-2xl text-sm leading-7 lg:text-base">
              {content.description}
            </p>
          ) : null}
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-3 lg:gap-5">
          {content.items.map((item, index) => {
            const Icon = pillarIcons[index] ?? Gem;

            return (
              <article
                className="group border-border bg-surface flex h-full flex-col rounded-2xl border p-6 shadow-[0_6px_22px_-14px_rgba(1,50,75,0.22)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-brand-teal-dark/40 hover:shadow-[0_16px_34px_-19px_rgba(1,50,75,0.24)] motion-reduce:transform-none motion-reduce:transition-none md:p-5 lg:min-h-60 lg:p-7"
                key={item.title}
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="text-brand-teal-dark flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E8F5F4] ring-1 ring-brand-teal-dark/10">
                    <Icon aria-hidden="true" size={23} strokeWidth={1.7} />
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-brand-gray mt-1 text-xs font-semibold tracking-[0.13em] tabular-nums"
                  >
                    {String(index + 1).padStart(2, "0")} / 03
                  </span>
                </div>

                <div className="mt-7">
                  <h3 className="text-brand-navy text-xl leading-snug font-extrabold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="text-brand-gray mt-2.5 text-sm leading-7 lg:text-[0.95rem]">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
