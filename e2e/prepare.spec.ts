import { expect, test } from "@playwright/test";

test.describe("outils de préparation", () => {
  test("le vérificateur de visa répond selon la nationalité", async ({
    page,
  }) => {
    await page.goto("/fr/preparer/visa");
    const result = page.locator("[aria-live=polite]").first();
    await expect(result).toContainText("Pas de visa nécessaire");

    await page.getByLabel("Nationalité (passeport)").selectOption("DZ");
    await expect(result).toContainText("Visa L nécessaire");

    await page.getByLabel("Nationalité (passeport)").selectOption("US");
    await page.getByLabel("Je repars vers un pays tiers").check();
    await page.getByLabel("Durée du séjour en Chine continentale").fill("8");
    await expect(result).toContainText("Transit 240 h possible");

    await page.getByLabel("Nationalité (passeport)").selectOption("FR");
    await page.getByRole("radio", { name: "Études" }).check({ force: true });
    await expect(result).toContainText("Visa X nécessaire");
  });

  test("les phrases se cherchent et s'affichent en grand", async ({ page }) => {
    await page.goto("/fr/preparer/phrases");
    await page.getByRole("searchbox").fill("allergie");
    await expect(page.getByText("1 phrase", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: /Montrer/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("我对花生过敏");
    await dialog.getByRole("button", { name: "Fermer" }).click();
    await expect(dialog).toBeHidden();

    await page.getByRole("searchbox").fill("");
    await page.getByRole("button", { name: "Achats et paiement" }).click();
    await expect(page.getByText("可以用支付宝吗?")).toBeVisible();
  });

  test("les cases de la valise restent cochées après rechargement", async ({
    page,
  }) => {
    await page.goto("/fr/preparer/bagages");
    await page.getByText("Adaptateur de prise (type A/I)").click();
    await expect(page.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await page.reload();
    await expect(
      page.getByLabel("Adaptateur de prise (type A/I)"),
    ).toBeChecked();
    await page.getByRole("button", { name: "Tout décocher" }).click();
    await expect(
      page.getByLabel("Adaptateur de prise (type A/I)"),
    ).not.toBeChecked();
  });

  test("le calculateur de budget réagit à la ville et au style", async ({
    page,
  }) => {
    await page.goto("/fr/preparer/budget");
    const result = page
      .locator("section[aria-labelledby=budget-calculator-title]")
      .locator("[aria-live=polite]");
    const amount = async () =>
      Number(
        ((await result.locator("p").nth(1).textContent()) ?? "").replace(
          /\D/g,
          "",
        ),
      );
    const comfort = await amount();
    await page.getByText("Haut de gamme", { exact: true }).click();
    await expect.poll(amount).toBeGreaterThan(comfort);
    const luxury = await amount();
    await page.getByLabel("Ville principale").selectOption("hong-kong");
    await expect.poll(amount).toBeGreaterThan(luxury);
    await expect(result).toContainText("Banque de France");
  });

  test("le hub reprend l'avancement des checklists", async ({ page }) => {
    await page.goto("/fr/preparer/calendrier");
    await page.getByText("Vérifier la validité du passeport").first().click();
    await page.goto("/fr/preparer");
    const dashboard = page.getByRole("region", { name: "Votre préparation" });
    await expect(dashboard).toContainText("Aucun voyage prévu");
    await expect(
      dashboard.getByRole("progressbar", {
        name: "Calendrier avant le départ",
      }),
    ).not.toHaveAttribute("aria-valuenow", "0");
    await expect(page.getByText("Disponible", { exact: true })).toHaveCount(0);
    await page.getByRole("link", { name: /Calculer mon budget/ }).click();
    await expect(page).toHaveURL(/\/fr\/preparer\/budget$/);
  });
});
