import { expect, test } from "@playwright/test";

test.describe("partage d'un voyage", () => {
  test("un voyage partagé s'ouvre dans un autre navigateur et s'importe", async ({
    browser,
    page,
  }) => {
    await page.goto("/fr/route-planner?mode=base");
    await page.getByLabel("Ville de base").selectOption("chengdu");
    await page.getByLabel("Départ").fill("2030-04-10");
    await page.getByLabel("Retour").fill("2030-04-14");
    await page
      .getByRole("button", { name: "Créer le voyage et son programme" })
      .click();
    await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);

    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.evaluate(() => {
      // Le partage natif n'existe pas partout : on force la copie.
      Object.defineProperty(navigator, "share", { value: undefined });
    });
    await page.getByRole("button", { name: "Partager ce voyage" }).click();
    await expect(
      page.getByRole("button", { name: "Lien copié" }),
    ).toBeVisible();
    const url = await page.evaluate(() => navigator.clipboard.readText());
    expect(url).toMatch(/\/fr\/journal\/partage#[A-Za-z0-9_-]+$/);
    expect(url.length).toBeLessThan(8000);

    // Autre profil : carnet vide.
    const other = await browser.newContext();
    const friend = await other.newPage();
    await friend.goto(url);
    await expect(
      friend.getByRole("heading", { level: 1, name: /Chengdu/ }),
    ).toBeVisible();
    await expect(
      friend.getByRole("region", { name: "Programme" }),
    ).toContainText("Chengdu");
    await friend.getByRole("button", { name: "Ajouter à mon carnet" }).click();
    await expect(friend).toHaveURL(/\/fr\/journal\/(?!partage)[^/?#]+$/);
    await expect(
      friend.getByRole("region", { name: "Étapes" }).getByText("5 jours"),
    ).toBeVisible();
    await other.close();
  });

  test("un lien abîmé affiche un message clair", async ({ page }) => {
    await page.goto("/fr/journal/partage#abc");
    await expect(page.getByText(/lien de partage est abîmé/)).toBeVisible();
  });
});
