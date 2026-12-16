import { expect, test } from "@playwright/test";

test("une administration non configurée reste inaccessible", async ({
  page,
}) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/(indisponible|connexion)$/);
  await expect(page.getByText("Tableau de bord", { exact: true })).toHaveCount(
    0,
  );
});

test("l'API d'administration échoue fermée sans credentials", async ({
  request,
}) => {
  const response = await request.get("/api/admin/me");
  expect([401, 403, 503]).toContain(response.status());
  expect(response.headers()["cache-control"]).toContain("no-store");
  const payload = await response.json();
  expect(payload).not.toHaveProperty("roles");
});

test("la connexion reste distincte de l'inscription", async ({ page }) => {
  await page.goto("/admin/connexion");
  await expect(
    page.getByRole("heading", { name: "Administration MAPIAP" }),
  ).toBeVisible();
  await expect(page.getByLabel("Adresse email professionnelle")).toBeVisible();
  await expect(page.getByLabel("Mot de passe")).toBeVisible();
  await expect(
    page.getByText("Aucun compte ne peut être créé librement"),
  ).toBeVisible();
});
