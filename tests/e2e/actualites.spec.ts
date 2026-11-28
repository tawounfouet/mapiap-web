import { expect, test } from "@playwright/test";

const expectedDemoSlugs = [
  "demo-facturation-electronique-2026",
  "demo-ifrs18-etats-financiers",
  "demo-rgpd-formulaire-contact",
];

test("actualites preview clearly labels three demo cards", async ({ page }) => {
  await page.goto("/actualites");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Actualités & publications",
    }),
  ).toBeVisible();

  await expect(
    page.getByText("Démonstration - aucun article approuvé par MAPIAP"),
  ).toBeVisible();

  await expect(page.getByText("Article démo")).toHaveCount(3);
  await expect(page.getByRole("link", { name: "Lire l’exemple" })).toHaveCount(
    3,
  );

  for (const slug of expectedDemoSlugs) {
    await expect(
      page.locator('a[href="/actualites/' + slug + '"]'),
    ).toHaveCount(1);
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(overflow).toBe(false);
});

test("preview demo article is readable with original source and noindex", async ({
  page,
}) => {
  await page.goto("/actualites/demo-ifrs18-etats-financiers");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "IFRS 18 : vers une présentation renouvelée des résultats",
    }),
  ).toBeVisible();

  await expect(
    page.getByText("Démonstration - article non publié par MAPIAP"),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: /Consulter la source : IFRS Foundation/ }),
  ).toHaveAttribute(
    "href",
    "https://www.ifrs.org/projects/completed-projects/2024/primary-financial-statements/",
  );

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("demo entries remain accessible from mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/actualites");
  await expect(page.getByRole("link", { name: "Lire l’exemple" })).toHaveCount(
    3,
  );

  const hasOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasOverflow).toBe(false);
});

test("fictitious historical slugs stay unavailable", async ({ page }) => {
  for (const slug of ["article-01-a-valider", "article-02-a-valider"]) {
    const response = await page.goto("/actualites/" + slug);
    expect(response?.status()).toBe(404);
  }
});

test("unknown article slug returns 404", async ({ page }) => {
  const response = await page.goto("/actualites/article-inconnu");
  expect(response?.status()).toBe(404);
});

test("homepage does not represent demo stories as approved cabinet news", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByText("Aucune publication pour le moment.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText("Innovation et performance : quels leviers pour 2024 ?"),
  ).toHaveCount(0);
});
