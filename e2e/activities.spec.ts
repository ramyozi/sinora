import { expect, test } from "@playwright/test";

test("affiche les activites par lots", async ({ page }) => {
  await page.goto("/fr/activites");
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(24);
  await page.getByRole("button", { name: /Afficher 24 de plus/ }).click();
  await expect(cards).toHaveCount(48);
});

test("filtre par categorie depuis l'URL", async ({ page }) => {
  await page.goto("/fr/activites?category=museum");
  const cards = page.locator("main article");
  await expect(cards.first()).toBeVisible();
  await expect(page.getByText(/expériences/).first()).toBeVisible();
});
