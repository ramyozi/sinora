import { expect, test } from "@playwright/test";

test.describe("climat", () => {
  test("la page d'une ville montre ses douze mois", async ({ page }) => {
    await page.goto("/fr/destinations/harbin");
    const section = page.getByRole("region", { name: "Climat mois par mois" });
    await expect(section).toBeVisible();
    // Tableau accessible : douze lignes, janvier sous zéro à Harbin.
    const rows = section.locator("tbody tr");
    await expect(rows).toHaveCount(12);
    const janMax = await rows.first().locator("td").first().textContent();
    expect(Number.parseFloat(janMax!)).toBeLessThan(0);
  });

  test("le voyage annonce le climat de ses dates", async ({ page }) => {
    await page.goto("/fr/route-planner?mode=base");
    await page.getByLabel("Ville de base").selectOption("harbin");
    await page.getByLabel("Départ").fill("2030-01-10");
    await page.getByLabel("Retour").fill("2030-01-14");
    await page
      .getByRole("button", { name: "Créer le voyage et son programme" })
      .click();
    await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
    const climate = page.getByRole("region", { name: "Climat attendu" });
    await expect(climate).toContainText(/janvier : -\d+° à -?\d+°/);
    await expect(climate).toContainText("Matins froids");
  });
});
