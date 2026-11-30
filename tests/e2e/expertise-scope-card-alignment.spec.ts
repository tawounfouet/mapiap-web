import { expect, test } from "@playwright/test";

const expected = [
  {
    slug: "comptabilite-accompagnement-tpe-pme",
    topics: [
      "Une comptabilité fiable",
      "Des indicateurs pour piloter",
      "Un interlocuteur dédié",
    ],
    aspect: "square",
    excerpt: "Nous analysons vos circuits d’information",
  },
  {
    slug: "consolidation-comptes-groupe",
    topics: [
      "Périmètre et retraitements",
      "Reporting et organisation",
      "Une méthode reproductible",
    ],
    aspect: "square",
    excerpt: "Cela suppose de définir le périmètre du groupe",
  },
  {
    slug: "fiscalite-juridique-social",
    topics: ["Fiscalité", "Juridique", "Social"],
    aspect: "portrait",
    excerpt: "En traitant ces trois domaines ensemble",
  },
  {
    slug: "audit-evaluation-conseil-financier",
    topics: ["Analyse et sécurisation", "Prévisions et financement"],
    aspect: "landscape",
    excerpt: "Nous vous remettons une analyse chiffrée et argumentée",
  },
] as const;

for (const expertise of expected) {
  test(`${expertise.slug} aligns topic cards and photo with the Fiscalité reference`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/expertises/${expertise.slug}`);

    const scope = page.locator(
      'section[aria-labelledby="expertise-detail-content-title"]',
    );
    const cards = scope.getByTestId("expertise-scope-card");
    await expect(cards).toHaveCount(expertise.topics.length);

    for (const [index, title] of expertise.topics.entries()) {
      await expect(
        cards.nth(index).getByRole("heading", {
          name: title,
          level: 3,
        }),
      ).toBeVisible();

      // Every card retains its client-supplied body text.
      await expect(cards.nth(index).locator("p")).not.toBeEmpty();
    }

    await expect(
      scope.getByText(expertise.excerpt, { exact: false }),
    ).toBeVisible();
    await expect(scope.locator("figure img")).toBeVisible();

    const bounds = await scope
      .getByTestId("expertise-scope-photo")
      .boundingBox();
    expect(bounds).not.toBeNull();

    if (bounds) {
      const ratio = bounds.width / bounds.height;
      if (expertise.aspect === "portrait") {
        expect(ratio).toBeLessThan(0.9);
      } else if (expertise.aspect === "square") {
        expect(ratio).toBeGreaterThan(0.95);
        expect(ratio).toBeLessThan(1.05);
      } else {
        expect(ratio).toBeGreaterThan(1.2);
      }
    }
  });
}

test("Fiscalité retains its untouched closing paragraph outside the cards", async ({
  page,
}) => {
  await page.goto("/expertises/fiscalite-juridique-social");
  const scope = page.locator(
    'section[aria-labelledby="expertise-detail-content-title"]',
  );

  await expect(scope.getByTestId("expertise-scope-card")).toHaveCount(3);
  const conclusion = scope.getByText(
    "En traitant ces trois domaines ensemble",
    { exact: false },
  );
  await expect(conclusion).toBeVisible();

  for (const card of await scope.getByTestId("expertise-scope-card").all()) {
    await expect(card).not.toContainText(
      "En traitant ces trois domaines ensemble",
    );
  }
});

for (const width of [320, 390, 768, 1440] as const) {
  test(`all aligned expertise pages avoid overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const expertise of expected) {
      await page.goto(`/expertises/${expertise.slug}`);
      await expect(
        page.getByRole("heading", {
          name: "Notre accompagnement",
          level: 2,
        }),
      ).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
    }
  });
}
