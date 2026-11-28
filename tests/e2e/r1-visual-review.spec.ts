import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

const routes = [
  { path: "/", key: "accueil" },
  { path: "/cabinet", key: "cabinet" },
  { path: "/expertises", key: "expertises" },
  { path: "/actualites", key: "actualites" },
  { path: "/contact", key: "contact" },
  {
    path: "/expertises/consolidation-comptes-groupe",
    key: "expertise-detail",
  },
  {
    path: "/actualites/demo-ifrs18-etats-financiers",
    key: "article-demo-detail",
  },
] as const;

const breakpoints = [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

test.describe("R1 cross-page visual qualification", () => {
  // Avoid duplicating screenshots across three browser engines. Functional
  // navigation tests continue to run on Chromium, Firefox and WebKit.
  test.skip(({ browserName }) => browserName !== "chromium");

  for (const viewport of breakpoints) {
    for (const route of routes) {
      test(`${route.key} / ${viewport.name}: layout, type, media and capture`, async ({
        page,
      }, testInfo) => {
        await page.setViewportSize({
          width: viewport.width,
          height: viewport.height,
        });

        const response = await page.goto(route.path, {
          waitUntil: "networkidle",
        });
        expect(response?.status()).toBe(200);

        await expect(page.locator("main h1")).toHaveCount(1);
        await expect(page.locator("main h1")).toBeVisible();

        // Walk the page to trigger native and Next/Image lazy loading.
        await page.evaluate(async () => {
          await document.fonts.ready;
          for (const image of document.querySelectorAll<HTMLImageElement>(
            "main img",
          )) {
            image.scrollIntoView({ block: "center" });
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => resolve()),
            );
          }
          // Force an immediate return to the top. With smooth scrolling,
          // full-page screenshots can capture the sticky header mid-scroll
          // and reveal the keyboard skip-link in the wrong position.
          const root = document.documentElement;
          const previousBehavior = root.style.scrollBehavior;
          root.style.scrollBehavior = "auto";
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
          window.scrollTo(0, 0);
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve()),
          );
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve()),
          );
          root.style.scrollBehavior = previousBehavior;
        });
        expect(await page.evaluate(() => window.scrollY)).toBe(0);

        const metrics = await page.evaluate(() => {
          const root = document.documentElement;
          const header = document.querySelector("header");
          const heading = document.querySelector("main h1");
          const hero = heading?.closest("section");
          const images = [
            ...document.querySelectorAll<HTMLImageElement>("main img"),
          ];
          const broken = images
            .filter((image) => image.complete && image.naturalWidth === 0)
            .map((image) => image.getAttribute("src") ?? "unknown");

          return {
            viewport: window.innerWidth,
            scrollWidth: root.scrollWidth,
            font: getComputedStyle(document.body).fontFamily,
            headingFont: heading ? getComputedStyle(heading).fontFamily : "",
            headingColor: heading ? getComputedStyle(heading).color : "",
            heroBackground: hero ? getComputedStyle(hero).backgroundColor : "",
            headerHeight: header?.getBoundingClientRect().height ?? 0,
            imageCount: images.length,
            broken,
          };
        });

        // Core visual rules shared across the full site.
        expect(
          metrics.scrollWidth,
          JSON.stringify(metrics),
        ).toBeLessThanOrEqual(viewport.width + 1);
        expect(metrics.headerHeight).toBeGreaterThanOrEqual(60);
        expect(metrics.font).toContain("Plus Jakarta Sans");
        expect(metrics.headingFont).toContain("Plus Jakarta Sans");

        // Validate that local imagery is present. External editorial
        // illustrations are reported as visual-review reservations if broken.
        expect(
          metrics.broken.filter(
            (src) => src.startsWith("/") && !src.startsWith("/_next/image"),
          ),
          JSON.stringify(metrics),
        ).toEqual([]);

        const name = `${route.key}-${viewport.name}.png`;
        const folder = join(process.cwd(), "test-results", "r1-visual-review");
        await mkdir(folder, { recursive: true });
        const filepath = join(folder, name);

        await page.screenshot({
          path: filepath,
          fullPage: true,
          animations: "disabled",
          caret: "hide",
        });

        await testInfo.attach(name, {
          path: filepath,
          contentType: "image/png",
        });
        await testInfo.attach(`${route.key}-${viewport.name}-metrics`, {
          body: Buffer.from(JSON.stringify(metrics, null, 2)),
          contentType: "application/json",
        });
      });
    }
  }

  test("mobile menu connects all five sections and responds to Escape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const trigger = page.getByRole("button", { name: "Ouvrir le menu" });
    await trigger.click();
    const nav = page.getByRole("navigation", { name: "Navigation mobile" });
    for (const [label, href] of [
      ["Accueil", "/"],
      ["Cabinet", "/cabinet"],
      ["Nos expertises", "/expertises"],
      ["Actualités", "/actualites"],
      ["Contact", "/contact"],
    ] as const) {
      await expect(
        nav.getByRole("link", { name: label, exact: true }),
      ).toHaveAttribute("href", href);
    }
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Ouvrir le menu" }),
    ).toBeFocused();
    await trigger.click();
    await nav.getByRole("link", { name: "Actualités" }).click();
    await expect(page).toHaveURL(/\/actualites$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Actualités & publications",
      }),
    ).toBeVisible();
  });

  test("contact form remains accessible at the smallest mobile width", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/contact");
    await expect(
      page.getByRole("button", { name: "Envoyer la demande" }),
    ).toBeVisible();
    await expect(page.getByLabel("Nom complet")).toBeVisible();
    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(scrollWidth).toBeLessThanOrEqual(321);
  });

  test("editorial demos are unmistakably marked as examples", async ({
    page,
  }) => {
    await page.goto("/actualites");
    await expect(page.getByText("Article démo")).toHaveCount(3);
    await page.goto("/actualites/demo-ifrs18-etats-financiers");
    await expect(
      page.getByText("Démonstration - article non publié par MAPIAP"),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  });
});
