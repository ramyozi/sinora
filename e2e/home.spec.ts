import { expect, test } from "@playwright/test";

test("la page À propos liste les sources avec leur licence", async ({
  page,
}) => {
  await page.goto("/fr/a-propos");
  const sources = page.getByRole("region", { name: "Sources et licences" });
  await expect(sources.getByRole("listitem")).toHaveCount(7);
  await expect(sources.getByText("ODbL")).toBeVisible();
  await expect(
    sources.getByRole("link", { name: /open-meteo\.com/ }),
  ).toHaveAttribute("href", "https://open-meteo.com/");
  await expect(
    sources.getByRole("link", { name: /Flux de toute la Chine/ }),
  ).toHaveAttribute("href", "/api/calendar/all?lang=fr");
});

test("l'accueil propose de reprendre le voyage du carnet", async ({ page }) => {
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
