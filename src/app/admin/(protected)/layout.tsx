import type { ReactNode } from "react";
import { Suspense } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminNavigation } from "@/components/admin/admin-navigation";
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

  const canReadContacts = hasAdminPermission(access.roles, "contacts.read");

  return (
    <div className="bg-surface-muted min-h-screen lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a
        className="bg-brand-navy sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:px-4 focus:py-3 focus:text-white"
        href="#admin-content"
      >
        Aller au contenu de l’administration
      </a>
      <AdminNavigation
        canReadContacts={canReadContacts}
        displayName={access.displayName}
      />

      <div className="min-w-0 pt-16 lg:pt-0">
        <header className="border-border sticky top-0 z-30 hidden min-h-20 items-center justify-between gap-6 border-b bg-white/95 px-8 backdrop-blur lg:flex">
          <div>
            <p className="text-brand-navy font-semibold">
              Administration MAPIAP
            </p>
            <p className="text-brand-gray mt-1 text-xs">
              Accès sécurisé pour {access.displayName}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              className="text-brand-navy hover:bg-surface-muted inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
              href="/"
            >
              <ExternalLink aria-hidden size={16} />
              Voir le site
            </Link>
            <form action={signOutAdmin}>
              <button
                className="border-border text-brand-navy hover:bg-surface-muted inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold"
                type="submit"
              >
                <LogOut aria-hidden size={16} />
                Se déconnecter
              </button>
            </form>
          </div>
        </header>
        <main
          className="mx-auto w-full max-w-[90rem] px-4 py-7 sm:px-6 sm:py-9 lg:px-8"
          id="admin-content"
        >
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
    <Suspense
      fallback={
        <main className="bg-surface-muted min-h-screen p-8">
          Vérification des accès...
        </main>
      }
    >
      <AuthorizedWorkspace>{children}</AuthorizedWorkspace>
    </Suspense>
  );
}
