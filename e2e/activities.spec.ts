import { expect, test } from "@playwright/test";

test("affiche les activites par pages de 24", async ({ page }) => {
  await page.goto("/fr/activites");
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(24);
  await page
    .getByRole("navigation", { name: "Pagination" })
    .getByRole("link", { name: "Page suivante" })
    .click();
  await expect(page).toHaveURL(/[?&]page=2/);
  await expect(cards).toHaveCount(24);
});

test("filtre par categorie depuis l'URL", async ({ page }) => {
  await page.goto("/fr/activites?category=museum");
  const cards = page.locator("main article");
  await expect(cards.first()).toBeVisible();
  await expect(page.getByText(/expériences/).first()).toBeVisible();
});
