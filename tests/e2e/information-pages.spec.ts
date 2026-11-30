import { expect, test } from "@playwright/test";

test("the accessibility page reports an audit pending rather than invented compliance", async ({
  page,
}) => {
  await page.goto("/accessibilite");

  await expect(
    page.getByRole("heading", { name: "Accessibilité", level: 1 }),
  ).toBeVisible();

  for (const section of [
    "État de conformité",
    "Améliorations techniques et navigation",
    "Évaluation et audit",
    "Retour d’information et contact",
    "Voies de recours",
  ]) {
    await expect(
      page.getByRole("heading", { name: section, level: 2 }),
    ).toBeVisible();
  }

  await expect(page.locator('[data-release-blocker="RC-014"]')).toBeVisible();
  await expect(page.getByText("100 % des critères RGAA")).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(
    page.getByRole("link", { name: "page Contact" }),
  ).toHaveAttribute("href", "/contact");
});

test("human sitemap includes the current navigation and the four expertise routes", async ({
  page,
}) => {
  await page.goto("/plan-du-site");

  await expect(
    page.getByRole("heading", { name: "Plan du site", level: 1 }),
  ).toBeVisible();

  const sitemap = page.getByRole("navigation", {
    name: "Rubriques du plan du site",
  });
  const expertiseLinks = sitemap.locator('a[href^="/expertises/"]');

  await expect(expertiseLinks).toHaveCount(4);
  await expect(
    sitemap.getByRole("link", { name: "Accessibilité" }),
  ).toHaveAttribute("href", "/accessibilite");
  await expect(
    sitemap.getByRole("link", { name: "Politique de confidentialité" }),
  ).toHaveAttribute("href", "/politique-de-confidentialite");

  await expect(
    page.getByRole("link", { name: "Consulter sitemap.xml" }),
  ).toHaveAttribute("href", "/sitemap.xml");
});

test("footer links to legal pages, accessibility and the human sitemap", async ({
  page,
}) => {
  await page.goto("/");

  const footer = page.getByRole("contentinfo");
  for (const [label, href] of [
    ["Mentions légales", "/mentions-legales"],
    ["Politique de confidentialité", "/politique-de-confidentialite"],
    ["Accessibilité", "/accessibilite"],
    ["Plan du site", "/plan-du-site"],
  ] as const) {
    await expect(footer.getByRole("link", { name: label })).toHaveAttribute(
      "href",
      href,
    );
  }
});

test("robots text blocks unconfigured staging and sitemap XML stays accessible", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).not.toContain("expertise-01-a-valider");
});

for (const pathname of [
  "/accessibilite",
  "/plan-du-site",
  "/politique-de-confidentialite",
] as const) {
  for (const width of [320, 390, 768, 1440] as const) {
    test(
      pathname + " avoids horizontal overflow at " + width + "px",
      async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(pathname);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth > window.innerWidth,
          ),
        ).toBe(false);
      },
    );
  }
}
