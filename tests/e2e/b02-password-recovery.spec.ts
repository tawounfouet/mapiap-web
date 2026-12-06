import { expect, test } from "@playwright/test";

test("B02: recovery and email verification are accessible to visitors", async ({
  page,
}) => {
  await page.goto("/admin/connexion");
  await expect(
    page.getByRole("link", { name: "Mot de passe oublié ?" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Mot de passe oublié ?" }).click();
  await expect(
    page.getByRole("heading", { name: "Mot de passe oublié" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Envoyer un code" }),
  ).toBeVisible();

  await page.goto("/admin/reinitialiser-mot-de-passe");
  await expect(
    page.getByRole("heading", { name: "Définir un nouveau mot de passe" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Réinitialiser mon mot de passe" }),
  ).toBeVisible();

  await page.goto("/admin/verifier-email");
  await expect(
    page.getByRole("heading", { name: "Vérifier mon adresse e-mail" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Valider mon e-mail" }),
  ).toBeVisible();
});
