import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { cabinetContent } from "@/content/cabinet";

import { BrandPillarsSection } from "./brand-pillars-section";

describe("BrandPillarsSection", () => {
  it("preserves the three pillars and the institutional copy", () => {
    render(<BrandPillarsSection content={cabinetContent.pillars} />);

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Expertise. Innovation. Performance.",
      }),
    ).toBeInTheDocument();

    for (const pillar of cabinetContent.pillars.items) {
      expect(
        screen.getByRole("heading", { level: 3, name: pillar.title }),
      ).toBeInTheDocument();
      expect(screen.getByText(pillar.description)).toBeInTheDocument();
    }
  });

  it("uses equal neutral borders and no horizontal top accent", () => {
    const { container } = render(
      <BrandPillarsSection content={cabinetContent.pillars} />,
    );

    const cards = container.querySelectorAll("article");
    expect(cards).toHaveLength(3);

    for (const card of cards) {
      expect(card.className).toContain("rounded-2xl");
      expect(card.className).not.toContain("border-t-2");
      expect(card.className).not.toContain("border-t-brand-teal");
    }
  });
});
