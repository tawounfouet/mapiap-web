"use server";

import { z } from "zod";

import { getManagedAuth } from "@/lib/auth/server";

export type ActivationState = {
  status: "idle" | "sent" | "unavailable";
  message: string;
};

const GENERIC_SUCCESS =
  "Si cette adresse est habilitée et que le service est disponible, un lien de connexion temporaire lui sera envoyé.";

export async function requestAdminActivationLink(
  _previous: ActivationState,
  formData: FormData,
): Promise<ActivationState> {
  const submitted = formData.get("email");
  const parsed = z
    .email()
    .max(254)
    .safeParse(
      typeof submitted === "string" ? submitted.trim().toLowerCase() : "",
    );
  if (!parsed.success) {
    return {
      status: "unavailable",
      message: "Vérifiez le format de l'adresse e-mail.",
    };
  }

  const allowed = process.env.MAPIAP_FIRST_ADMIN_EMAIL?.trim().toLowerCase();
  if (!allowed || process.env.VERCEL_ENV === "production") {
    return {
      status: "unavailable",
      message: "L'activation n'est pas disponible sur cet environnement.",
    };
  }
  if (process.env.MAPIAP_AUTHZ_NEON_BRANCH_ID !== "br-tiny-lab-bgnhrra9") {
    return {
      status: "unavailable",
      message: "L'environnement de recette n'est pas configuré.",
    };
  }

  // Never disclose whether an address exists or is the invited first admin.
  if (parsed.data !== allowed) {
    return { status: "sent", message: GENERIC_SUCCESS };
  }

  const auth = getManagedAuth();
  if (!auth) {
    return {
      status: "unavailable",
      message: "Le service d'authentification est indisponible.",
    };
  }

  try {
    const { error } = await auth.signIn.magicLink({
      email: parsed.data,
      callbackURL: "/admin/activation-verification",
    });
    if (error) {
      return {
        status: "unavailable",
        message: "Le service d'envoi est indisponible. Réessayez plus tard.",
      };
    }
  } catch {
    return {
      status: "unavailable",
      message: "Le service d'envoi est indisponible. Réessayez plus tard.",
    };
  }

  return { status: "sent", message: GENERIC_SUCCESS };
}
