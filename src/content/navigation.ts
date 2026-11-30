import type { NavigationItem } from "@/types/navigation";

export const mainNavigation = [
  {
    label: "Accueil",
    href: "/",
  },
  {
    label: "Cabinet",
    href: "/cabinet",
  },
  {
    label: "Nos expertises",
    href: "/expertises",
  },
  {
    label: "Actualités",
    href: "/actualites",
  },
  {
    label: "Contact",
    href: "/contact",
  },
] as const satisfies readonly NavigationItem[];

export const legalNavigation = [
  {
    label: "Mentions légales",
    href: "/mentions-legales",
  },
  {
    label: "Politique de confidentialité",
    href: "/politique-de-confidentialite",
  },
  {
    label: "Accessibilité",
    href: "/accessibilite",
  },
  {
    label: "Plan du site",
    href: "/plan-du-site",
  },
] as const satisfies readonly NavigationItem[];
