import { describe, expect, it } from "vitest";

import { articleDraftSchema, asArticleParagraphs } from "./article";

describe("B05 - contrat éditorial", () => {
  const valid = {
    title: "Pilotage et gouvernance",
    slug: "pilotage-et-gouvernance",
    excerpt: "Une présentation des principes.",
    body: "Premier paragraphe.\n\nSecond paragraphe.",
  };

  it("valide un brouillon complet", () => {
    expect(articleDraftSchema.safeParse(valid).success).toBe(true);
  });

  it("refuse les slugs non normalisés et les textes vides", () => {
    expect(
      articleDraftSchema.safeParse({ ...valid, slug: "../secret" }).success,
    ).toBe(false);
    expect(articleDraftSchema.safeParse({ ...valid, title: "" }).success).toBe(
      false,
    );
    expect(articleDraftSchema.safeParse({ ...valid, body: " " }).success).toBe(
      false,
    );
  });

  it("conserve l'ordre des paragraphes et élimine les blancs", () => {
    expect(asArticleParagraphs(" A \n\n \n\n B ")).toEqual(["A", "B"]);
  });
});
