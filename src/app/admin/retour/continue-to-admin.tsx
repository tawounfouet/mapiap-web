"use client";

import { useEffect, useRef, useState } from "react";

import { adminSignInPath } from "@/features/admin/model/return-path";

export function ContinueToAdmin({ next }: { next: string }) {
  const started = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function finishSignIn() {
      const callback = new URL(window.location.href);
      const verifier = callback.searchParams.get("neon_auth_session_verifier");
      if (verifier) {
        callback.searchParams.delete("neon_auth_session_verifier");
        window.history.replaceState(window.history.state, "", callback.href);

        const session = new URL("/api/auth/get-session", callback.origin);
        session.searchParams.set("neon_auth_session_verifier", verifier);
        const response = await fetch(session, { cache: "no-store" });
        if (!response.ok || !(await response.json())?.user?.emailVerified) {
          setFailed(true);
          return;
        }
      }

      window.location.replace(next);
    }

    void finishSignIn().catch(() => setFailed(true));
  }, [next]);

  if (failed) {
    return (
      <main className="mx-auto max-w-lg space-y-4 p-8">
        <p role="alert">Le lien a expiré ou a déjà été utilisé.</p>
        <a
          className="text-brand-teal-dark underline"
          href={adminSignInPath(next)}
        >
          Demander un nouveau lien
        </a>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg space-y-4 p-8">
      <p role="status">Connexion à l’administration en cours…</p>
      <noscript>
        Activez JavaScript, puis ouvrez de nouveau le lien de connexion.
      </noscript>
    </main>
  );
}
