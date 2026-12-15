"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { adminReturnPath } from "@/features/admin/model/return-path";
import { getManagedAuth } from "@/lib/auth/server";
import type { SignInState } from "@/features/admin/model/sign-in-state";

const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(512),
});

export async function signInAdmin(
  _previous: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const result = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!result.success) {
    return { error: "Vérifiez votre adresse et votre mot de passe." };
  }

  const auth = getManagedAuth();
  if (!auth) {
    return { error: "Connexion momentanément indisponible." };
  }

  try {
    const { error } = await auth.signIn.email(result.data);
    if (error) {
      // Do not leak whether the email address exists.
      return { error: "Identifiants invalides ou compte non autorisé." };
    }
  } catch {
    return { error: "Connexion momentanément indisponible." };
  }

  // This redirect is not proof of application authorization. The /admin
  // layout queries the MAPIAP roles on every subsequent request.
  redirect(adminReturnPath(formData.get("next")));
}

export async function signOutAdmin() {
  const auth = getManagedAuth();
  if (!auth) {
    redirect("/admin/indisponible");
  }

  let signedOut = false;
  try {
    const { error } = await auth.signOut();
    signedOut = !error;
  } catch {
    // Never claim a successful logout if Neon Auth could not revoke the session.
  }

  redirect(signedOut ? "/admin/connexion" : "/admin/indisponible");
}
