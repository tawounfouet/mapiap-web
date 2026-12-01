import type { Metadata } from "next";

import { Section } from "@/components/layout/section";
import { Container } from "@/components/ui/container";
import { Heading } from "@/components/ui/heading";
import { Link } from "@/components/ui/link";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Accessibilité",
  description:
    "Démarche d'accessibilité du site MAPIAP Audit & Conseils, état des vérifications et moyens de signaler une difficulté.",
  robots: {
    index: false,
    follow: true,
  },
};

const contents = [
  { id: "accessibilite-etat", label: "État de conformité" },
  { id: "accessibilite-actions", label: "Améliorations techniques" },
  { id: "accessibilite-audit", label: "Évaluation et audit" },
  { id: "accessibilite-contact", label: "Signaler une difficulté" },
  { id: "accessibilite-recours", label: "Voies de recours" },
] as const;

export default function AccessibilitePage() {
  return (
    <Section className="bg-surface-muted" spacing="lg">
      <Container size="reading">
        <p className="text-brand-teal-dark mb-3 text-xs font-bold tracking-[0.16em] uppercase">
          Informations pratiques
        </p>
        <Heading as="h1" size="xl">
          Accessibilité
        </Heading>
        <p className="text-brand-gray mt-5 text-base leading-7">
          {siteConfig.name} souhaite faciliter l’accès à ses contenus et à ses
          services numériques. Cette page présente les dispositions connues du
          site, l’état de leurs vérifications et les moyens de nous signaler une
          difficulté d’accès.
        </p>

        <div
          className="border-border mt-7 rounded-xl border bg-white p-5 text-sm leading-6"
          data-release-blocker="RC-014"
        >
          <p className="text-brand-navy font-semibold">
            Déclaration préparatoire - audit RGAA à réaliser
          </p>
          <p className="text-brand-gray mt-2">
            Aucun audit complet de conformité au Référentiel général
            d’amélioration de l’accessibilité (RGAA) n’a été documenté pour
            MAPIAP. Nous ne publions donc ni taux de conformité, ni résultats de
            tests de lecteur d’écran non réalisés. La déclaration définitive
            sera établie sur la base de vérifications effectives.
          </p>
        </div>

        <nav
          aria-label="Sommaire de la page Accessibilité"
          className="border-border mt-7 rounded-xl border bg-white p-5 sm:p-6"
        >
          <h2 className="text-brand-navy text-lg font-bold">Dans cette page</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {contents.map((item) => (
              <li key={item.id}>
                <a
                  className="text-brand-teal-dark text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                  href={"#" + item.id}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="border-border mt-7 space-y-9 rounded-2xl border bg-white p-5 sm:p-8 lg:p-10">
          <section aria-labelledby="accessibilite-etat" className="space-y-3">
            <h2
              className="text-brand-navy text-xl font-extrabold"
              id="accessibilite-etat"
            >
              État de conformité
            </h2>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              L’évaluation complète de la conformité du site au RGAA reste à
              réaliser. En l’absence d’un audit documenté, son niveau de
              conformité ne peut pas être attesté. La présente page ne doit pas
              être interprétée comme une déclaration de conformité.
            </p>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              Le statut officiel à publier, si MAPIAP relève du dispositif
              applicable, ainsi que les éventuelles non-conformités seront
              déterminés à partir de cette évaluation.
            </p>
          </section>

          <section
            aria-labelledby="accessibilite-actions"
            className="space-y-3"
          >
            <h2
              className="text-brand-navy text-xl font-extrabold"
              id="accessibilite-actions"
            >
              Améliorations techniques et navigation
            </h2>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              La version actuelle du site intègre des dispositions destinées à
              faciliter la navigation, notamment un lien d’évitement vers le
              contenu principal, des titres structurés, des libellés de
              formulaires et des descriptions textuelles pour les photographies
              éditoriales. Leur présence ne garantit pas, à elle seule, une
              conformité RGAA.
            </p>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              Le site est développé avec HTML, CSS, JavaScript et Next.js. Des
              vérifications complémentaires restent nécessaires pour la
              navigation clavier, le contraste, le zoom, les messages d’erreur
              et l’utilisation avec des technologies d’assistance.
            </p>
          </section>

          <section aria-labelledby="accessibilite-audit" className="space-y-3">
            <h2
              className="text-brand-navy text-xl font-extrabold"
              id="accessibilite-audit"
            >
              Évaluation et audit
            </h2>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              Aucun résultat d’audit RGAA complet, échantillon de pages
              auditées, date de déclaration ou liste de dérogations n’est
              disponible à ce stade. Ces informations ne seront ajoutées
              qu’après une évaluation effective, selon le référentiel
              applicable.
            </p>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              Pour comprendre la méthodologie, vous pouvez consulter le{" "}
              <a
                className="text-brand-teal-dark underline underline-offset-4"
                href="https://accessibilite.numerique.gouv.fr/"
              >
                référentiel officiel d’amélioration de l’accessibilité
              </a>
              .
            </p>
          </section>

          <section
            aria-labelledby="accessibilite-contact"
            className="space-y-3"
          >
            <h2
              className="text-brand-navy text-xl font-extrabold"
              id="accessibilite-contact"
            >
              Retour d’information et contact
            </h2>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              Vous ne parvenez pas à consulter une information ou à utiliser une
              fonctionnalité ? Vous pouvez décrire la difficulté via la{" "}
              <Link href="/contact">page Contact</Link> et demander une
              alternative accessible au contenu concerné.
            </p>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              Un contact électronique dédié à l’accessibilité reste à confirmer.
              Une demande peut également être adressée par courrier à{" "}
              {siteConfig.name}, {siteConfig.legal.registeredOffice}.
            </p>
          </section>

          <section
            aria-labelledby="accessibilite-recours"
            className="space-y-3"
          >
            <h2
              className="text-brand-navy text-xl font-extrabold"
              id="accessibilite-recours"
            >
              Voies de recours
            </h2>
            <p className="text-brand-gray text-sm leading-7 sm:text-base">
              Si vous avez signalé une difficulté d’accès à un contenu et n’avez
              pas reçu de réponse satisfaisante, vous pouvez consulter les voies
              de recours et saisir le Défenseur des droits lorsque la procédure
              correspond à votre situation.
            </p>
            <ul className="text-brand-gray list-disc space-y-2 pl-5 text-sm leading-7 sm:text-base">
              <li>
                <a
                  className="text-brand-teal-dark underline underline-offset-4"
                  href="https://formulaire.defenseurdesdroits.fr/"
                >
                  Contacter le Défenseur des droits
                </a>
              </li>
              <li>
                <a
                  className="text-brand-teal-dark underline underline-offset-4"
                  href="https://www.defenseurdesdroits.fr/"
                >
                  Informations sur les recours et les délégués
                </a>
              </li>
            </ul>
          </section>
        </article>

        <p className="text-brand-gray mt-6 text-xs leading-6">
          Version de travail du 30 novembre 2026. Vérification d’accessibilité
          et déclaration définitive en attente (RC-014).
        </p>
      </Container>
    </Section>
  );
}
