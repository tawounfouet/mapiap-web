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

        <div
          className="border-border mt-7 rounded-xl border bg-white p-5 text-sm leading-6"
          data-release-blocker="RC-012"
        >
          <p className="text-brand-navy font-semibold">
            Version de travail - validation juridique en attente
          </p>
          <p className="text-brand-gray mt-2">
            Les renseignements d’entreprise ci-dessous proviennent du
            référentiel RCS/RNE utilisé pour MAPIAP (25 octobre 2026). Certaines
            mentions obligatoires doivent encore être confirmées avant
            publication officielle.
          </p>
        </div>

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
              identité et désignation à confirmer par le cabinet. La qualité de
              gérant ne vaut pas, à elle seule, validation éditoriale de cette
              mention.
            </p>
          </LegalTopic>

          <LegalTopic id="legal-contact" title="3. Contact de l’éditeur">
            <p>
              Les coordonnées professionnelles publiques (adresse électronique
              et téléphone de contact) restent à confirmer par MAPIAP. Elles ne
              sont pas remplacées par les coordonnées personnelles de son
              dirigeant.
            </p>
            <p>
              Pour une demande générale, consultez la{" "}
              <Link href="/contact">page Contact</Link>. Le fonctionnement
              effectif de l’envoi sera confirmé avant l’ouverture officielle.
            </p>
          </LegalTopic>

          <LegalTopic id="legal-hosting" title="4. Hébergement">
            <p>
              Les prévisualisations du site MAPIAP sont actuellement déployées
              via Vercel. Cela ne constitue pas encore la validation de
              l’hébergement du site public définitif.
            </p>
            <p>
              <strong className="text-brand-navy">
                Hébergeur de production :
              </strong>{" "}
              dénomination sociale, adresse et numéro de téléphone à confirmer
              après le choix définitif de l’hébergement et de son entité
              contractuelle.
            </p>
          </LegalTopic>

          <LegalTopic
            id="legal-profession"
            title="5. Activité réglementée et informations professionnelles"
          >
            <p>
              L’activité déclarée de la société est l’exercice de la profession
              d’expert-comptable. Les mentions propres à l’exercice d’une
              profession réglementée doivent être vérifiées sur justificatifs
              avant la publication définitive.
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Confirmation des titres professionnels effectivement détenus et
                utilisés.
              </li>
              <li>
                Inscription et références au tableau de l’Ordre compétent.
              </li>
              <li>
                État dans lequel le titre a été octroyé et règles
                professionnelles applicables.
              </li>
              <li>
                Mentions propres au commissariat aux comptes, uniquement si
                cette activité est confirmée et exercée dans le périmètre
                concerné.
              </li>
              <li>
                Informations relatives aux assurances professionnelles, si elles
                doivent être publiées.
              </li>
            </ul>
          </LegalTopic>

          <LegalTopic id="legal-ip" title="6. Propriété intellectuelle">
            <p>
              Les textes, signes distinctifs, créations graphiques et
              photographies présentés sur ce site peuvent être protégés par des
              droits de propriété intellectuelle. Leur réutilisation demeure
              soumise aux droits des titulaires concernés.
            </p>
            <p>
              Les autorisations de publication du portrait professionnel et les
              crédits des photographies et illustrations tierces sont en cours
              de vérification avant la mise en ligne officielle.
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
          Texte préparatoire du 30 novembre 2026. La validation des informations
          manquantes relève du contrôle RC-012 avant publication.
        </p>
      </Container>
    </Section>
  );
}
