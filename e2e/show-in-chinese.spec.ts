import { expect, test } from "@playwright/test";

test("une fiche de restaurant montre le nom en chinois et des phrases de restauration", async ({
  page,
}) => {
  await page.goto("/fr/activites?city=pekin&category=food&view=list");
  await page.locator('a[href^="/fr/activites/"]').first().click();
  await expect(page).toHaveURL(/\/fr\/activites\/[^/?]+$/);

  const phrases = page.getByRole("region", { name: "Phrases utiles ici" });
  await expect(phrases.getByText("Avez-vous un menu ?")).toBeVisible();
  await expect(phrases.locator("li")).toHaveCount(4);

  const open = page.getByRole("button", { name: "Montrer en chinois" });
  await open.focus();
  await page.keyboard.press("Enter");
  const card = page.getByRole("dialog", { name: "À montrer sur place" });
  await expect(card).toBeVisible();
  await expect(card.getByText("请带我去这里")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(card).toBeHidden();
  await expect(open).toBeFocused();
});

test("une fiche événement propose « Montrer en chinois »", async ({ page }) => {
  await page.goto("/fr/events/lhasa-shoton");
  await page.getByRole("button", { name: "Montrer en chinois" }).click();
  const card = page.getByRole("dialog", { name: "À montrer sur place" });
  await expect(card.getByText("拉萨")).toBeVisible();
  await card.getByRole("button", { name: "Fermer" }).click();
  await expect(card).toBeHidden();
});
