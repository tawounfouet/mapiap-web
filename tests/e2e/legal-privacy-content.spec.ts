import { expect, test } from "@playwright/test";

test("legal notices retain registered company data and disclose missing items", async ({
  page,
}) => {
  await page.goto("/mentions-legales");

  await expect(
    page.getByRole("heading", { name: "Mentions légales", level: 1 }),
  ).toBeVisible();
  for (const heading of [
    "1. Éditeur du site",
    "2. Direction et publication",
    "3. Contact de l’éditeur",
    "4. Hébergement",
    "5. Activité réglementée et informations professionnelles",
    "6. Propriété intellectuelle",
    "7. Liens vers des sites tiers",
    "8. Protection des données",
  ]) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }

  await expect(page.getByText("131 611 022", { exact: true })).toBeVisible();
  await expect(
    page.getByText("SARL à associé unique", { exact: true }),
  ).toBeVisible();
  await expect(page.locator('[data-release-blocker="RC-012"]')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("privacy draft provides complete disclosure sections with release gate", async ({
  page,
}) => {
  await page.goto("/politique-de-confidentialite");

  await expect(
    page.getByRole("heading", {
      name: "Politique de confidentialité",
      level: 1,
    }),
  ).toBeVisible();

  for (const heading of [
    "1. Responsable du traitement",
    "2. Données recueillies",
    "3. Finalité et base juridique",
    "4. Destinataires et fonctionnement de l’envoi",
    "5. Durées de conservation",
    "6. Mesure d’audience et traceurs",
    "7. Hébergement, sécurité et transferts",
    "8. Vos droits",
    "9. Évolutions de cette politique",
  ]) {
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
  }

  await expect(page.locator('[data-release-blocker="RC-013"]')).toBeVisible();
  await expect(
    page.getByText("La durée de conservation des messages", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Commission nationale/ }),
  ).toHaveAttribute("href", "https://www.cnil.fr/fr/adresser-une-plainte");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

for (const route of [
  "/mentions-legales",
  "/politique-de-confidentialite",
] as const) {
  for (const width of [320, 390, 768, 1440] as const) {
    test(`${route} avoids overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        ),
      ).toBe(false);
    });
  }
}
