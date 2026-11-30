import { afterEach, describe, expect, it, vi } from "vitest";

import robots from "./robots";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("robots.txt generation", () => {
  it("denies crawling when the site URL is unconfigured", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(robots()).toEqual({
      rules: { userAgent: "*", disallow: "/" },
    });
  });

  it("denies crawling in Preview even with a configured domain", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://mapiap-conseils.com");
    vi.stubEnv("VERCEL_ENV", "preview");

    expect(robots()).toEqual({
      rules: { userAgent: "*", disallow: "/" },
    });
  });

  it("serves a production sitemap while excluding API routes", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://mapiap-conseils.com");
    vi.stubEnv("VERCEL_ENV", "production");

    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: "/api/",
      },
      sitemap: "https://mapiap-conseils.com/sitemap.xml",
      host: "https://mapiap-conseils.com",
    });
  });
});
