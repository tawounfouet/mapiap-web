"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  saveEditorialDraft,
  transitionEditorialArticle,
} from "@/features/editorial/server/editorial-service";

function formText(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

export async function saveArticleAction(form: FormData) {
  const id = formText(form, "id") || undefined;
  const version = id ? Number(formText(form, "version")) : undefined;
  const result = await saveEditorialDraft(
    {
      title: formText(form, "title"),
      slug: formText(form, "slug"),
      excerpt: formText(form, "excerpt"),
      body: formText(form, "body"),
    },
    id,
    version,
  );

  if (!result.ok) {
    redirect("/admin/actualites?erreur=" + encodeURIComponent(result.code));
  }
  revalidatePath("/admin/actualites");
  redirect("/admin/actualites/" + result.id);
}

export async function transitionArticleAction(form: FormData) {
  const id = formText(form, "id");
  const next = formText(form, "next");
  if (next !== "in_review" && next !== "approved" && next !== "published") {
    redirect("/admin/actualites?erreur=INVALID_TRANSITION");
  }
  const result = await transitionEditorialArticle(id, next);
  if (!result.ok) {
    redirect("/admin/actualites?erreur=" + encodeURIComponent(result.code));
  }
  revalidatePath("/admin/actualites");
  revalidatePath("/admin/actualites/" + result.id);
  if (next === "published") {
    revalidatePath("/actualites");
    revalidatePath("/actualites/" + result.slug);
  }
  redirect("/admin/actualites/" + result.id);
}
