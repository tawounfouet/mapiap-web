"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { manageMessage } from "@/features/contact/server/manage-messages";

function value(form: FormData, key: string): string {
  const raw = form.get(key);
  return typeof raw === "string" ? raw : "";
}

export async function manageMessageAction(form: FormData): Promise<void> {
  const id = value(form, "id");
  if (!/^[a-f0-9-]{36}$/i.test(id))
    redirect("/admin/messages?erreur=INVALID_INPUT");

  const result = await manageMessage({
    id,
    expectedStatus: value(form, "expectedStatus"),
    expectedPriority: value(form, "expectedPriority"),
    nextStatus: value(form, "nextStatus"),
    nextPriority: value(form, "nextPriority"),
    internalNote: value(form, "internalNote"),
  });
  const path = "/admin/messages/" + id;

  if (!result.ok) redirect(path + "?erreur=" + result.code);
  revalidatePath("/admin/messages");
  revalidatePath(path);
  redirect(path + "?enregistre=1");
}
