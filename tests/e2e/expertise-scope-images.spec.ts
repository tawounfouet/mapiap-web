import { expect, test } from "@playwright/test";

const expertises = [
  "comptabilite-accompagnement-tpe-pme",
  "consolidation-comptes-groupe",
  "fiscalite-juridique-social",
  "audit-evaluation-conseil-financier",
] as const;

for (const slug of expertises) {
  test(`${slug} renders its licensed photo beside the scope content`, async ({
    page,
  }) => {
    await page.goto(`/expertises/${slug}`);

    const section = page.locator(
      'section[aria-labelledby="expertise-detail-content-title"]',
    );
    await expect(
      section.getByRole("heading", {
        level: 2,
        name: "Notre accompagnement",
      }),
    ).toBeVisible();

    const photograph = section.locator("figure img");
    await expect(photograph).toHaveCount(1);
    await expect(photograph).toHaveAttribute("alt", /\S{12,}/);
    await expect(photograph).toBeVisible();
    await photograph.scrollIntoViewIfNeeded();

    await expect
      .poll(
        () =>
          photograph.evaluate(
            (image: HTMLImageElement) =>
              image.complete && image.naturalWidth > 0,
          ),
        { message: "The locally hosted Pexels photo should load" },
      )
      .toBe(true);

    const imageSrc = await photograph.getAttribute("src");
    expect(imageSrc).toContain("media");
    expect(imageSrc).toContain("expertises");

    await expect(
      section.getByLabel("Thématiques de cette expertise").locator("span"),
    ).toHaveCount(3);
  });
}

test("the fiscal, legal and social sections retain all three subjects", async ({
  page,
}) => {
  await page.goto("/expertises/fiscalite-juridique-social");

  for (const heading of ["Fiscalité", "Juridique", "Social"]) {
    await expect(
      page.getByRole("heading", { name: heading, level: 3 }),
    ).toBeVisible();
  }
  await expect(
    page.getByText("En traitant ces trois domaines ensemble", { exact: false }),
  ).toBeVisible();
});

for (const width of [320, 390, 768, 1024, 1440] as const) {
  test(`expertise photo layout is responsive at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const slug of [
      "fiscalite-juridique-social",
      "consolidation-comptes-groupe",
    ]) {
      await page.goto(`/expertises/${slug}`);

      await expect(
        page.getByRole("heading", { name: "Notre accompagnement" }),
      ).toBeVisible();

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        ),
      ).toBe(false);
    }
  });
}
