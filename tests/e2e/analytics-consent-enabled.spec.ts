import { expect, test } from "@playwright/test";

// These tests run only in the isolated REM-15 consent-mode CI job. The
// configured webhook uses the reserved .invalid domain, and requests to
// /api/analytics are intercepted before hitting the server.
test.skip(
  process.env.MAPIAP_TEST_ANALYTICS_CONSENT !== "1",
  "Requires consent-mode test build with an inert webhook and explicit gate",
);

test("first visit: no optional requests before a decision, refusal remains respected", async ({
  page,
}) => {
  const calls: string[] = [];
  await page.route("**/api/analytics", async (route) => {
    calls.push(route.request().url());
    await route.fulfill({ status: 204 });
  });

  await page.goto("/");
  const banner = page.getByTestId("cookie-consent-banner");
  await expect(banner).toBeVisible();
  expect(calls).toHaveLength(0);

  await page.getByRole("button", { name: "Tout refuser" }).click();
  await expect(banner).toHaveCount(0);

  await page.goto("/cabinet");
  await page.waitForTimeout(150);
  expect(calls).toHaveLength(0);

  await page.reload();
  await expect(banner).toHaveCount(0);
  expect(calls).toHaveLength(0);
});

test("accept, withdraw and block subsequent requests", async ({ page }) => {
  const calls: string[] = [];
  await page.route("**/api/analytics", async (route) => {
    calls.push(route.request().postData() ?? "");
    await route.fulfill({ status: 204 });
  });

  await page.goto("/");
  await expect(page.getByTestId("cookie-consent-banner")).toBeVisible();
  expect(calls).toHaveLength(0);
  await page.getByRole("button", { name: "Tout accepter" }).click();

  await expect.poll(() => calls.length).toBeGreaterThan(0);
  await expect(page.getByTestId("cookie-consent-banner")).toHaveCount(0);

  await page.getByRole("button", { name: "Gérer les cookies" }).click();
  await expect(
    page.getByRole("checkbox", { name: /Mesure d’audience/ }),
  ).toBeChecked();
  await page.getByRole("button", { name: "Tout refuser" }).click();

  const countAfterWithdrawal = calls.length;
  await page.goto("/cabinet");
  await page.waitForTimeout(200);
  expect(calls.length).toBe(countAfterWithdrawal);
});

test("custom preferences can refuse then accept audience measurement", async ({
  page,
}) => {
  const calls: string[] = [];
  await page.route("**/api/analytics", async (route) => {
    calls.push(route.request().url());
    await route.fulfill({ status: 204 });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Personnaliser mes choix" }).click();
  await expect(page.getByText("Toujours actif")).toBeVisible();
  const checkbox = page.getByRole("checkbox", { name: /Mesure d’audience/ });
  await expect(checkbox).not.toBeChecked();
  await page.getByRole("button", { name: "Enregistrer mes choix" }).click();

  await page.goto("/contact");
  expect(calls).toHaveLength(0);

  await page.getByRole("button", { name: "Gérer les cookies" }).click();
  await page.getByRole("checkbox", { name: /Mesure d’audience/ }).check();
  await page.getByRole("button", { name: "Enregistrer mes choix" }).click();
  await expect.poll(() => calls.length).toBeGreaterThan(0);
});

test("legacy accepted preferences never authorize optional tracking", async ({
  page,
}) => {
  const calls: string[] = [];
  await page.route("**/api/analytics", async (route) => {
    calls.push(route.request().url());
    await route.fulfill({ status: 204 });
  });

  await page.addInitScript(() => {
    localStorage.setItem("mapiap.analytics-consent.v1", "accepted");
  });
  await page.goto("/");
  await expect(page.getByTestId("cookie-consent-banner")).toBeVisible();
  expect(calls).toHaveLength(0);
});

test("expired consent is ignored and prompts a new choice", async ({
  page,
}) => {
  const calls: string[] = [];
  await page.route("**/api/analytics", async (route) => {
    calls.push(route.request().url());
    await route.fulfill({ status: 204 });
  });

  await page.addInitScript(() => {
    localStorage.setItem(
      "mapiap.analytics-consent.v2",
      JSON.stringify({
        version: 2,
        policyVersion: "mapiap-analytics-r1-2026-11",
        recordedAt: Date.parse("2025-01-15T12:00:00Z"),
        expiresAt: Date.parse("2025-07-15T12:00:00Z"),
        purposes: { audience: true },
        action: "accept_all",
      }),
    );
  });

  await page.goto("/");
  await expect(page.getByTestId("cookie-consent-banner")).toBeVisible();
  expect(calls).toHaveLength(0);
});

for (const width of [320, 390, 768, 1440] as const) {
  test(
    "cookie banner fits the viewport at " + width + "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route("**/api/analytics", (route) =>
        route.fulfill({ status: 204 }),
      );
      await page.goto("/");
      await expect(page.getByTestId("cookie-consent-banner")).toBeVisible();

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        ),
      ).toBe(false);

      await page
        .getByRole("button", { name: "Personnaliser mes choix" })
        .click();
      await expect(
        page.getByRole("checkbox", { name: /Mesure d’audience/ }),
      ).toBeVisible();
    },
  );
}
