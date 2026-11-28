import {
  ArrowUpRight,
  ClipboardList,
  LockKeyhole,
  MessageSquareText,
} from "lucide-react";

import { ContactForm } from "@/components/forms/contact-form";
import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { Text } from "@/components/ui/text";
import type { ContactPageContent } from "@/types/content";

export interface ContactFormSectionProps {
  content: Pick<
    ContactPageContent,
    | "formTitle"
    | "formDescription"
    | "directContactTitle"
    | "directContactDescription"
  >;
}

export function ContactFormSection({ content }: ContactFormSectionProps) {
  return (
    <Section
      aria-labelledby="contact-form-title"
      className="bg-surface-muted"
      spacing="lg"
    >
      <Container>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.75fr)] lg:gap-10">
          <div className="border-border rounded-xl border bg-white p-5 shadow-sm sm:p-8 lg:p-10">
            <div className="mb-9">
              <div className="text-brand-teal-dark mb-4 flex items-center gap-2 text-sm font-semibold tracking-widest uppercase">
                <MessageSquareText aria-hidden size={19} />
                Formulaire de contact
              </div>
              <Heading as="h2" id="contact-form-title" size="lg">
                {content.formTitle}
              </Heading>
              <Text className="mt-4 max-w-2xl" tone="muted">
                {content.formDescription}
              </Text>
            </div>
            <ContactForm />
          </div>

          <aside
            aria-label="Informations avant de nous contacter"
            className="space-y-5"
          >
            <div className="bg-brand-navy relative overflow-hidden rounded-xl p-7 text-white shadow-sm sm:p-8">
              <div className="bg-brand-teal mb-5 flex size-12 items-center justify-center rounded-lg">
                <ClipboardList aria-hidden size={24} />
              </div>
              <Heading as="h2" className="text-white" size="sm">
                Préparer votre échange
              </Heading>
              <Text className="mt-4 text-white/85" size="sm">
                Pour comprendre votre besoin, quelques informations suffisent :
              </Text>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-white/90">
                <li className="flex items-start gap-3">
                  <span aria-hidden className="text-brand-cyan font-bold">
                    01
                  </span>
                  Votre activité et votre organisation
                </li>
                <li className="flex items-start gap-3">
                  <span aria-hidden className="text-brand-cyan font-bold">
                    02
                  </span>
                  Le sujet sur lequel vous souhaitez être accompagné
                </li>
                <li className="flex items-start gap-3">
                  <span aria-hidden className="text-brand-cyan font-bold">
                    03
                  </span>
                  Les éléments de contexte utiles à un premier échange
                </li>
              </ul>
            </div>

            <div className="border-border rounded-xl border bg-white p-6 sm:p-7">
              <Heading as="h2" size="sm">
                {content.directContactTitle}
              </Heading>
              <Text className="mt-4" size="sm" tone="muted">
                {content.directContactDescription}
              </Text>
            </div>

            <div className="border-border rounded-xl border bg-white p-6 sm:p-7">
              <div className="text-brand-teal-dark flex items-center gap-2">
                <LockKeyhole aria-hidden size={20} />
                <span className="text-sm font-bold">Vos informations</span>
              </div>
              <Text className="mt-3" size="sm" tone="muted">
                N’envoyez pas de mots de passe, de justificatifs personnels ou
                de documents confidentiels dans ce premier message.
              </Text>
              <Link
                className="text-brand-teal-dark mt-4 inline-flex gap-2 text-sm"
                href="/politique-de-confidentialite"
                variant="standalone"
              >
                Consulter la page de confidentialité
                <ArrowUpRight aria-hidden size={15} />
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </Section>
  );
}
