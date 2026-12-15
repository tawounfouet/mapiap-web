"use client";

import { useEffect } from "react";

export function ContinueToAdmin({ next }: { next: string }) {
  useEffect(() => {
    window.location.replace(next);
  }, [next]);

  return (
    <main className="mx-auto max-w-lg p-8">
      <a className="text-brand-teal-dark underline" href={next}>
        Continuer vers l’administration
      </a>
    </main>
  );
}
