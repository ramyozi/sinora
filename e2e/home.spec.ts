import { expect, test } from "@playwright/test";

test("la page À propos liste les sources avec leur licence", async ({
  page,
}) => {
  await page.goto("/fr/a-propos");
  const sources = page.getByRole("region", { name: "Sources et licences" });
  await expect(sources.getByRole("listitem")).toHaveCount(6);
  await expect(sources.getByText("ODbL")).toBeVisible();
  await expect(
    sources.getByRole("link", { name: /open-meteo\.com/ }),
  ).toHaveAttribute("href", "https://open-meteo.com/");
});
