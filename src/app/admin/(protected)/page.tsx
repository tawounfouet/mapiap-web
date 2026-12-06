import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { getAdminAccess } from "@/lib/auth/authorization";
import {
  hasAdminPermission,
  type AdminPermission,
} from "@/lib/auth/permissions";

export const metadata: Metadata = {
  title: "Tableau de bord - Administration MAPIAP",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const modules: readonly {
  label: string;
  description: string;
  href?: string;
  permission?: AdminPermission;
}[] = [
  {
    label: "Actualités",
    description:
      "Articles, brouillons, prévisualisation et circuit de validation.",
    href: "/admin/actualites",
    permission: "articles.read",
  },
  {
    label: "Messages",
    description:
      "Toutes les demandes du site, priorités et suivi des traitements.",
    href: "/admin/messages",
    permission: "contacts.read",
  },
  {
    label: "Médiathèque",
    description: "Médias du cabinet et documents autorisés.",
    href: "/admin/medias",
    permission: "media.read",
  },
  {
    label: "Pages",
    description: "Contenus institutionnels et informations du cabinet.",
  },
  {
    label: "Utilisateurs",
    description: "Identités, habilitations et historique des accès.",
  },
  {
    label: "Paramètres",
    description: "Configuration générale et publication.",
  },
];

export default async function AdminDashboard() {
  const access = await getAdminAccess("dashboard.read");
  if (access.status === "unauthenticated") redirect("/admin/connexion");
  if (access.status === "forbidden") redirect("/admin/acces-refuse");
  if (access.status !== "authorized") redirect("/admin/indisponible");

  return (
    <>
      <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
        Espace sécurisé
      </p>
      <h1 className="text-brand-navy mt-2 text-3xl font-semibold">
        Tableau de bord
      </h1>
      <p className="text-brand-gray mt-2 leading-7">
        Suivez les demandes reçues, vos articles et les médias depuis un espace
        unique. Chaque rubrique vérifie les habilitations côté serveur.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map((module) => {
          const allowed = module.permission
            ? hasAdminPermission(access.roles, module.permission)
            : false;
          return (
            <section
              className="border-border rounded-lg border bg-white p-6"
              key={module.label}
            >
              <h2 className="text-brand-navy text-lg font-semibold">
                {module.label}
              </h2>
              <p className="text-brand-gray mt-2 min-h-12 text-sm">
                {module.description}
              </p>
              {module.href && allowed ? (
                <Link
                  className="text-brand-teal-dark mt-4 inline-block text-sm font-semibold underline"
                  href={module.href}
                >
                  Ouvrir la rubrique
                </Link>
              ) : (
                <p className="text-brand-gray mt-4 text-xs">
                  {module.href ? "Accès non autorisé" : "Module à venir"}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
