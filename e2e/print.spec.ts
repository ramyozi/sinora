import { expect, test } from "@playwright/test";

test("imprime le programme sans l'interface", async ({ page }) => {
  await page.goto("/fr/route-planner?mode=base");
  await page.getByLabel("Ville de base").selectOption("pekin");
  await page.getByLabel("Départ").fill("2027-03-20");
  await page.getByLabel("Retour").fill("2027-03-21");
  await page
    .getByRole("button", { name: "Créer le voyage et son programme" })
    .click();
  await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
  await expect(page.getByRole("button", { name: "Imprimer" })).toBeVisible();

  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("heading", { name: "Programme" })).toBeVisible();
  await expect(page.getByText(/^Jour 1 · /)).toBeVisible();
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(page.getByRole("button", { name: "Imprimer" })).toBeHidden();
});
