import { describe, expect, it } from "vitest";

import { expertises } from "./expertises";
import {
  expertiseScopePresentation,
  getExpertiseScopePresentation,
} from "./expertise-scope-presentation";

describe("expertise scope presentation", () => {
  it("defines a clear heading for each topic card without duplicating body copy", () => {
    expect(Object.keys(expertiseScopePresentation)).toHaveLength(4);

    for (const expertise of expertises) {
      const presentation = getExpertiseScopePresentation(expertise.slug);
      expect(presentation).toBeDefined();

      const expectedCards =
        expertise.slug === "fiscalite-juridique-social"
          ? expertise.body.length - 1
          : expertise.body.length;
      expect(presentation.cardHeadings).toHaveLength(expectedCards);

      for (const heading of presentation.cardHeadings) {
        expect(heading.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it("keeps the Fiscalité page as the portrait reference", () => {
    expect(expertiseScopePresentation["fiscalite-juridique-social"]).toEqual({
      cardHeadings: ["Fiscalité", "Juridique", "Social"],
      imageAspect: "portrait",
    });
  });

  it("uses a shorter image crop for shorter editorial content", () => {
    expect(
      expertiseScopePresentation["audit-evaluation-conseil-financier"]
        .imageAspect,
    ).toBe("landscape");
    expect(
      expertiseScopePresentation["consolidation-comptes-groupe"].imageAspect,
    ).toBe("square");
  });
});
