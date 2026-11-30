import { describe, expect, it } from "vitest";

import { yvesTchamoContent } from "./yves-tchamo";

describe("parcours public Yves TCHAMO", () => {
  it("reprend les quatre expériences et les trois diplômes documentés", () => {
    expect(yvesTchamoContent.experience.items).toHaveLength(4);
    expect(yvesTchamoContent.experience.items[0].organization).toBe(
      "Cabinet A2CS",
    );
    expect(yvesTchamoContent.experience.items[3].organization).toBe(
      "Cabinet LHECC",
    );
    expect(
      yvesTchamoContent.qualifications.items.map(({ acronym }) => acronym),
    ).toEqual(["DEC", "DSCG", "DCG"]);
  });

  it("oriente vers les pages Expertises réelles sans afficher les coordonnées privées", () => {
    expect(yvesTchamoContent.specialisms.items).toHaveLength(4);
    for (const item of yvesTchamoContent.specialisms.items) {
      expect(item.href).toMatch(/^\/expertises\//);
    }

    const publicContent = JSON.stringify(yvesTchamoContent);
    expect(publicContent).not.toContain("expert_tchamo@yahoo.fr");
    expect(publicContent).not.toContain("54 Rue Victor");
    expect(publicContent).not.toContain("07.69.25.62.10");
  });
});
