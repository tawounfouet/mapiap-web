import { expect, test } from "@playwright/test";

test("the contact form provides examples and persistent guidance", async ({
  page,
}) => {
  await page.goto("/contact");

  const form = page.locator("form");
  const fields = [
    {
      label: "Nom complet",
      placeholder: "Ex. : Marie Dupont",
      help: "fullName-help",
    },
    {
      label: "Email",
      placeholder: "Ex. : marie.dupont@entreprise.fr",
      help: "email-help",
    },
    {
      label: "Organisation",
      placeholder: "Ex. : Société ABC (facultatif)",
      help: "organization-help",
    },
    {
      label: "Téléphone",
      placeholder: "Ex. : +33 6 00 00 00 00",
      help: "phone-help",
    },
    {
      label: "Votre demande",
      placeholder:
        "Ex. : Nous souhaitons être accompagnés pour la consolidation des comptes de notre groupe…",
      help: "message-help",
    },
  ] as const;

  for (const field of fields) {
    const input = form.getByRole("textbox", { name: field.label });
    await expect(input).toHaveAttribute("placeholder", field.placeholder);
    await expect(input).toHaveAttribute(
      "aria-describedby",
      new RegExp(field.help),
    );
    await expect(page.locator(`#${field.help}`)).toBeVisible();
  }

  await expect(
    form.getByRole("textbox", { name: "Nom complet" }),
  ).toHaveAttribute("required", "");
  await expect(form.getByRole("textbox", { name: "Email" })).toHaveAttribute(
    "required",
    "",
  );
  await expect(
    form.getByRole("textbox", { name: "Votre demande" }),
  ).toHaveAttribute("required", "");
  await expect(
    form.getByRole("textbox", { name: "Organisation" }),
  ).not.toHaveAttribute("required");
  await expect(
    form.getByRole("textbox", { name: "Téléphone" }),
  ).not.toHaveAttribute("required");
  await expect(
    form.getByRole("link", { name: "politique de confidentialité" }),
  ).toHaveAttribute("href", "/politique-de-confidentialite");
});

test("validation errors extend rather than replace field descriptions", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.getByRole("button", { name: "Envoyer la demande" }).click();

  const nameInput = page.getByRole("textbox", { name: "Nom complet" });
  await expect(nameInput).toHaveAttribute(
    "aria-describedby",
    /fullName-help fullName-error/,
  );
  await expect(page.locator("#fullName-help")).toBeVisible();
  await expect(page.locator("#fullName-error")).toBeVisible();
});

for (const width of [320, 390, 768, 1440] as const) {
  test(`contact guidance fits the viewport at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/contact");

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      ),
    ).toBe(false);
  });
}
