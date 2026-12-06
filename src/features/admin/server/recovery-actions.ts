"use server";

import { z } from "zod";

import { getManagedAuth } from "@/lib/auth/server";

export interface RecoveryState {
  error: string | null;
  success: boolean;
}

const emailSchema = z.email().max(254);
const otpSchema = z.string().trim().regex(/^[0-9]{6,8}$/);
const passwordSchema = z.string().min(12).max(512);

export async function sendPasswordResetCode(
  _previous: RecoveryState,
  formData: FormData,
): Promise<RecoveryState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { error: "Adresse e-mail invalide.", success: false };
  const auth = getManagedAuth();
  if (!auth) return { error: "Authentification indisponible.", success: false };
  try {
    await auth.emailOtp.sendVerificationOtp({
      email: email.data,
      type: "forget-password",
    });
  } catch {
    // Do not disclose whether the account exists or the OTP was dispatched.
  }
  return { error: null, success: true };
}

export async function resetAdminPassword(
  _previous: RecoveryState,
  formData: FormData,
): Promise<RecoveryState> {
  const result = z.object({
    email: emailSchema,
    otp: otpSchema,
    password: passwordSchema,
    confirm: passwordSchema,
  }).refine((value) => value.password === value.confirm).safeParse({
    email: formData.get("email"),
    otp: formData.get("otp"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!result.success) {
    return { error: "Vérifiez le code, le mot de passe de 12 caractères minimum et sa confirmation.", success: false };
  }
  const auth = getManagedAuth();
  if (!auth) return { error: "Authentification indisponible.", success: false };
  try {
    const { error } = await auth.emailOtp.resetPassword({
      email: result.data.email,
      otp: result.data.otp,
      password: result.data.password,
    });
    if (error) return { error: "Code invalide, expiré ou réinitialisation refusée.", success: false };
    return { error: null, success: true };
  } catch {
    return { error: "La réinitialisation est momentanément indisponible.", success: false };
  }
}

export async function sendEmailVerificationCode(
  _previous: RecoveryState,
  formData: FormData,
): Promise<RecoveryState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success) return { error: "Adresse e-mail invalide.", success: false };
  const auth = getManagedAuth();
  if (!auth) return { error: "Authentification indisponible.", success: false };
  try {
    await auth.emailOtp.sendVerificationOtp({
      email: email.data,
      type: "email-verification",
    });
  } catch {
    // Return the same result regardless of account existence.
  }
  return { error: null, success: true };
}

export async function verifyAdminEmail(
  _previous: RecoveryState,
  formData: FormData,
): Promise<RecoveryState> {
  const result = z.object({ email: emailSchema, otp: otpSchema }).safeParse({
    email: formData.get("email"),
    otp: formData.get("otp"),
  });
  if (!result.success) return { error: "Adresse ou code invalide.", success: false };
  const auth = getManagedAuth();
  if (!auth) return { error: "Authentification indisponible.", success: false };
  try {
    const { error } = await auth.emailOtp.verifyEmail(result.data);
    if (error) return { error: "Code invalide ou expiré.", success: false };
    return { error: null, success: true };
  } catch {
    return { error: "La vérification est momentanément indisponible.", success: false };
  }
}
