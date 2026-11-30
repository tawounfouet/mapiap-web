import { afterEach, describe, expect, it, vi } from "vitest";

import { isPublicIndexingEnabled } from "./indexing";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("public indexing eligibility", () => {
  const configured = new URL("https://mapiap-conseils.com");

  it("blocks indexing without a configured canonical domain", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isPublicIndexingEnabled(undefined)).toBe(false);
  });

  it("blocks all Vercel Preview deployments even with a canonical URL", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(isPublicIndexingEnabled(configured)).toBe(false);

    vi.stubEnv("VERCEL_ENV", "development");
    expect(isPublicIndexingEnabled(configured)).toBe(false);
  });

  it("allows a configured production release to be indexed", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(isPublicIndexingEnabled(configured)).toBe(true);
  });

  it("supports self-hosted production without Vercel environment values", () => {
    vi.stubEnv("VERCEL_ENV", "");
    expect(isPublicIndexingEnabled(configured)).toBe(true);
  });
});
