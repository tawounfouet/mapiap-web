import { expect, test } from "@playwright/test";

test("the three Cabinet signature cards have neutral borders", async ({
  page,
}) => {
  await page.goto("/cabinet");

  const section = page.locator(
    'section[aria-labelledby="cabinet-pillars-title"]',
  );
  const cards = section.locator("article");

  await expect(cards).toHaveCount(3);
  await expect(cards.first()).toHaveCSS("border-top-width", "1px");

  for (const title of ["Expertise", "Innovation", "Performance"]) {
    await expect(
      section.getByRole("heading", { level: 3, name: title }),
    ).toBeVisible();
  }
});

for (const width of [320, 390, 768, 1024, 1440] as const) {
  test(`signature cards avoid horizontal overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/cabinet");
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: "Expertise. Innovation. Performance.",
      }),
    ).toBeVisible();

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
  });
}
