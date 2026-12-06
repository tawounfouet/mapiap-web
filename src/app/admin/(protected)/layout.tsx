import type { ReactNode } from "react";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";

import { signOutAdmin } from "@/features/admin/server/actions";
import { getAdminAccess } from "@/lib/auth/authorization";
import { hasAdminPermission } from "@/lib/auth/permissions";

export const dynamic = "force-dynamic";

async function AuthorizedWorkspace({ children }: { children: ReactNode }) {
  const access = await getAdminAccess("dashboard.read");

  if (access.status === "unauthenticated") {
    redirect("/admin/connexion");
  }
  if (access.status === "forbidden") {
    redirect("/admin/acces-refuse");
  }
  if (access.status === "unavailable") {
    redirect("/admin/indisponible");
  }

  return (
    <div className="bg-surface-muted min-h-screen lg:flex">
      <aside className="bg-brand-navy text-white lg:min-h-screen lg:w-64">
        <div className="p-6">
          <Link href="/admin" aria-label="Accueil de l'administration MAPIAP">
            <Image
              alt="MAPIAP Audit & Conseils"
              height={58}
              src="/brand/mapiap-horizontal-light.svg"
              width={190}
            />
          </Link>
          <Link
            className="mt-9 block rounded-lg bg-white/10 px-4 py-3 text-sm font-semibold"
            href="/admin"
          >
            Tableau de bord
          </Link>
          {hasAdminPermission(access.roles, "articles.read") && (
            <Link
              className="mt-2 block rounded-lg px-4 py-3 text-sm text-white hover:bg-white/10"
              href="/admin/actualites"
            >
              Actualités
            </Link>
          )}
          {hasAdminPermission(access.roles, "contacts.read") && (
            <Link
              className="mt-2 block rounded-lg px-4 py-3 text-sm text-white hover:bg-white/10"
              href="/admin/messages"
            >
              Messages
            </Link>
          )}
          {hasAdminPermission(access.roles, "media.read") && (
            <Link
              className="mt-2 block rounded-lg px-4 py-3 text-sm text-white hover:bg-white/10"
              href="/admin/medias"
            >
              Médiathèque
            </Link>
          )}
          <p className="mt-6 text-xs leading-6 text-white/75">
            Le module Actualités est disponible sous contrôle des rôles B05.
            Pages et paramètres restent à intégrer.
          </p>
          <Link
            className="mt-9 inline-block text-xs underline underline-offset-4"
            href="/"
          >
            Voir le site public
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-border flex flex-wrap items-center justify-between gap-4 border-b bg-white px-6 py-5">
          <div>
            <p className="text-brand-navy font-semibold">
              Administration MAPIAP
            </p>
            <p className="text-brand-gray text-sm">{access.displayName}</p>
          </div>
          <form action={signOutAdmin}>
            <button
              className="border-border hover:bg-surface-muted min-h-11 rounded-md border px-4 text-sm font-semibold"
              type="submit"
            >
              Se déconnecter
            </button>
          </form>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8" id="admin-content">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<main className="p-8">Vérification des accès...</main>}>
      <AuthorizedWorkspace>{children}</AuthorizedWorkspace>
    </Suspense>
  );
}
