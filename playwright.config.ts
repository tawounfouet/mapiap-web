import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
  webServer: {
    command: process.env.CI ? "pnpm start" : "pnpm dev",
    env: {
      MAPIAP_NEWS_DEMO: "1",
      MAPIAP_NEWS_DEMO_TEST: "1",
      EDITORIAL_PREVIEW_SECRET:
        process.env.EDITORIAL_PREVIEW_SECRET ?? "playwright-preview-secret",
      EDITORIAL_REVALIDATION_SECRET:
        process.env.EDITORIAL_REVALIDATION_SECRET ??
        "playwright-revalidation-secret",
    },
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
  },
});
