import { describe, expect, it } from "vitest";

import { expertises } from "./expertises";
import {
  expertiseScopeVisuals,
  getExpertiseScopeVisual,
} from "./expertise-scope-visuals";

describe("expertise scope visuals", () => {
  it("defines one local image and editorial provenance per expertise", () => {
    expect(Object.keys(expertiseScopeVisuals)).toHaveLength(expertises.length);

    for (const { slug } of expertises) {
      const visual = getExpertiseScopeVisual(slug);
      expect(visual).toBeDefined();
      expect(visual?.image).toMatch(/^\/media\/expertises\/.+\.webp$/);
      expect(visual?.alt.length).toBeGreaterThan(15);
      expect(visual?.tags).toHaveLength(3);
      expect(visual?.sourceUrl).toMatch(/^https:\/\/www\.pexels\.com\/photo\//);
      expect(visual?.licenseUrl).toBe("https://www.pexels.com/license/");
      expect(visual?.photographer.length).toBeGreaterThan(2);
    }
  });

  it("does not invent a visual for an unknown expertise", () => {
    expect(getExpertiseScopeVisual("missing")).toBeUndefined();
  });
});
