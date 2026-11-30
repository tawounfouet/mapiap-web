import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Informations sur les demandes de contact, les données personnelles et la mesure d’audience de MAPIAP Audit & Conseils.",
  robots: {
    index: false,
    follow: false,
  },
};

function PrivacyTopic({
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

const privacySections = [
  { id: "privacy-controller", label: "Responsable du traitement" },
  { id: "privacy-data", label: "Données recueillies" },
  { id: "privacy-purpose", label: "Finalités et base juridique" },
  { id: "privacy-recipients", label: "Destinataires" },
  { id: "privacy-retention", label: "Conservation" },
  { id: "privacy-analytics", label: "Audience et traceurs" },
  { id: "privacy-hosting", label: "Hébergement et sécurité" },
  { id: "privacy-rights", label: "Vos droits" },
  { id: "privacy-updates", label: "Évolutions" },
] as const;

export default function PolitiqueConfidentialitePage() {
  const { legal } = siteConfig;

  return (
    <Section className="bg-surface-muted" spacing="lg">
      <Container size="reading">
        <p className="text-brand-teal-dark mb-3 text-xs font-bold tracking-[0.16em] uppercase">
          Protection des données
        </p>
        <Heading as="h1" size="xl">
          Politique de confidentialité
        </Heading>
        <p className="text-brand-gray mt-5 text-base leading-7">
          Cette page explique quelles données le site MAPIAP peut recueillir,
          pourquoi elles sont utiles et comment vous pouvez exercer vos droits.
        </p>

        <nav
          aria-label="Sommaire de la politique de confidentialité"
          className="border-border mt-7 rounded-xl border bg-white p-5 sm:p-6"
        >
          <h2 className="text-brand-navy text-lg font-bold">
            Dans cette politique
          </h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {privacySections.map((section) => (
              <li key={section.id}>
                <a
                  className="text-brand-teal-dark text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  href={"#" + section.id}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div
          className="border-border mt-7 rounded-xl border bg-white p-5 text-sm leading-6"
          data-release-blocker="RC-013"
        >
          <p className="text-brand-navy font-semibold">
            Document préparatoire - validation du cabinet en attente
          </p>
          <p className="text-brand-gray mt-2">
            Cette version décrit le fonctionnement technique connu du site. Le
            canal de réception en production, les durées de conservation, les
            sous-traitants, les éventuels transferts et la base juridique
            définitive doivent encore être confirmés avant publication.
          </p>
        </div>

        <div className="border-border mt-7 space-y-9 rounded-2xl border bg-white p-5 sm:p-8 lg:p-10">
          <PrivacyTopic
            id="privacy-controller"
            title="1. Responsable du traitement"
          >
            <p>
              Les données recueillies pour les demandes adressées au cabinet
              relèvent de{" "}
              <strong className="text-brand-navy">{siteConfig.name}</strong>,{" "}
              {legal.legalForm}, dont le siège est situé au{" "}
              {legal.registeredOffice}.
            </p>
            <p>
              La désignation d’un interlocuteur électronique dédié à la
              confidentialité est en attente de confirmation. Les informations
              sur l’éditeur figurent dans les{" "}
              <Link href="/mentions-legales">mentions légales</Link>.
            </p>
          </PrivacyTopic>

          <PrivacyTopic id="privacy-data" title="2. Données recueillies">
            <p>
              Le <Link href="/contact">formulaire de contact</Link> demande :
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Le nom complet et l’adresse email (obligatoires pour traiter et
                répondre à la demande).
              </li>
              <li>
                Le contenu de la demande (obligatoire, 20 caractères minimum).
              </li>
              <li>
                Le nom de l’organisation et le numéro de téléphone
                (facultatifs).
              </li>
              <li>
                La confirmation de prise en compte de l’usage des données pour
                répondre à la demande.
              </li>
            </ul>
            <p>
              Sans les champs obligatoires, la demande ne peut pas être traitée
              par le formulaire. Nous vous recommandons de ne communiquer ni mot
              de passe, ni donnée sensible, ni pièce confidentielle lors du
              premier contact.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-purpose"
            title="3. Finalité et base juridique"
          >
            <p>
              Les informations de contact sont destinées à examiner votre
              demande professionnelle, à vous répondre et, selon son objet, à
              préparer un premier échange relatif aux prestations du cabinet. Le
              code actuel du formulaire ne prévoit pas d’inscription automatique
              à une newsletter ou de prospection publicitaire.
            </p>
            <p>
              <strong className="text-brand-navy">
                Base juridique à confirmer :
              </strong>{" "}
              les mesures précontractuelles prises à votre demande peuvent être
              pertinentes lorsqu’un échange vise une prestation. L’intérêt
              légitime de répondre à une sollicitation professionnelle peut
              s’appliquer dans d’autres cas. Le fondement retenu, par finalité,
              doit être validé avant publication officielle.
            </p>
            <p>
              La case obligatoire du formulaire confirme l’utilisation des
              informations pour la réponse ; elle ne vaut pas acceptation d’une
              prospection distincte ni du suivi statistique facultatif.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-recipients"
            title="4. Destinataires et fonctionnement de l’envoi"
          >
            <p>
              Lorsqu’un service de réception est configuré, le formulaire
              transmet au serveur de réception les champs validés (nom, email,
              organisation et téléphone si renseignés, message, date d’envoi).
              Le formulaire ne crée pas directement de fichier client ni de base
              de données de contacts dans le code examiné.
            </p>
            <p>
              Le service destinataire, les personnes habilitées à consulter les
              demandes et les éventuels prestataires techniques devront être
              confirmés. Tant que le transport du formulaire n’est pas
              configuré, l’interface indique que la demande n’a pas été
              transmise.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-retention"
            title="5. Durées de conservation"
          >
            <p>
              La durée de conservation des messages et des informations reçues
              n’a pas encore été arrêtée par MAPIAP. Elle devra être déterminée
              en fonction de la finalité du contact, du suivi commercial
              éventuel et des obligations applicables. Aucune durée fixe n’est
              présentée ici comme acquise.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-analytics"
            title="6. Mesure d’audience et traceurs"
          >
            <p>
              Par défaut, la mesure d’audience facultative est désactivée.
              Elle ne peut être activée qu’après validation de sa finalité,
              du destinataire et de sa configuration par le cabinet. Si ce
              dispositif est autorisé, un bandeau permet de choisir
              « Tout refuser », « Tout accepter » ou « Personnaliser mes choix »
              avant toute collecte facultative.
            </p>
            <p>
              Après acceptation, le dispositif prévu peut transmettre les pages
              consultées, des horodatages et des mesures techniques de
              performance (« Web Vitals »), sans reprendre les champs renseignés
              dans le formulaire de contact. Le choix, son horodatage, sa version et sa date d’expiration
              sont conservés dans le stockage local du navigateur pendant
              six mois, sous la clé{" "}
              <code className="text-xs break-all">
                mapiap.analytics-consent.v2
              </code>
              . Aucun choix ancien ou expiré ne vaut consentement.
              Lorsque le dispositif est activé, vous pouvez refuser,
              accepter ou retirer votre accord à tout moment par le lien
              « Gérer les cookies » présent en pied de page. Ce stockage
              local ne constitue pas, à lui seul, un registre central de
              preuve du consentement.
            </p>
            <p>
              Les outils de mesure d’audience, leur destinataire et leurs
              éventuelles durées de conservation restent à confirmer pour le
              fonctionnement final. Les traceurs non nécessaires, s’ils sont
              ajoutés, devront respecter les règles applicables de consentement
              préalable.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-hosting"
            title="7. Hébergement, sécurité et transferts"
          >
            <p>
              Le site utilise actuellement des déploiements de prévisualisation
              sur Vercel. L’identité de l’hébergeur contractuel en production,
              les sous-traitants, l’emplacement de stockage des données et les
              transferts éventuels hors de l’Espace économique européen doivent
              être vérifiés avant publication.
            </p>
            <p>
              L’application valide les données saisies côté serveur et prévoit
              une transmission chiffrée HTTPS vers le service de réception
              configuré. Ces mesures n’exonèrent pas le cabinet de contrôler la
              sécurité réelle des services et des accès en production.
            </p>
          </PrivacyTopic>

          <PrivacyTopic id="privacy-rights" title="8. Vos droits">
            <p>
              Sous les conditions prévues par le RGPD, vous pouvez demander
              l’accès à vos données, leur rectification, leur effacement, la
              limitation de leur traitement, ainsi que vous opposer à certains
              traitements. La portabilité peut s’appliquer dans les cas prévus
              par les textes.
            </p>
            <p>
              En attendant la validation d’un contact électronique dédié,
              adressez votre demande par courrier à{" "}
              <strong className="text-brand-navy">
                {siteConfig.name}, {legal.registeredOffice}
              </strong>
              . La possibilité d’exercer ces droits par voie électronique sera
              précisée dans la version définitive.
            </p>
            <p>
              Vous disposez également du droit d’introduire une réclamation
              auprès de la{" "}
              <a
                className="text-brand-teal-dark underline underline-offset-4"
                href="https://www.cnil.fr/fr/adresser-une-plainte"
              >
                Commission nationale de l’informatique et des libertés (CNIL)
              </a>
              .
            </p>
          </PrivacyTopic>

          <div
            aria-label="Principaux droits des personnes"
            className="grid gap-3 sm:grid-cols-2"
          >
            {[
              {
                title: "Droit d’accès",
                detail:
                  "Savoir quelles données personnelles sont traitées et en obtenir une copie dans les conditions prévues.",
              },
              {
                title: "Droit de rectification",
                detail: "Faire corriger une donnée inexacte ou incomplète.",
              },
              {
                title: "Droit à l’effacement",
                detail:
                  "Demander la suppression de données lorsque les conditions légales sont réunies.",
              },
              {
                title: "Droit d’opposition",
                detail:
                  "S’opposer à certains traitements, sous réserve des exceptions applicables.",
              },
            ].map(({ title, detail }) => (
              <div
                className="border-border rounded-xl border bg-white p-4"
                key={title}
              >
                <h3 className="text-brand-navy text-sm font-bold">{title}</h3>
                <p className="text-brand-gray mt-2 text-sm leading-6">
                  {detail}
                </p>
              </div>
            ))}
          </div>

          <PrivacyTopic
            id="privacy-updates"
            title="9. Évolutions de cette politique"
          >
            <p>
              Cette politique sera adaptée après validation des prestataires,
              des durées et des responsabilités de traitement, puis mise à jour
              en cas de changement matériel du fonctionnement du site.
            </p>
          </PrivacyTopic>
        </div>

        <p className="text-brand-gray mt-6 text-xs leading-6">
          Version de travail du 30 novembre 2026. Contrôle de publication RC-013
          non clôturé.
        </p>
      </Container>
    </Section>
  );
}
