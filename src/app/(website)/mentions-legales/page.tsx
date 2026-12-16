import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Éditeur du site, publication, hébergement et informations professionnelles de MAPIAP Audit & Conseils.",
  robots: {
    index: false,
    follow: false,
  },
};

function LegalTopic({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2
        className="text-brand-navy text-xl font-extrabold tracking-tight"
        id={id}
      >
        {title}
      </h2>
      <div className="text-brand-gray space-y-3 text-sm leading-7 sm:text-base">
        {children}
      </div>
    </section>
  );
}

export default function MentionsLegalesPage() {
  const { legal } = siteConfig;

  const editorDetails = [
    ["Dénomination", siteConfig.name],
    ["Sigle", legal.acronym],
    ["Forme juridique", legal.legalForm],
    ["Capital social", legal.shareCapital],
    ["Immatriculation", legal.registration],
    ["SIREN", legal.siren],
    ["SIRET du siège", legal.siret],
    ["Siège social", legal.registeredOffice],
    ["Activité déclarée", legal.activity],
    ["Code APE", legal.apeCode],
    ["Domaine prévu", legal.domain],
  ] as const;

  return (
    <Section className="bg-surface-muted" spacing="lg">
      <Container size="reading">
        <p className="text-brand-teal-dark mb-3 text-xs font-bold tracking-[0.16em] uppercase">
          Informations juridiques
        </p>
        <Heading as="h1" size="xl">
          Mentions légales
        </Heading>
        <p className="text-brand-gray mt-5 text-base leading-7">
          Identité de l’éditeur, informations relatives au site et éléments
          nécessaires à la transparence envers ses visiteurs.
        </p>

        <div className="border-border mt-7 space-y-9 rounded-2xl border bg-white p-5 sm:p-8 lg:p-10">
          <LegalTopic id="legal-editor" title="1. Éditeur du site">
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[minmax(9rem,12rem)_minmax(0,1fr)]">
              {editorDetails.map(([label, value]) => (
                <div
                  className="border-border/70 grid gap-1 border-b pb-3 last:border-0 last:pb-0 sm:col-span-2 sm:grid-cols-subgrid"
                  key={label}
                >
                  <dt className="text-brand-navy font-semibold">{label}</dt>
                  <dd className="min-w-0 break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </LegalTopic>

          <LegalTopic id="legal-management" title="2. Direction et publication">
            <p>
              <strong className="text-brand-navy">Gérant :</strong>{" "}
              {legal.manager}.
            </p>
            <p>
              <strong className="text-brand-navy">
                Directeur de la publication :
              </strong>{" "}
              {legal.manager}, gérant du cabinet.
            </p>
          </LegalTopic>

          <LegalTopic id="legal-contact" title="3. Contact de l’éditeur">
            <p>
              Le cabinet peut être contacté au siège social indiqué ci-dessus ou
              depuis la <Link href="/contact">page Contact</Link>.
            </p>
          </LegalTopic>

          <LegalTopic id="legal-hosting" title="4. Hébergement">
            <p>
              <strong className="text-brand-navy">
                Hébergeur de production :
              </strong>{" "}
              Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723,
              États-Unis. Téléphone publié par l’hébergeur : +1 559 288 7060.
            </p>
          </LegalTopic>

          <LegalTopic
            id="legal-profession"
            title="5. Activité réglementée et informations professionnelles"
          >
            <p>
              Le cabinet exerce la profession d’expert-comptable en France.
              MAPIAP Audit &amp; Conseils et Yves Kenmegne Tchamo figurent dans
              l’
              <a
                className="underline"
                href="https://annuaire.experts-comptables.org/expert-comptable/41057-mapiap-audit-conseils-paris-75007"
              >
                annuaire de l’Ordre des experts-comptables
              </a>
              .
            </p>
          </LegalTopic>

          <LegalTopic id="legal-ip" title="6. Propriété intellectuelle">
            <p>
              Les textes, signes distinctifs, créations graphiques et
              photographies présentés sur ce site peuvent être protégés par des
              droits de propriété intellectuelle. Leur réutilisation demeure
              soumise aux droits des titulaires concernés.
            </p>
          </LegalTopic>

          <LegalTopic id="legal-links" title="7. Liens vers des sites tiers">
            <p>
              Certains contenus peuvent renvoyer vers des sites externes. Leurs
              éditeurs sont responsables de leurs propres contenus et conditions
              de consultation.
            </p>
          </LegalTopic>

          <LegalTopic id="legal-privacy" title="8. Protection des données">
            <p>
              Les informations relatives au traitement des demandes de contact,
              à vos droits et aux éventuels outils de mesure d’audience figurent
              dans notre{" "}
              <Link href="/politique-de-confidentialite">
                politique de confidentialité
              </Link>
              .
            </p>
          </LegalTopic>
        </div>

        <p className="text-brand-gray mt-6 text-xs leading-6">
          Dernière mise à jour le 15 décembre 2026.
        </p>
      </Container>
    </Section>
  );
}
