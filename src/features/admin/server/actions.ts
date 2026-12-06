"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { getManagedAuth } from "@/lib/auth/server";

const credentialsSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(512),
});

export interface SignInState {
  error: string | null;
}

export const initialSignInState: SignInState = { error: null };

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
  redirect("/admin");
}

export async function signOutAdmin() {
  const auth = getManagedAuth();
  if (auth) {
    try {
      await auth.signOut();
    } catch {
      // The next protected request still requires a valid session and role.
    }
  }
  redirect("/admin/connexion");
}
