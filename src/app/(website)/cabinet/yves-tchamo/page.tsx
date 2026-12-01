import type { Metadata } from "next";

import { CabinetFounderProfile } from "@/components/sections/cabinet-founder-profile";
import { getCanonicalUrl } from "@/lib/seo/site-url";

/**
 * Page visible en Preview R1 et accessible depuis /cabinet.
 * L'indexation reste désactivée tant que les validations client,
 * titres réglementés et droits du portrait ne sont pas clôturés.
 */
export const metadata: Metadata = {
  title: "Yves TCHAMO | Parcours professionnel",
  description:
    "Découvrez le parcours d'Yves TCHAMO en révision comptable, consolidation de groupes et conseil au sein de cabinets en France.",
  alternates: {
    canonical: getCanonicalUrl("/cabinet/yves-tchamo"),
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function YvesTchamoPage() {
  return <CabinetFounderProfile />;
}
