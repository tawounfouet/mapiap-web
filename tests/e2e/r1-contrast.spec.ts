import { expect, test } from "@playwright/test";

const routes = [
  "/",
  "/cabinet",
  "/expertises",
  "/actualites",
  "/contact",
] as const;

function contrastRatio(a: number[], b: number[]): number {
  const lum = (rgb: number[]) => {
    const channels = rgb.map((value) => {
      const linear = value / 255;
      return linear <= 0.04045
        ? linear / 12.92
        : ((linear + 0.055) / 1.055) ** 2.4;
    });
    return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  };

  const aLum = lum(a);
  const bLum = lum(b);
  return (Math.max(aLum, bLum) + 0.05) / (Math.min(aLum, bLum) + 0.05);
}

test.describe("R1 minimum text contrast on light backgrounds", () => {
  test.skip(({ browserName }) => browserName !== "chromium");

  for (const route of routes) {
    test(`${route} uses accessible dark teal for labels and links`, async ({
      page,
    }) => {
      await page.goto(route);

      const samples = await page
        .locator("main .text-brand-teal-dark")
        .evaluateAll((elements) =>
          elements
            .filter((element) => {
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              return (
                rect.width > 0 &&
                rect.height > 0 &&
                style.visibility !== "hidden" &&
                style.display !== "none"
              );
            })
            .map((element) => ({
              text: element.textContent?.trim().slice(0, 100) ?? "",
              color: getComputedStyle(element).color,
            })),
        );
      expect(
        samples.length,
        `No dark teal text sampled on ${route}`,
      ).toBeGreaterThan(0);

      for (const sample of samples) {
        const match = sample.color.match(/rgba?\((\d+), (\d+), (\d+)/);
        expect(match, `Unexpected CSS color for ${sample.text}`).not.toBeNull();
        if (!match) continue;

        const ratio = contrastRatio(
          [Number(match[1]), Number(match[2]), Number(match[3])],
          [255, 255, 255],
        );
        expect(
          ratio,
          `WCAG AA minimum 4.5:1: ${route} / ${sample.text}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});
