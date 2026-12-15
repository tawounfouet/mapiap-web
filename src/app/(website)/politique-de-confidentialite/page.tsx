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
              Les coordonnées pour exercer vos droits figurent à la section 8.
              Les informations sur l’éditeur figurent dans les{" "}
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
              Le traitement s’appuie sur les mesures précontractuelles prises à
              votre demande lorsque votre message concerne une prestation, ou
              sur l’intérêt légitime du cabinet à traiter les autres
              sollicitations professionnelles qui lui sont adressées.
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
              Lorsque le formulaire est activé, la demande validée est
              enregistrée dans la base Neon du cabinet, avec sa référence et sa
              date de dépôt. Les personnes habilitées peuvent consulter le
              message dans l’espace d’administration.
            </p>
            <p>
              Lorsque les notifications sont activées, Resend envoie un accusé
              de réception à l’adresse indiquée dans le formulaire et une
              notification à l’adresse de réception désignée par le cabinet.
              Cette notification comprend les champs renseignés, le message et
              un lien vers la demande, accessible après connexion à un compte
              habilité. Une copie est donc conservée dans la messagerie du
              cabinet.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-retention"
            title="5. Durées de conservation"
          >
            <p>
              La durée de conservation des messages et des informations reçues
              par ce formulaire est de cinq ans au maximum à compter de la
              réception de la demande.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-analytics"
            title="6. Mesure d’audience et traceurs"
          >
            <p>
              Par défaut, la mesure d’audience facultative est désactivée. Elle
              ne peut être activée qu’après validation de sa finalité, du
              destinataire et de sa configuration par le cabinet. Si ce
              dispositif est autorisé, un bandeau permet de choisir « Tout
              refuser », « Tout accepter » ou « Personnaliser mes choix » avant
              toute collecte facultative.
            </p>
            <p>
              Après acceptation, le dispositif prévu peut transmettre les pages
              consultées, des horodatages et des mesures techniques de
              performance (« Web Vitals »), sans reprendre les champs renseignés
              dans le formulaire de contact. Le choix, son horodatage, sa
              version et sa date d’expiration sont conservés dans le stockage
              local du navigateur pendant six mois, sous la clé{" "}
              <code className="text-xs break-all">
                mapiap.analytics-consent.v2
              </code>
              . Aucun choix ancien ou expiré ne vaut consentement. Lorsque le
              dispositif est activé, vous pouvez refuser, accepter ou retirer
              votre accord à tout moment par le lien « Gérer les cookies »
              présent en pied de page. Ce stockage local ne constitue pas, à lui
              seul, un registre central de preuve du consentement.
            </p>
            <p>
              La mesure d’audience facultative est désactivée pour cette mise en
              service.
            </p>
          </PrivacyTopic>

          <PrivacyTopic
            id="privacy-hosting"
            title="7. Hébergement, sécurité et transferts"
          >
            <p>
              Le site est hébergé sur Vercel. Les demandes sont stockées dans la
              base Neon configurée dans l’Union européenne et les emails de
              suivi sont acheminés par Resend. Certains prestataires techniques
              peuvent traiter des données en dehors de l’Espace économique
              européen. Vous pouvez demander au cabinet des informations sur les
              garanties applicables à ces transferts.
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
              Pour exercer vos droits, utilisez le{" "}
              <Link href="/contact">formulaire de contact</Link> en précisant
              l’objet de votre demande, ou écrivez à{" "}
              <strong className="text-brand-navy">
                {siteConfig.name}, {legal.registeredOffice}
              </strong>
              .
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
              Cette politique est mise à jour lorsque le fonctionnement du site
              ou le traitement des données évolue.
            </p>
          </PrivacyTopic>
        </div>

        <p className="text-brand-gray mt-6 text-xs leading-6">
          Dernière mise à jour le 15 décembre 2026.
        </p>
      </Container>
    </Section>
  );
}
