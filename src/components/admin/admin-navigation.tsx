"use client";

import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { signOutAdmin } from "@/features/admin/server/actions";
import { initialsFromDisplayName } from "@/features/contact/model/admin-message";
import { cn } from "@/lib/utils/cn";

interface AdminNavigationProps {
  canReadContacts: boolean;
  displayName: string;
}

function navigationItems(canReadContacts: boolean) {
  return [
    {
      href: "/admin",
      icon: LayoutDashboard,
      label: "Tableau de bord",
      visible: true,
    },
    {
      href: "/admin/messages",
      icon: MessageSquareText,
      label: "Demandes de contact",
      visible: canReadContacts,
    },
  ].filter((item) => item.visible);
}

function isActiveRoute(pathname: string, href: string) {
  if (href === "/admin") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/");
}

function NavigationContent({
  canReadContacts,
  displayName,
  onNavigate,
}: AdminNavigationProps & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = navigationItems(canReadContacts);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-6 py-6">
        <Link
          aria-label="Accueil de l'administration MAPIAP"
          href="/admin"
          onClick={onNavigate}
        >
          <Image
            alt="MAPIAP Audit & Conseils"
            className="h-auto w-[184px]"
            height={58}
            priority
            src="/brand/mapiap-horizontal-light.svg"
            width={190}
          />
        </Link>
        <p className="mt-4 text-[11px] font-semibold tracking-[0.18em] text-white/55 uppercase">
          Espace d’administration
        </p>
      </div>

      <nav aria-label="Navigation de l'administration" className="px-4 py-6">
        <p className="px-3 text-[11px] font-semibold tracking-[0.16em] text-white/45 uppercase">
          Pilotage
        </p>
        <ul className="mt-3 space-y-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = isActiveRoute(pathname, item.href);

            return (
              <li key={item.href}>
                <Link
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-brand-teal text-white shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white",
                  )}
                  href={item.href}
                  onClick={onNavigate}
                >
                  <Icon aria-hidden size={18} strokeWidth={1.9} />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto border-t border-white/10 p-4">
        <div className="rounded-2xl bg-white/8 p-3.5">
          <div className="flex items-center gap-3">
            <span className="bg-brand-teal flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white">
              {initialsFromDisplayName(displayName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {displayName}
              </p>
              <p className="text-xs text-white/55">Compte autorisé</p>
            </div>
          </div>
          <Link
            className="mt-4 flex min-h-10 items-center gap-2 rounded-lg px-2 text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
            href="/"
            onClick={onNavigate}
          >
            <ExternalLink aria-hidden size={15} />
            Voir le site public
          </Link>
          <form action={signOutAdmin}>
            <button
              className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-xs font-semibold text-white/70 hover:bg-white/10 hover:text-white"
              type="submit"
            >
              <LogOut aria-hidden size={15} />
              Se déconnecter
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminNavigation(props: AdminNavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

  const closeMobileNavigation = () => setMobileOpen(false);

  return (
    <>
      <aside className="bg-brand-navy-dark sticky top-0 hidden h-screen text-white lg:block">
        <NavigationContent {...props} />
      </aside>

      <header className="border-border fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm lg:hidden">
        <Link aria-label="Administration MAPIAP" href="/admin">
          <Image
            alt="MAPIAP Audit & Conseils"
            className="h-auto w-[142px]"
            height={44}
            priority
            src="/brand/mapiap-horizontal-dark.svg"
            width={150}
          />
        </Link>
        <button
          aria-controls="admin-mobile-navigation"
          aria-expanded={mobileOpen}
          aria-label="Ouvrir la navigation"
          className="border-border text-brand-navy hover:bg-surface-muted flex size-11 items-center justify-center rounded-xl border"
          onClick={() => setMobileOpen(true)}
          ref={menuButtonRef}
          type="button"
        >
          <Menu aria-hidden size={22} />
        </button>
      </header>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Fermer la navigation"
            className="absolute inset-0 bg-slate-950/55"
            onClick={closeMobileNavigation}
            type="button"
          />
          <aside
            aria-label="Navigation mobile de l'administration"
            className="bg-brand-navy-dark absolute inset-y-0 left-0 w-[min(88vw,20rem)] text-white shadow-2xl"
            id="admin-mobile-navigation"
            ref={drawerRef}
          >
            <button
              aria-label="Fermer le menu"
              className="absolute top-4 right-4 z-10 flex size-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/15"
              onClick={closeMobileNavigation}
              type="button"
            >
              <X aria-hidden size={20} />
            </button>
            <NavigationContent {...props} onNavigate={closeMobileNavigation} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
