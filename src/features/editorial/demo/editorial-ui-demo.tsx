"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Eye,
  FilePenLine,
  FileText,
  FolderOpen,
  Globe2,
  ImageIcon,
  LayoutDashboard,
  LockKeyhole,
  Plus,
  Search,
  Send,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type View = "overview" | "articles" | "editor" | "preview" | "media";
type Role = "admin" | "editor" | "reader";
type Status = "draft" | "review" | "approved" | "published";
type Filter = "all" | Status;

type EditorialArticle = {
  id: number;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  slug: string;
  mediaId: number | null;
  status: Status;
  updated: string;
};

type ArticleFields = Pick<
  EditorialArticle,
  "title" | "excerpt" | "body" | "category" | "slug" | "mediaId"
>;

const mockMedia = [
  {
    id: 1,
    title: "Architecture et conseil",
    theme: "from-[#073f5b] to-[#0cb9b3]",
  },
  {
    id: 2,
    title: "Analyse et reporting",
    theme: "from-[#075b65] to-[#92dcd3]",
  },
  {
    id: 3,
    title: "Gouvernance des risques",
    theme: "from-[#12283c] to-[#437c90]",
  },
] as const;

const seedArticles: EditorialArticle[] = [
  {
    id: 1,
    title: "Les fondamentaux d'une gouvernance financière solide",
    excerpt:
      "Une introduction aux principes de responsabilité, de pilotage et de transparence.",
    body: "Une gouvernance solide s'appuie sur des responsabilités clairement définies.\n\nElle articule la qualité de l'information, la maîtrise des risques et la prise de décision.",
    category: "Conseil",
    slug: "fondamentaux-gouvernance-financiere",
    mediaId: 1,
    status: "draft",
    updated: "06/12/2026",
  },
  {
    id: 2,
    title: "Préparer une clôture annuelle avec méthode",
    excerpt:
      "Une trame de vérification pour organiser les travaux et fiabiliser les informations.",
    body: "L'anticipation permet d'identifier les dépendances avant les échéances.\n\nLa qualité des justificatifs et la traçabilité facilitent la revue.",
    category: "Actualités",
    slug: "preparer-une-cloture-annuelle",
    mediaId: 2,
    status: "review",
    updated: "06/12/2026",
  },
  {
    id: 3,
    title: "Comprendre les risques opérationnels",
    excerpt:
      "Illustration pédagogique des risques liés aux processus, systèmes et contrôles.",
    body: "La cartographie des risques aide à prioriser les actions.\n\nLa documentation des contrôles contribue à la continuité des activités.",
    category: "Analyse",
    slug: "comprendre-risques-operationnels",
    mediaId: 3,
    status: "approved",
    updated: "06/12/2026",
  },
];

const labels: Record<Status, string> = {
  draft: "Brouillon",
  review: "En relecture",
  approved: "Validé",
  published: "Publié (simulation)",
};

const statusClasses: Record<Status, string> = {
  draft: "bg-slate-100 text-slate-700",
  review: "bg-amber-50 text-amber-800",
  approved: "bg-emerald-50 text-emerald-800",
  published: "bg-teal-50 text-teal-900",
};

const blankArticle: ArticleFields = {
  title: "",
  excerpt: "",
  body: "",
  category: "Conseil",
  slug: "",
  mediaId: null,
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

function ArticleBadge({ status }: { status: Status }) {
  return (
    <span
      className={
        "inline-flex rounded-full px-3 py-1 text-xs font-semibold " +
        statusClasses[status]
      }
    >
      {labels[status]}
    </span>
  );
}

function MediaArtwork({
  id,
  compact = false,
}: {
  id: number | null;
  compact?: boolean;
}) {
  const media = mockMedia.find((item) => item.id === id);
  return (
    <div
      className={
        "flex items-center justify-center rounded-lg bg-gradient-to-br text-white " +
        (media?.theme ?? "from-[#17364c] to-[#5c939b]") +
        (compact ? " h-14 w-20" : " aspect-[16/9] w-full")
      }
    >
      <ImageIcon
        aria-hidden="true"
        size={compact ? 20 : 40}
        strokeWidth={1.6}
      />
      <span className="sr-only">
        {media?.title ?? "Aucun média sélectionné"}
      </span>
    </div>
  );
}

export function EditorialUiDemo() {
  const [view, setView] = useState<View>("overview");
  const [role, setRole] = useState<Role>("admin");
  const [articles, setArticles] = useState<EditorialArticle[]>(seedArticles);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ArticleFields>(blankArticle);
  const [notice, setNotice] = useState(
    "Vous consultez une démonstration locale. Aucune donnée n'est enregistrée.",
  );
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  const canWrite = role === "admin" || role === "editor";
  const canPublish = role === "admin";
  const currentArticle = articles.find((item) => item.id === editingId);
  const filteredArticles = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return articles.filter(
      (article) =>
        (filter === "all" || article.status === filter) &&
        (!query ||
          (article.title + " " + article.category)
            .toLocaleLowerCase("fr")
            .includes(query)),
    );
  }, [articles, filter, search]);

  function selectView(nextView: View) {
    setView(nextView);
    setMediaPickerOpen(false);
  }

  function startCreate() {
    if (!canWrite) return;
    setEditingId(null);
    setForm({ ...blankArticle });
    selectView("editor");
  }

  function openArticle(article: EditorialArticle) {
    setEditingId(article.id);
    setForm({
      title: article.title,
      excerpt: article.excerpt,
      body: article.body,
      category: article.category,
      slug: article.slug,
      mediaId: article.mediaId,
    });
    selectView(
      role === "reader" || article.status === "published"
        ? "preview"
        : "editor",
    );
  }

  function saveArticle(nextStatus: Status) {
    if (!canWrite) {
      setNotice("Accès lecture seule : aucune modification autorisée.");
      return;
    }
    if (!form.title.trim() || !form.excerpt.trim() || !form.body.trim()) {
      setNotice(
        "Complétez le titre, le résumé et le contenu avant de continuer.",
      );
      return;
    }
    const finalSlug = slugify(form.slug || form.title);
    if (!finalSlug) {
      setNotice("Le slug de l'article doit être valide.");
      return;
    }
    const id = editingId ?? Math.max(0, ...articles.map((item) => item.id)) + 1;
    const updated: EditorialArticle = {
      ...form,
      title: form.title.trim(),
      excerpt: form.excerpt.trim(),
      body: form.body.trim(),
      slug: finalSlug,
      id,
      status: nextStatus,
      updated: "06/12/2026",
    };
    setArticles((items) => [
      updated,
      ...items.filter((item) => item.id !== id),
    ]);
    setEditingId(id);
    setNotice(
      nextStatus === "review"
        ? "Envoi en relecture simulé, sans notification ni écriture en base."
        : "Brouillon enregistré uniquement dans cette démonstration.",
    );
    selectView("articles");
  }

  function transition(nextStatus: "approved" | "published") {
    if (!canPublish || !currentArticle) {
      setNotice(
        "Seul le rôle Administrateur peut valider ou simuler une publication.",
      );
      return;
    }
    if (nextStatus === "approved" && currentArticle.status !== "review") return;
    if (nextStatus === "published" && currentArticle.status !== "approved")
      return;
    setArticles((items) =>
      items.map((item) =>
        item.id === currentArticle.id ? { ...item, status: nextStatus } : item,
      ),
    );
    setNotice(
      nextStatus === "approved"
        ? "Validation éditoriale simulée. Publication encore inactive."
        : "Publication simulée dans l'interface uniquement. Le site public n'est pas modifié.",
    );
    selectView(nextStatus === "published" ? "preview" : "articles");
  }

  const nav = [
    { id: "overview" as View, label: "Vue d'ensemble", icon: LayoutDashboard },
    { id: "articles" as View, label: "Actualités", icon: FileText },
    { id: "media" as View, label: "Médiathèque", icon: FolderOpen },
    { id: "preview" as View, label: "Prévisualisation", icon: Eye },
  ];

  return (
    <div className="bg-surface-muted text-brand-navy min-h-screen lg:flex">
      <aside className="bg-brand-navy text-white lg:w-64 lg:shrink-0">
        <div className="border-b border-white/15 p-6">
          <p className="text-xl font-bold tracking-wider">MAPIAP</p>
          <p className="text-xs tracking-widest text-white/70 uppercase">
            Audit & Conseils
          </p>
          <p className="mt-5 rounded-full border border-cyan-200/30 bg-white/10 px-3 py-1 text-xs">
            Prototype UX - B05
          </p>
        </div>
        <nav
          aria-label="Navigation du prototype éditorial"
          className="grid gap-1 p-4 sm:grid-cols-4 lg:grid-cols-1"
        >
          {nav.map(({ id, label, icon: Icon }) => (
            <button
              aria-current={view === id ? "page" : undefined}
              className={
                "flex min-h-11 items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition " +
                (view === id
                  ? "bg-white/15 font-semibold"
                  : "text-white/85 hover:bg-white/10")
              }
              key={id}
              onClick={() => selectView(id)}
              type="button"
            >
              <Icon aria-hidden="true" size={18} />
              {label}
            </button>
          ))}
        </nav>
        <div className="hidden px-6 pb-6 text-xs leading-6 text-white/70 lg:block">
          Les pages, paramètres et messages de l&apos;administration réelle
          seront intégrés après recette B00-B04.
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="border-border flex flex-wrap items-center justify-between gap-4 border-b bg-white px-5 py-4 sm:px-8">
          <div>
            <p className="text-sm font-bold">Studio éditorial MAPIAP</p>
            <p className="text-brand-gray text-xs">
              Démonstration interactive, données entièrement fictives
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label
              className="text-brand-gray text-xs font-medium"
              htmlFor="demo-role"
            >
              Tester le rôle
            </label>
            <select
              className="border-border min-h-11 rounded-md border bg-white px-3 text-sm"
              id="demo-role"
              onChange={(event) => setRole(event.target.value as Role)}
              value={role}
            >
              <option value="admin">Administrateur</option>
              <option value="editor">Éditeur</option>
              <option value="reader">Lecteur</option>
            </select>
            <span className="text-brand-teal-dark flex items-center gap-1 text-xs">
              <LockKeyhole aria-hidden="true" size={14} /> Simulation des
              permissions
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-5 sm:p-8" id="b05-content">
          <div
            className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
            role="note"
          >
            <strong>Prototype non connecté.</strong> Les boutons agissent
            seulement sur l&apos;état de cette page. Il n&apos;y a ni sauvegarde
            durable, ni envoi d&apos;email, ni publication réelle.
          </div>
          <p
            aria-live="polite"
            className="text-brand-teal-dark mb-5 min-h-6 text-sm font-medium"
          >
            {notice}
          </p>

          {view === "overview" && (
            <section aria-labelledby="overview-title">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
                    Pilotage éditorial
                  </p>
                  <h1
                    className="mt-2 text-3xl font-semibold"
                    id="overview-title"
                  >
                    Vue d&apos;ensemble
                  </h1>
                  <p className="text-brand-gray mt-2">
                    Suivez la préparation des publications depuis un seul
                    espace.
                  </p>
                </div>
                <Button disabled={!canWrite} onClick={startCreate}>
                  <Plus aria-hidden="true" className="mr-2" size={17} /> Nouvel
                  article
                </Button>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {(
                  [
                    ["Articles", articles.length, FileText],
                    [
                      "Brouillons",
                      articles.filter((item) => item.status === "draft").length,
                      FilePenLine,
                    ],
                    [
                      "À relire",
                      articles.filter((item) => item.status === "review")
                        .length,
                      Clock3,
                    ],
                    [
                      "Validés / simulés publiés",
                      articles.filter((item) =>
                        ["approved", "published"].includes(item.status),
                      ).length,
                      CheckCircle2,
                    ],
                  ] as const
                ).map(([name, count, Icon]) => (
                  <Card
                    className="flex items-center justify-between gap-3 shadow-sm"
                    key={name}
                  >
                    <div>
                      <p className="text-brand-gray text-sm">{name}</p>
                      <p className="mt-2 text-3xl font-semibold">{count}</p>
                    </div>
                    <Icon
                      aria-hidden="true"
                      className="text-brand-teal-dark"
                      size={26}
                    />
                  </Card>
                ))}
              </div>

              <Card className="mt-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold">
                      Publications récentes
                    </h2>
                    <p className="text-brand-gray mt-1 text-sm">
                      Exemples pour valider l&apos;interface et les statuts.
                    </p>
                  </div>
                  <Button
                    onClick={() => selectView("articles")}
                    variant="secondary"
                  >
                    Tout voir{" "}
                    <ArrowRight aria-hidden="true" className="ml-2" size={16} />
                  </Button>
                </div>
                <div className="mt-5 divide-y divide-slate-100">
                  {articles.slice(0, 4).map((article) => (
                    <button
                      className="flex w-full items-center gap-4 py-4 text-left hover:bg-slate-50"
                      key={article.id}
                      onClick={() => openArticle(article)}
                      type="button"
                    >
                      <MediaArtwork compact id={article.mediaId} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">
                          {article.title}
                        </span>
                        <span className="text-brand-gray mt-1 block text-xs">
                          {article.category} - {article.updated}
                        </span>
                      </span>
                      <ArticleBadge status={article.status} />
                    </button>
                  ))}
                </div>
              </Card>
            </section>
          )}

          {view === "articles" && (
            <section aria-labelledby="articles-title">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
                    CMS éditorial
                  </p>
                  <h1
                    className="mt-2 text-3xl font-semibold"
                    id="articles-title"
                  >
                    Actualités
                  </h1>
                  <p className="text-brand-gray mt-2">
                    Rédiger, classer et suivre les articles du cabinet.
                  </p>
                </div>
                <Button disabled={!canWrite} onClick={startCreate}>
                  <Plus aria-hidden="true" className="mr-2" size={17} /> Nouvel
                  article
                </Button>
              </div>

              <Card className="mt-7 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row">
                  <div className="relative flex-1">
                    <Search
                      aria-hidden="true"
                      className="text-brand-gray absolute top-3.5 left-3"
                      size={18}
                    />
                    <label className="sr-only" htmlFor="b05-search">
                      Rechercher un article
                    </label>
                    <input
                      className="border-border min-h-11 w-full rounded-md border bg-white pr-3 pl-10 text-sm"
                      id="b05-search"
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Rechercher un titre ou une catégorie..."
                      value={search}
                    />
                  </div>
                  <label className="sr-only" htmlFor="b05-status">
                    Filtrer par statut
                  </label>
                  <select
                    className="border-border min-h-11 rounded-md border bg-white px-3 text-sm md:w-48"
                    id="b05-status"
                    onChange={(event) =>
                      setFilter(event.target.value as Filter)
                    }
                    value={filter}
                  >
                    <option value="all">Tous les statuts</option>
                    {Object.entries(labels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mt-5 divide-y divide-slate-100">
                  {filteredArticles.map((article) => (
                    <button
                      className="flex w-full flex-wrap items-center gap-4 py-4 text-left hover:bg-slate-50"
                      key={article.id}
                      onClick={() => openArticle(article)}
                      type="button"
                    >
                      <MediaArtwork compact id={article.mediaId} />
                      <span className="min-w-48 flex-1">
                        <span className="block font-semibold">
                          {article.title}
                        </span>
                        <span className="text-brand-gray mt-1 block text-xs">
                          {article.category} - /actualites/{article.slug}
                        </span>
                      </span>
                      <ArticleBadge status={article.status} />
                      <span className="text-brand-teal-dark text-sm font-semibold">
                        Ouvrir
                      </span>
                    </button>
                  ))}
                  {filteredArticles.length === 0 && (
                    <p className="text-brand-gray py-10 text-center text-sm">
                      Aucun article ne correspond à ces filtres.
                    </p>
                  )}
                </div>
              </Card>
            </section>
          )}

          {view === "editor" && (
            <section aria-labelledby="editor-title">
              <button
                className="text-brand-teal-dark mb-5 inline-flex items-center gap-2 text-sm font-semibold"
                onClick={() => selectView("articles")}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={16} /> Retour aux actualités
              </button>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
                    Espace de rédaction
                  </p>
                  <h1 className="mt-2 text-3xl font-semibold" id="editor-title">
                    {editingId ? "Modifier un article" : "Nouvel article"}
                  </h1>
                  <p className="text-brand-gray mt-2">
                    Rédaction guidée, aperçu et choix d&apos;un média.
                  </p>
                </div>
                {currentArticle && (
                  <ArticleBadge status={currentArticle.status} />
                )}
              </div>

              <div className="mt-7 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,1fr)]">
                <Card className="space-y-5 shadow-sm">
                  <div>
                    <label
                      className="mb-2 block text-sm font-semibold"
                      htmlFor="article-title"
                    >
                      Titre de l&apos;article
                    </label>
                    <input
                      className="border-border w-full rounded-md border p-3 text-base"
                      disabled={!canWrite}
                      id="article-title"
                      maxLength={200}
                      onChange={(event) => {
                        const title = event.target.value;
                        setForm((value) => ({
                          ...value,
                          title,
                          slug: editingId ? value.slug : slugify(title),
                        }));
                      }}
                      placeholder="Un titre clair pour vos lecteurs"
                      value={form.title}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-2 block text-sm font-semibold"
                      htmlFor="article-excerpt"
                    >
                      Résumé / chapô
                    </label>
                    <textarea
                      className="border-border min-h-28 w-full rounded-md border p-3 text-sm"
                      disabled={!canWrite}
                      id="article-excerpt"
                      maxLength={600}
                      onChange={(event) =>
                        setForm((value) => ({
                          ...value,
                          excerpt: event.target.value,
                        }))
                      }
                      placeholder="Présentez les idées principales en quelques lignes..."
                      value={form.excerpt}
                    />
                  </div>
                  <div>
                    <label
                      className="mb-2 block text-sm font-semibold"
                      htmlFor="article-body"
                    >
                      Contenu de l&apos;article
                    </label>
                    <textarea
                      className="border-border min-h-72 w-full rounded-md border p-3 text-sm leading-7"
                      disabled={!canWrite}
                      id="article-body"
                      onChange={(event) =>
                        setForm((value) => ({
                          ...value,
                          body: event.target.value,
                        }))
                      }
                      placeholder="Rédigez le contenu. Séparez les paragraphes par une ligne vide."
                      value={form.body}
                    />
                    <p className="text-brand-gray mt-2 text-xs">
                      Éditeur de texte simple pour ce prototype. Éditeur riche
                      et révisions en B05 connecté.
                    </p>
                  </div>
                </Card>

                <div className="space-y-5">
                  <Card className="shadow-sm">
                    <h2 className="text-lg font-semibold">Publication</h2>
                    <p className="text-brand-gray mt-1 text-xs">
                      Actions simulées, sans effet public.
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button
                        disabled={!canWrite}
                        onClick={() => saveArticle("draft")}
                        variant="secondary"
                      >
                        Enregistrer le brouillon
                      </Button>
                      <Button
                        disabled={!canWrite}
                        onClick={() => saveArticle("review")}
                      >
                        <Send aria-hidden="true" className="mr-2" size={16} />{" "}
                        Envoyer en relecture
                      </Button>
                    </div>
                    <Button
                      className="mt-3 w-full"
                      onClick={() => selectView("preview")}
                      variant="tertiary"
                    >
                      <Eye aria-hidden="true" className="mr-2" size={16} />{" "}
                      Prévisualiser
                    </Button>
                    {role === "reader" && (
                      <p className="mt-3 text-xs text-amber-800">
                        Le rôle Lecteur ne peut pas modifier le contenu.
                      </p>
                    )}
                  </Card>
                  <Card className="space-y-4 shadow-sm">
                    <h2 className="text-lg font-semibold">
                      Organisation et SEO
                    </h2>
                    <div>
                      <label
                        className="mb-2 block text-sm font-semibold"
                        htmlFor="article-category"
                      >
                        Catégorie
                      </label>
                      <select
                        className="border-border min-h-11 w-full rounded-md border bg-white px-3 text-sm"
                        disabled={!canWrite}
                        id="article-category"
                        onChange={(event) =>
                          setForm((value) => ({
                            ...value,
                            category: event.target.value,
                          }))
                        }
                        value={form.category}
                      >
                        <option>Conseil</option>
                        <option>Actualités</option>
                        <option>Analyse</option>
                      </select>
                    </div>
                    <div>
                      <label
                        className="mb-2 block text-sm font-semibold"
                        htmlFor="article-slug"
                      >
                        URL de l&apos;article
                      </label>
                      <div className="border-border flex items-center rounded-md border bg-white">
                        <span className="text-brand-gray px-3 text-xs">
                          /actualites/
                        </span>
                        <input
                          className="min-w-0 flex-1 py-3 pr-3 text-sm"
                          disabled={!canWrite}
                          id="article-slug"
                          onChange={(event) =>
                            setForm((value) => ({
                              ...value,
                              slug: slugify(event.target.value),
                            }))
                          }
                          value={form.slug}
                        />
                      </div>
                    </div>
                  </Card>
                  <Card className="shadow-sm">
                    <h2 className="text-lg font-semibold">
                      Image de couverture
                    </h2>
                    <div className="mt-4">
                      <MediaArtwork id={form.mediaId} />
                    </div>
                    <p className="text-brand-gray mt-2 text-xs">
                      {mockMedia.find((media) => media.id === form.mediaId)
                        ?.title ?? "Aucun visuel choisi"}
                    </p>
                    <Button
                      className="mt-4"
                      disabled={!canWrite}
                      onClick={() => setMediaPickerOpen(true)}
                      variant="secondary"
                    >
                      <ImageIcon
                        aria-hidden="true"
                        className="mr-2"
                        size={16}
                      />{" "}
                      Choisir un visuel
                    </Button>
                  </Card>
                </div>
              </div>

              {currentArticle?.status === "review" && canPublish && (
                <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                  <div>
                    <h2 className="font-semibold">Article en relecture</h2>
                    <p className="text-brand-gray text-sm">
                      Validez ce contenu fictif avant toute simulation de
                      publication.
                    </p>
                  </div>
                  <Button onClick={() => transition("approved")}>
                    <ShieldCheck
                      aria-hidden="true"
                      className="mr-2"
                      size={16}
                    />{" "}
                    Simuler la validation
                  </Button>
                </Card>
              )}
              {currentArticle?.status === "approved" && canPublish && (
                <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                  <div>
                    <h2 className="font-semibold">Article validé</h2>
                    <p className="text-brand-gray text-sm">
                      La publication est uniquement un changement de statut
                      local.
                    </p>
                  </div>
                  <Button onClick={() => transition("published")}>
                    <Globe2 aria-hidden="true" className="mr-2" size={16} />{" "}
                    Simuler la publication
                  </Button>
                </Card>
              )}
            </section>
          )}

          {view === "preview" && (
            <section aria-labelledby="preview-title">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
                    Aperçu de l&apos;article
                  </p>
                  <h1
                    className="mt-2 text-3xl font-semibold"
                    id="preview-title"
                  >
                    Prévisualisation
                  </h1>
                </div>
                <Button
                  onClick={() => selectView(editingId ? "editor" : "articles")}
                  variant="secondary"
                >
                  <ArrowLeft aria-hidden="true" className="mr-2" size={16} />{" "}
                  Retour
                </Button>
              </div>
              <article className="border-border overflow-hidden rounded-xl border bg-white shadow-sm">
                <div className="border-b border-dashed border-amber-200 bg-amber-50 px-6 py-3 text-center text-xs font-semibold text-amber-900">
                  APERÇU FICTIF - AUCUNE PUBLICATION SUR LE SITE
                </div>
                <div className="mx-auto max-w-3xl px-6 py-12 sm:px-12">
                  <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
                    {form.category}
                  </p>
                  <h2 className="mt-4 text-3xl leading-tight font-semibold sm:text-4xl">
                    {form.title || "Titre de votre article"}
                  </h2>
                  <p className="text-brand-gray mt-5 text-lg leading-8">
                    {form.excerpt || "Le résumé de l'article apparaîtra ici."}
                  </p>
                  <div className="mt-8">
                    <MediaArtwork id={form.mediaId} />
                  </div>
                  <div className="mt-8 space-y-5 leading-8">
                    {(form.body.trim()
                      ? form.body.split(/\n\s*\n/g)
                      : [
                          "Le contenu apparaîtra ici après la saisie dans l'éditeur.",
                        ]
                    ).map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              </article>
              {currentArticle?.status === "approved" && canPublish && (
                <div className="mt-5 flex justify-end">
                  <Button onClick={() => transition("published")}>
                    Simuler la publication
                  </Button>
                </div>
              )}
            </section>
          )}

          {view === "media" && (
            <section aria-labelledby="media-title">
              <p className="text-brand-teal-dark text-xs font-bold tracking-widest uppercase">
                Banque d&apos;illustrations de démonstration
              </p>
              <h1 className="mt-2 text-3xl font-semibold" id="media-title">
                Médiathèque
              </h1>
              <p className="text-brand-gray mt-2">
                Les illustrations ci-dessous sont des vignettes graphiques
                fictives. Aucun objet Neon n&apos;est chargé.
              </p>
              <div className="mt-7 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {mockMedia.map((media) => (
                  <Card className="shadow-sm" key={media.id}>
                    <MediaArtwork id={media.id} />
                    <h2 className="mt-4 font-semibold">{media.title}</h2>
                    <p className="text-brand-gray mt-1 text-xs">
                      Illustration de démonstration - pas de licence média
                      externe
                    </p>
                    <Button
                      className="mt-4 w-full"
                      disabled={!canWrite}
                      onClick={() => {
                        setForm((value) => ({ ...value, mediaId: media.id }));
                        setNotice(
                          "Visuel fictif sélectionné pour le brouillon en cours.",
                        );
                        selectView("editor");
                      }}
                      variant="secondary"
                    >
                      Utiliser pour l&apos;article
                    </Button>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {mediaPickerOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
              role="presentation"
            >
              <section
                aria-labelledby="media-picker-title"
                aria-modal="true"
                className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-xl bg-white p-6 shadow-xl"
                role="dialog"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2
                      className="text-xl font-semibold"
                      id="media-picker-title"
                    >
                      Choisir une illustration
                    </h2>
                    <p className="text-brand-gray mt-1 text-sm">
                      Bibliothèque fictive pour prévisualiser le parcours.
                    </p>
                  </div>
                  <Button
                    onClick={() => setMediaPickerOpen(false)}
                    variant="tertiary"
                  >
                    Fermer
                  </Button>
                </div>
                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {mockMedia.map((media) => (
                    <button
                      className="border-border hover:border-brand-teal focus-visible:border-brand-teal rounded-lg border p-3 text-left"
                      key={media.id}
                      onClick={() => {
                        setForm((value) => ({ ...value, mediaId: media.id }));
                        setMediaPickerOpen(false);
                        setNotice("Illustration fictive sélectionnée.");
                      }}
                      type="button"
                    >
                      <MediaArtwork id={media.id} />
                      <span className="mt-3 block text-sm font-medium">
                        {media.title}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          )}
          <footer className="text-brand-gray mt-12 border-t border-slate-200 pt-5 text-xs">
            Prototype B05 UI-first. Conçu pour valider le parcours avec MAPIAP
            avant branchement de Neon PostgreSQL, Neon Auth et Object Storage.
            Les résultats ne survivent pas au rechargement de la page.
          </footer>
        </main>
      </div>
    </div>
  );
}
