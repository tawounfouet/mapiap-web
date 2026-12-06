import { expect, test } from "@playwright/test";

test("la médiathèque reste privée sans session Neon Auth", async ({ page }) => {
  await page.goto("/admin/medias");
  await expect(page).toHaveURL(
    /\/admin\/(indisponible|connexion|acces-refuse)$/,
  );
  await expect(page.getByRole("heading", { name: "Médiathèque" })).toHaveCount(
    0,
  );
});

test("les URL signées ne sont jamais livrées aux visiteurs", async ({
  request,
  baseURL,
}) => {
  const response = await request.post("/api/admin/media/uploads", {
    headers: { origin: new URL(baseURL!).origin },
    data: {
      originalFilename: "test.png",
      title: "Test",
      mimeType: "image/png",
      sizeBytes: 256,
    },
  });
  expect([401, 403, 503]).toContain(response.status());
  const body = await response.json();
  expect(body).not.toHaveProperty("url");
});

test("les visiteurs ne peuvent pas consulter un média privé", async ({
  request,
}) => {
  const response = await request.get(
    "/api/admin/media/a7e4f29b-9299-467e-9ccd-a5a2c448ea86/download",
  );
  expect([401, 403, 503]).toContain(response.status());
  expect(response.headers()["location"]).toBeUndefined();
});
