import { expect, test } from "@playwright/test";

test("the Cabinet founder link opens Yves TCHAMO's dedicated profile", async ({
  page,
}) => {
  await page.goto("/cabinet");

  const founderLink = page.getByRole("link", {
    name: "Découvrir le parcours d'Yves TCHAMO",
  });
  await expect(founderLink).toHaveAttribute("href", "/cabinet/yves-tchamo");
  await founderLink.click();

  await expect(page).toHaveURL(/\/cabinet\/yves-tchamo$/);
  await expect(
    page.getByRole("heading", { name: "Yves TCHAMO", level: 1 }),
  ).toBeVisible();

  await expect(
    page.getByRole("heading", { name: "Parcours professionnel", level: 2 }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Diplômes et qualifications", level: 2 }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Contacter le cabinet" }),
  ).toHaveAttribute("href", "/contact");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByText("54 Rue Victor")).toHaveCount(0);
});

for (const width of [320, 390, 768, 1440] as const) {
  test(
    "the profile avoids horizontal overflow at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/cabinet/yves-tchamo");

      await expect(
        page.getByRole("heading", { name: "Yves TCHAMO", level: 1 }),
      ).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasHorizontalOverflow).toBe(false);
    },
  );
}
