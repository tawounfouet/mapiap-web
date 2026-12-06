import Link from "next/link";

import type { EditorialArticle } from "@/features/editorial/model/article";
import {
  saveArticleAction,
  transitionArticleAction,
} from "@/features/editorial/server/editorial-actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type Props = {
  article?: EditorialArticle;
  canWrite: boolean;
  canPublish: boolean;
};

const labels: Record<string, string> = {
  draft: "Brouillon",
  in_review: "En relecture",
  approved: "Validé",
  published: "Publié sur l'environnement de recette",
  archived: "Archivé",
};

export function EditorialForm({ article, canWrite, canPublish }: Props) {
  const editable = canWrite && (!article || article.status === "draft");
  const paragraphs = article?.body ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
            B05 - CMS connecté sur environnement de recette
          </p>
          <h1 className="text-brand-navy mt-2 text-3xl font-semibold">
            {article ? "Fiche éditoriale" : "Nouvel article"}
          </h1>
          <p className="text-brand-gray mt-2 text-sm">
            {article ? labels[article.status] : "Brouillon non publié"}
            {article ? " - Version " + article.version : ""}
          </p>
        </div>
        <Link
          className="text-brand-teal-dark underline"
          href="/admin/actualites"
        >
          Retour aux actualités
        </Link>
      </div>

      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
        Accès réservé aux collaborateurs habilités. La publication publique est
        désactivée par défaut. Les actions sont limitées aux branches Neon
        non-production.
      </p>

      <form action={saveArticleAction}>
        {article && <input name="id" type="hidden" value={article.id} />}
        {article && (
          <input name="version" type="hidden" value={article.version} />
        )}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(230px,1fr)]">
          <Card className="space-y-5">
            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                htmlFor="title"
              >
                Titre
              </label>
              <input
                className="border-border w-full rounded-md border p-3"
                defaultValue={article?.title ?? ""}
                disabled={!editable}
                id="title"
                maxLength={200}
                name="title"
                required
              />
            </div>
            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                htmlFor="excerpt"
              >
                Résumé
              </label>
              <textarea
                className="border-border min-h-28 w-full rounded-md border p-3"
                defaultValue={article?.excerpt ?? ""}
                disabled={!editable}
                id="excerpt"
                maxLength={600}
                name="excerpt"
                required
              />
            </div>
            <div>
              <label
                className="mb-2 block text-sm font-semibold"
                htmlFor="body"
              >
                Corps de l&apos;article
              </label>
              <textarea
                className="border-border min-h-64 w-full rounded-md border p-3 leading-7"
                defaultValue={paragraphs.join("\n\n")}
                disabled={!editable}
                id="body"
                maxLength={30000}
                name="body"
                required
              />
              <p className="text-brand-gray mt-2 text-xs">
                Séparez les paragraphes par une ligne vide.
              </p>
            </div>
          </Card>

          <div className="space-y-5">
            <Card className="space-y-4">
              <h2 className="text-lg font-semibold">Référencement</h2>
              <div>
                <label
                  className="mb-2 block text-sm font-semibold"
                  htmlFor="slug"
                >
                  Adresse de l&apos;article
                </label>
                <p className="text-brand-gray mb-2 text-xs">/actualites/</p>
                <input
                  className="border-border w-full rounded-md border p-3 text-sm"
                  defaultValue={article?.slug ?? ""}
                  disabled={!editable}
                  id="slug"
                  maxLength={200}
                  name="slug"
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  placeholder="mon-article"
                  required
                />
              </div>
              <p className="text-brand-gray text-xs">
                Slug unique. Il reste modifiable uniquement tant que
                l&apos;article est au statut brouillon.
              </p>
            </Card>
            <Card>
              <h2 className="text-lg font-semibold">Révisions</h2>
              <p className="text-brand-gray mt-2 text-sm">
                Chaque enregistrement crée une révision PostgreSQL atomique. Les
                modifications concurrentes d&apos;une ancienne version sont
                refusées.
              </p>
              {editable && (
                <Button className="mt-4 w-full" type="submit">
                  {article ? "Enregistrer la révision" : "Créer le brouillon"}
                </Button>
              )}
            </Card>
          </div>
        </div>
      </form>

      {article && (
        <Card>
          <h2 className="text-lg font-semibold">Circuit de validation</h2>
          <p className="text-brand-gray mt-2 text-sm">
            Brouillon - En relecture - Validé - Publication contrôlée.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {article.status === "draft" && canWrite && (
              <form action={transitionArticleAction}>
                <input name="id" type="hidden" value={article.id} />
                <input name="next" type="hidden" value="in_review" />
                <Button type="submit" variant="secondary">
                  Soumettre en relecture
                </Button>
              </form>
            )}
            {article.status === "in_review" && canPublish && (
              <form action={transitionArticleAction}>
                <input name="id" type="hidden" value={article.id} />
                <input name="next" type="hidden" value="approved" />
                <Button type="submit">Valider la relecture</Button>
              </form>
            )}
            {article.status === "approved" && canPublish && (
              <form action={transitionArticleAction}>
                <input name="id" type="hidden" value={article.id} />
                <input name="next" type="hidden" value="published" />
                <Button type="submit">
                  Demander la publication non-production
                </Button>
              </form>
            )}
          </div>
        </Card>
      )}

      {article && (
        <Card>
          <h2 className="text-brand-navy text-xl font-semibold">
            Aperçu interne
          </h2>
          <p className="text-brand-gray mt-1 text-xs">
            Aperçu de la dernière révision enregistrée. Ceci n&apos;est pas le
            site public.
          </p>
          <h3 className="mt-6 text-2xl font-semibold">{article.title}</h3>
          <p className="text-brand-gray mt-3 text-lg">{article.excerpt}</p>
          <div className="mt-6 space-y-4 leading-7">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
