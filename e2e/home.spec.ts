import { expect, test } from "@playwright/test";

test.describe("page d'accueil", () => {
  test("montre les thèmes fournis et les prochains événements", async ({
    page,
  }) => {
    await page.goto("/fr");
    const themes = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Quelle envie" }) });
    const themeCounts = themes.getByText(/\d+ activités/);
    await expect(themeCounts.first()).toBeVisible();
    const counts = await themeCounts.allTextContents();
    expect(counts.length).toBeGreaterThan(0);
    for (const text of counts) {
      expect(Number(text.replace(/\D/g, ""))).toBeGreaterThanOrEqual(10);
    }
    const upcoming = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Bientôt en Chine" }) });
    await expect(upcoming.getByRole("listitem").first()).toBeVisible();
  });

  test("propose de reprendre le voyage du carnet", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.getByText("Reprendre votre voyage")).toHaveCount(0);

    await page.goto("/fr/route-planner?mode=base");
    await page.getByLabel("Ville de base").selectOption("chengdu");
    await page.getByLabel("Départ").fill("2030-04-10");
    await page.getByLabel("Retour").fill("2030-04-14");
    await page
      .getByRole("button", { name: "Créer le voyage et son programme" })
      .click();
    await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
    const tripUrl = new URL(page.url()).pathname;

    await page.goto("/fr");
    const resume = page.getByRole("link", { name: /Reprendre votre voyage/ });
    await expect(resume).toContainText(/Départ dans \d+ jours/);
    await resume.click();
    await expect(page).toHaveURL(new RegExp(`${tripUrl}$`));
  });
});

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
