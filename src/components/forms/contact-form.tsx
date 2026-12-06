"use client";

import { Send } from "lucide-react";
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

import {
  initialContactFormState,
  type ContactFieldName,
  type ContactFormState,
} from "@/features/contact/model/contact";
import { submitContactForm } from "@/features/contact/server/submit-contact";
import { cn } from "@/lib/utils/cn";

const inputClassName =
  "border-border bg-white text-foreground placeholder:text-muted-foreground min-h-11 w-full rounded-md border px-3.5 py-2.5 outline-none transition-colors focus-visible:border-brand-teal focus-visible:ring-2 focus-visible:ring-brand-teal/25 aria-[invalid=true]:border-red-600";

function firstError(state: ContactFormState, field: ContactFieldName) {
  return state.fieldErrors?.[field]?.[0];
}

function FieldError({
  id,
  message,
}: {
  id: string;
  message: string | undefined;
}) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-2 text-sm font-medium text-red-700" id={id} role="alert">
      {message}
    </p>
  );
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className="text-red-700">
      {" "}
      *
    </span>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      className="bg-brand-teal-dark hover:bg-brand-navy inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md px-6 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      disabled={pending}
      type="submit"
    >
      {pending ? "Envoi en cours…" : "Envoyer la demande"}
      <Send aria-hidden size={16} />
    </button>
  );
}

export function ContactForm() {
  const [state, formAction] = useActionState(
    submitContactForm,
    initialContactFormState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const submissionIdRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (submissionIdRef.current && !submissionIdRef.current.value) {
      submissionIdRef.current.value = crypto.randomUUID();
    }
    if (state.status === "success") {
      formRef.current?.reset();
      if (submissionIdRef.current)
        submissionIdRef.current.value = crypto.randomUUID();
    }
    if (state.status === "invalid") {
      formRef.current
        ?.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?.focus();
    }
  }, [state]);

  const fullNameError = firstError(state, "fullName");
  const emailError = firstError(state, "email");
  const organizationError = firstError(state, "organization");
  const phoneError = firstError(state, "phone");
  const messageError = firstError(state, "message");
  const privacyError = firstError(state, "privacyAccepted");

  return (
    <form action={formAction} className="space-y-6" noValidate ref={formRef}>
      <input name="submissionId" ref={submissionIdRef} type="hidden" />
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="website">Site internet</label>
        <input
          autoComplete="off"
          id="website"
          name="website"
          tabIndex={-1}
          type="text"
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            className="mb-2 block text-sm font-semibold"
            htmlFor="fullName"
          >
            Nom complet
            <RequiredMark />
          </label>
          <input
            aria-describedby={`fullName-help${fullNameError ? " fullName-error" : ""}`}
            aria-invalid={Boolean(fullNameError)}
            autoComplete="name"
            className={inputClassName}
            id="fullName"
            name="fullName"
            placeholder="Ex. : Marie Dupont"
            required
            type="text"
          />
          <p
            className="text-brand-gray mt-1.5 text-xs leading-5"
            id="fullName-help"
          >
            Indiquez le prénom et le nom de la personne à contacter.
          </p>
          <FieldError id="fullName-error" message={fullNameError} />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor="email">
            Email
            <RequiredMark />
          </label>
          <input
            aria-describedby={`email-help${emailError ? " email-error" : ""}`}
            aria-invalid={Boolean(emailError)}
            autoComplete="email"
            className={inputClassName}
            id="email"
            name="email"
            placeholder="Ex. : marie.dupont@entreprise.fr"
            required
            type="email"
          />
          <p
            className="text-brand-gray mt-1.5 text-xs leading-5"
            id="email-help"
          >
            Cette adresse servira à vous répondre.
          </p>
          <FieldError id="email-error" message={emailError} />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            className="mb-2 block text-sm font-semibold"
            htmlFor="organization"
          >
            Organisation
          </label>
          <input
            aria-describedby={`organization-help${organizationError ? " organization-error" : ""}`}
            aria-invalid={Boolean(organizationError)}
            autoComplete="organization"
            className={inputClassName}
            id="organization"
            name="organization"
            placeholder="Ex. : Société ABC (facultatif)"
            type="text"
          />
          <p
            className="text-brand-gray mt-1.5 text-xs leading-5"
            id="organization-help"
          >
            Facultatif. Nom de l’entreprise ou de la structure concernée.
          </p>
          <FieldError id="organization-error" message={organizationError} />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor="phone">
            Téléphone
          </label>
          <input
            aria-describedby={`phone-help${phoneError ? " phone-error" : ""}`}
            aria-invalid={Boolean(phoneError)}
            autoComplete="tel"
            className={inputClassName}
            id="phone"
            name="phone"
            placeholder="Ex. : +33 6 00 00 00 00"
            type="tel"
          />
          <p
            className="text-brand-gray mt-1.5 text-xs leading-5"
            id="phone-help"
          >
            Facultatif. Avec l’indicatif pays si vous êtes hors de France.
          </p>
          <FieldError id="phone-error" message={phoneError} />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor="message">
          Votre demande
          <RequiredMark />
        </label>
        <textarea
          aria-describedby={`message-help${messageError ? " message-error" : ""}`}
          aria-invalid={Boolean(messageError)}
          className={cn(inputClassName, "min-h-40 resize-y")}
          id="message"
          name="message"
          placeholder="Ex. : Nous souhaitons être accompagnés pour la consolidation des comptes de notre groupe…"
          required
        />
        <p
          className="text-brand-gray mt-1.5 text-xs leading-5"
          id="message-help"
        >
          20 caractères minimum. Présentez le contexte et l’objectif, sans
          transmettre de documents sensibles.
        </p>
        <FieldError id="message-error" message={messageError} />
      </div>

      <div className="border-border bg-surface-muted rounded-lg border p-4">
        <label
          className="flex items-start gap-3 text-sm leading-6"
          htmlFor="privacy"
        >
          <input
            aria-describedby={privacyError ? "privacy-error" : undefined}
            aria-invalid={Boolean(privacyError)}
            className="accent-brand-teal-dark mt-1 size-4 shrink-0"
            id="privacy"
            name="privacyAccepted"
            required
            type="checkbox"
          />
          <span>
            J’accepte que les informations saisies soient utilisées uniquement
            pour répondre à ma demande.
          </span>
        </label>
        <FieldError id="privacy-error" message={privacyError} />
      </div>

      {state.status !== "idle" && state.message ? (
        <div
          aria-live="polite"
          className={cn(
            "rounded-lg border p-4 text-sm font-medium",
            state.status === "success"
              ? "border-green-200 bg-green-50 text-green-900"
              : "border-red-200 bg-red-50 text-red-900",
          )}
          role={state.status === "success" ? "status" : "alert"}
        >
          {state.message}
        </div>
      ) : null}

      <p className="text-brand-gray text-xs leading-6">
        Pour en savoir plus sur l’utilisation de vos données, consultez notre{" "}
        <Link
          className="text-brand-teal-dark font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          href="/politique-de-confidentialite"
        >
          politique de confidentialité
        </Link>
        .
      </p>

      <SubmitButton />
    </form>
  );
}
