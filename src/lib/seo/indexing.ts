/**
 * On ne soumet pas les URLs de recette ou les contenus provisoires aux robots.
 * Vercel définit VERCEL_ENV pour ses déploiements, y compris les Preview.
 * Hors Vercel, NEXT_PUBLIC_SITE_URL reste requis pour autoriser l'indexation.
 */
export function isPublicIndexingEnabled(siteUrl: URL | undefined): boolean {
  if (!siteUrl) {
    return false;
  }

  return (
    !process.env.VERCEL_ENV ||
    process.env.VERCEL_ENV === "production"
  );
}
