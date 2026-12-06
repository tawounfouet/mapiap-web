import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EditorialUiDemo } from "@/features/editorial/demo/editorial-ui-demo";

export const metadata: Metadata = {
  title: "Prototype CMS B05 - MAPIAP",
  description: "Prévisualisation fictive du futur espace éditorial MAPIAP.",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

/**
 * UX-only route, never exposed from an actual production deployment.
 * No Neon Auth, database, storage or Resend credentials are used here.
 */
export default function B05EditorialDemoPage() {
  const localDevelopment = process.env.NODE_ENV === "development";
  const vercelPreview = process.env.VERCEL_ENV === "preview";

  if (!localDevelopment && !vercelPreview) {
    notFound();
  }

  return <EditorialUiDemo />;
}
