"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";

import { MEDIA_LIMIT_BYTES } from "@/features/media/model/media-policy";
import type {
  MediaListItem,
  MediaRecord,
} from "@/features/media/server/media-db";

type Props = {
  initialItems: MediaListItem[];
  canUpload: boolean;
  canPublish: boolean;
  canUploadDocuments: boolean;
};

const STATE_LABELS: Record<MediaRecord["upload_state"], string> = {
  pending: "Transfert attendu",
  validating: "Validation en cours",
  ready: "Privé - disponible",
  published: "Publié",
  quarantined: "En quarantaine",
  rejected: "Rejeté",
  archived: "Archivé",
};

function showSize(bytes: number) {
  return (Number(bytes) / 1024 / 1024).toFixed(2) + " Mo";
}

export function MediaManager({
  initialItems,
  canUpload,
  canPublish,
  canUploadDocuments,
}: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filename, setFilename] = useState("");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [authorCredit, setAuthorCredit] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [licenseNote, setLicenseNote] = useState("");

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canUpload || busy) return;
    const file = fileRef.current?.files?.[0];
    if (!file || file.size < 1 || file.size > MEDIA_LIMIT_BYTES) {
      setFeedback("Choisissez un fichier de 5 Mo maximum.");
      return;
    }
    if (file.type === "application/pdf" && !canUploadDocuments) {
      setFeedback("Les documents PDF sont réservés aux administrateurs.");
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const initResponse = await fetch("/api/admin/media/uploads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          originalFilename: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          title: title.trim() || file.name,
          altText: altText.trim(),
          authorCredit: authorCredit.trim(),
          sourceUrl: sourceUrl.trim(),
          licenseNote: licenseNote.trim(),
        }),
      });
      if (!initResponse.ok) throw new Error("UPLOAD_RESERVATION_FAILED");
      const reservation = await initResponse.json();
      const uploaded = await fetch(reservation.url, {
        method: reservation.method,
        headers: reservation.headers,
        body: file,
        mode: "cors",
      });
      if (!uploaded.ok) throw new Error("STORAGE_UPLOAD_FAILED");

      const finalized = await fetch(
        "/api/admin/media/" + reservation.id + "/finalize",
        {
          method: "POST",
          cache: "no-store",
        },
      );
      if (!finalized.ok) throw new Error("MEDIA_FINALIZATION_FAILED");
      setFeedback("Le fichier a été contrôlé et enregistré en privé.");
      if (fileRef.current) fileRef.current.value = "";
      setFilename("");
      setTitle("");
      setAltText("");
      setAuthorCredit("");
      setSourceUrl("");
      setLicenseNote("");
      router.refresh();
    } catch {
      setFeedback(
        "L'import n'a pas abouti. Vérifiez le format puis réessayez.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function action(
    id: string,
    operation: "publish" | "unpublish" | "archive",
  ) {
    if (!canPublish || busyId) return;
    const message =
      operation === "publish"
        ? "Confirmer la publication publique de ce visuel approuvé ?"
        : operation === "unpublish"
          ? "Retirer la copie publique de ce visuel ?"
          : "Archiver ce média non utilisé ?";
    if (!window.confirm(message)) return;
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/media/" + id + "/" + operation, {
        method: "POST",
        cache: "no-store",
      });
      if (!res.ok) throw new Error("MEDIA_OPERATION_FAILED");
      setFeedback("Opération enregistrée.");
      router.refresh();
    } catch {
      setFeedback("Opération refusée ou momentanément indisponible.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="mt-8 space-y-8">
      {canUpload && (
        <form
          onSubmit={upload}
          className="border-border rounded-xl border bg-white p-6 shadow-sm"
          aria-label="Importer un média"
        >
          <h2 className="text-brand-navy text-xl font-semibold">
            Importer un fichier
          </h2>
          <p className="text-brand-gray mt-2 text-sm leading-6">
            Images JPG, PNG ou WebP {canUploadDocuments ? "et PDF privé" : ""}.
            Limite : 5 Mo. Les fichiers sont contrôlés côté serveur avant
            utilisation.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="text-brand-navy text-sm font-medium">
              Fichier *
              <input
                ref={fileRef}
                type="file"
                accept={
                  canUploadDocuments
                    ? ".jpg,.jpeg,.png,.webp,.pdf"
                    : ".jpg,.jpeg,.png,.webp"
                }
                required
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setFilename(file?.name ?? "");
                  if (file) setTitle(file.name.replace(/\.[^.]+$/, ""));
                }}
                className="border-border mt-2 block min-h-11 w-full rounded-md border p-2 text-sm"
              />
              {filename && (
                <span className="text-brand-gray mt-1 block text-xs">
                  {filename}
                </span>
              )}
            </label>
            <label className="text-brand-navy text-sm font-medium">
              Titre *
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                required
                className="border-border mt-2 block min-h-11 w-full rounded-md border px-3"
              />
            </label>
            <label className="text-brand-navy text-sm font-medium">
              Texte alternatif (images)
              <input
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                maxLength={500}
                className="border-border mt-2 block min-h-11 w-full rounded-md border px-3"
                placeholder="Décrire ce que montre l'image"
              />
            </label>
            <label className="text-brand-navy text-sm font-medium">
              Crédit / auteur
              <input
                value={authorCredit}
                onChange={(e) => setAuthorCredit(e.target.value)}
                maxLength={200}
                className="border-border mt-2 block min-h-11 w-full rounded-md border px-3"
              />
            </label>
            <label className="text-brand-navy text-sm font-medium">
              Source HTTPS
              <input
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                type="url"
                maxLength={1000}
                className="border-border mt-2 block min-h-11 w-full rounded-md border px-3"
                placeholder="https://..."
              />
            </label>
            <label className="text-brand-navy text-sm font-medium">
              Licence et droits d&apos;utilisation
              <input
                value={licenseNote}
                onChange={(e) => setLicenseNote(e.target.value)}
                maxLength={500}
                className="border-border mt-2 block min-h-11 w-full rounded-md border px-3"
                placeholder="Droits MAPIAP validés"
              />
            </label>
          </div>
          <button
            disabled={busy}
            type="submit"
            className="bg-brand-navy mt-6 min-h-11 rounded-md px-5 font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {busy ? "Import et vérification..." : "Importer en privé"}
          </button>
        </form>
      )}

      {feedback && (
        <p
          className="border-border text-brand-navy rounded-md border bg-white p-3"
          role="status"
          aria-live="polite"
        >
          {feedback}
        </p>
      )}

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-brand-navy text-xl font-semibold">
            Fichiers enregistrés
          </h2>
          <span className="text-brand-gray text-sm">
            {initialItems.length} média(s)
          </span>
        </div>
        <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {initialItems.map((item) => (
            <article
              key={item.id}
              className="border-border overflow-hidden rounded-xl border bg-white shadow-sm"
            >
              <div className="bg-surface-muted relative h-40">
                {item.mime_type.startsWith("image/") &&
                ["ready", "published"].includes(item.upload_state) ? (
                  <Image
                    unoptimized
                    src={"/api/admin/media/" + item.id + "/preview"}
                    fill
                    alt={item.alt_text || item.title || "Aperçu du média"}
                    className="object-contain p-2"
                  />
                ) : (
                  <div className="text-brand-gray flex h-full items-center justify-center">
                    {item.mime_type === "application/pdf"
                      ? "Document PDF privé"
                      : "Aperçu indisponible"}
                  </div>
                )}
              </div>
              <div className="space-y-2 p-5">
                <h3 className="text-brand-navy font-semibold break-words">
                  {item.title || item.original_filename}
                </h3>
                <p className="text-brand-gray text-xs">
                  {STATE_LABELS[item.upload_state]}
                </p>
                <p className="text-brand-gray text-xs">
                  {showSize(item.size_bytes)} - {item.mime_type}
                </p>
                {item.alt_text && (
                  <p className="text-brand-gray text-sm">{item.alt_text}</p>
                )}
                <div className="flex flex-wrap gap-3 pt-2 text-sm">
                  {["ready", "published"].includes(item.upload_state) && (
                    <a
                      className="text-brand-teal-dark underline underline-offset-2"
                      href={"/api/admin/media/" + item.id + "/download"}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      Télécharger
                    </a>
                  )}
                  {canPublish &&
                    item.upload_state === "ready" &&
                    item.mime_type.startsWith("image/") && (
                      <button
                        className="text-brand-teal-dark underline underline-offset-2 disabled:opacity-50"
                        disabled={
                          !!busyId ||
                          !item.alt_text?.trim() ||
                          !item.license_note?.trim()
                        }
                        onClick={() => action(item.id, "publish")}
                        title="Texte alternatif et licence obligatoires avant publication"
                        type="button"
                      >
                        Publier
                      </button>
                    )}
                  {canPublish && item.upload_state === "published" && (
                    <button
                      className="text-brand-teal-dark underline underline-offset-2 disabled:opacity-50"
                      disabled={!!busyId}
                      onClick={() => action(item.id, "unpublish")}
                      type="button"
                    >
                      Dépublier
                    </button>
                  )}
                  {canPublish && item.upload_state === "ready" && (
                    <button
                      className="text-brand-gray underline underline-offset-2 disabled:opacity-50"
                      disabled={!!busyId}
                      onClick={() => action(item.id, "archive")}
                      type="button"
                    >
                      Archiver
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
        {initialItems.length === 0 && (
          <p className="text-brand-gray border-border mt-5 rounded-lg border bg-white p-6">
            Aucun fichier n&apos;a encore été importé dans la médiathèque.
          </p>
        )}
      </section>
    </div>
  );
}
