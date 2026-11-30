import { afterEach, describe, expect, it, vi } from "vitest";

import { articles } from "./actualites";
import {
  demoArticles,
  findDemoArticle,
  isEditorialDemoEnabled,
} from "./actualites-demo";

describe("preview-only editorial demonstrations", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps MAPIAP's real published catalog empty", () => {
    expect(articles).toEqual([]);
    expect(demoArticles).toHaveLength(3);
    expect(demoArticles.every((article) => article.isDemo)).toBe(true);
    expect(demoArticles.every((article) => article.sourceUrl)).toBe(true);
    expect(demoArticles.every((article) => article.imageSourceUrl)).toBe(true);
    expect(demoArticles.every((article) => article.image)).toBe(true);
  });

  it("enables demo material in an authorized Vercel preview", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isEditorialDemoEnabled()).toBe(true);
    expect(findDemoArticle("demo-ifrs18-etats-financiers")?.isDemo).toBe(true);
  });

  it("never enables demos in Vercel production even when opt-in flags exist", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("MAPIAP_NEWS_DEMO", "1");
    vi.stubEnv("MAPIAP_NEWS_DEMO_TEST", "1");
    vi.stubEnv("CI", "true");
    expect(isEditorialDemoEnabled()).toBe(false);
    expect(findDemoArticle("demo-ifrs18-etats-financiers")).toBeUndefined();
  });

  it("hides demos by default outside preview", () => {
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("CI", "false");
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("MAPIAP_NEWS_DEMO_TEST", "");
    expect(isEditorialDemoEnabled()).toBe(false);
  });

  it("returns no demo for an unknown slug", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(findDemoArticle("does-not-exist")).toBeUndefined();
  });
});
