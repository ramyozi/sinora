import { expect, test } from "@playwright/test";

test("montre le nom chinois d'une activité du programme", async ({ page }) => {
  await page.goto("/fr/route-planner?mode=base");
  await page.getByLabel("Ville de base").selectOption("pekin");
  await page.getByLabel("Départ").fill("2027-03-20");
  await page.getByLabel("Retour").fill("2027-03-21");
  await page
    .getByRole("button", { name: "Créer le voyage et son programme" })
    .click();
  await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);

  // Ajoute la première idée d'activité du premier jour.
  const day1 = page.locator("article").filter({ hasText: /^Jour 1/ });
  await day1
    .getByText(/^Idées à/)
    .locator("..")
    .getByRole("button")
    .first()
    .click();

  await day1
    .getByRole("button", { name: "Montrer en chinois" })
    .first()
    .click();
  const card = page.getByRole("dialog", { name: "À montrer sur place" });
  await expect(card).toBeVisible();
  await expect(card.getByText("请带我去这里")).toBeVisible();
  // Nom en caractères chinois et ville en chinois.
  await expect(card.locator('[lang="zh-CN"]')).toContainText(
    /[\u4e00-\u9fff]{2,}/,
  );
  await expect(card.locator('[lang="zh-CN"]')).toContainText("北京");
  await expect(
    card.getByRole("link", { name: "Ouvrir dans Amap" }),
  ).toHaveAttribute("href", /uri\.amap\.com/);
  await card.getByRole("button", { name: "Fermer" }).click();
  await expect(card).toBeHidden();
});
