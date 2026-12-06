"use server";

import { z } from "zod";

import { getManagedAuth } from "@/lib/auth/server";

export interface RecoveryState {
  error: string | null;
  success: boolean;
}

const emailSchema = z.email().max(254);
const otpSchema = z
  .string()
  .trim()
  .regex(/^[0-9]{6,8}$/);
const passwordSchema = z.string().min(12).max(512);

type OtpResult = { error?: unknown };
interface NeonEmailOtp {
  sendVerificationOtp(input: {
    email: string;
    type: "email-verification";
  }): Promise<OtpResult>;
  resetPassword(input: {
    email: string;
    otp: string;
    password: string;
  }): Promise<OtpResult>;
  verifyEmail(input: { email: string; otp: string }): Promise<OtpResult>;
}

/**
 * The installed SDK exposes emailOtp as unknown in the server proxy typing.
 * Narrow the runtime API before invoking the documented Neon endpoints.
 */
function getEmailOtpApi(): NeonEmailOtp | null {
  const auth = getManagedAuth();
  if (!auth) return null;
  const value: unknown = auth.emailOtp;
  if (!value || typeof value !== "object") return null;
  const methods = value as Record<string, unknown>;
  if (
    typeof methods.sendVerificationOtp !== "function" ||
    typeof methods.resetPassword !== "function" ||
    typeof methods.verifyEmail !== "function"
  )
    return null;
  return value as NeonEmailOtp;
}

export async function sendPasswordResetCode(
  _previous: RecoveryState,
  formData: FormData,
): Promise<RecoveryState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success)
    return { error: "Adresse e-mail invalide.", success: false };
  const auth = getManagedAuth();
  if (!auth) return { error: "Authentification indisponible.", success: false };
  try {
    const baseUrl = process.env.NEON_AUTH_BASE_URL;
    if (baseUrl) {
      // @neon/auth@0.8.2 does not expose a typed reset-OTP request method.
      // Neon Managed Better Auth uses the public plugin endpoint below.
      const endpoint = new URL(
        "email-otp/request-password-reset",
        baseUrl.endsWith("/") ? baseUrl : baseUrl + "/",
      );
      await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.data }),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });
    }
  } catch {
    // Do not disclose whether the account exists or the OTP was dispatched.
  }
  return { error: null, success: true };
}

export async function resetAdminPassword(
  _previous: RecoveryState,
  formData: FormData,
): Promise<RecoveryState> {
  const result = z
    .object({
      email: emailSchema,
      otp: otpSchema,
      password: passwordSchema,
      confirm: passwordSchema,
    })
    .refine((value) => value.password === value.confirm)
    .safeParse({
      email: formData.get("email"),
      otp: formData.get("otp"),
      password: formData.get("password"),
      confirm: formData.get("confirm"),
    });
  if (!result.success) {
    return {
      error:
        "Vérifiez le code, le mot de passe de 12 caractères minimum et sa confirmation.",
      success: false,
    };
  }
  const otp = getEmailOtpApi();
  if (!otp) return { error: "Authentification indisponible.", success: false };
  try {
    const { error } = await otp.resetPassword({
      email: result.data.email,
      otp: result.data.otp,
      password: result.data.password,
    });
    if (error)
      return {
        error: "Code invalide, expiré ou réinitialisation refusée.",
        success: false,
      };
    return { error: null, success: true };
  } catch {
    return {
      error: "La réinitialisation est momentanément indisponible.",
      success: false,
    };
  }
}

export async function sendEmailVerificationCode(
  _previous: RecoveryState,
  formData: FormData,
): Promise<RecoveryState> {
  const email = emailSchema.safeParse(formData.get("email"));
  if (!email.success)
    return { error: "Adresse e-mail invalide.", success: false };
  const otp = getEmailOtpApi();
  if (!otp) return { error: "Authentification indisponible.", success: false };
  try {
    await otp.sendVerificationOtp({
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
  if (!result.success)
    return { error: "Adresse ou code invalide.", success: false };
  const otp = getEmailOtpApi();
  if (!otp) return { error: "Authentification indisponible.", success: false };
  try {
    const { error } = await otp.verifyEmail(result.data);
    if (error) return { error: "Code invalide ou expiré.", success: false };
    return { error: null, success: true };
  } catch {
    return {
      error: "La vérification est momentanément indisponible.",
      success: false,
    };
  }
}
