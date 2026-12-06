import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tableau de bord - Administration",
  robots: { index: false, follow: false },
};

const modules = [
  ["Actualités", "CMS éditorial - B06"],
  ["Pages", "Contenu institutionnel - B07"],
  ["Médias", "Neon Object Storage - B04/B07"],
  ["Messages", "Suivi des demandes de contact - B08"],
  ["Utilisateurs", "Gestion des accès - B09"],
  ["Paramètres", "Configuration du cabinet - B09"],
] as const;

export default function AdminDashboard() {
  return (
    <>
      <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
        Espace sécurisé
      </p>
      <h1 className="text-brand-navy mt-2 text-3xl font-semibold">
        Tableau de bord
      </h1>
      <p className="text-brand-gray mt-2 leading-7">
        Votre identité et vos habilitations MAPIAP sont vérifiées côté serveur.
        Les modules métiers seront ajoutés par tranches indépendantes.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {modules.map(([name, detail]) => (
          <section
            className="border-border rounded-lg border bg-white p-6"
            key={name}
          >
            <h2 className="text-brand-navy text-lg font-semibold">{name}</h2>
            <p className="text-brand-gray mt-2 text-sm">{detail}</p>
            <p className="text-brand-teal-dark mt-4 text-xs font-semibold">
              À implémenter
            </p>
          </section>
        ))}
      </div>
    </>
  );
}
