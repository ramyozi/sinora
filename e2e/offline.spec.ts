import { expect, test } from "@playwright/test";

// Consultation hors ligne : préparation d'un voyage, puis navigation sans
// réseau. Le service worker n'est actif que sur un build de production.

test("prépare un voyage et le consulte sans réseau", async ({
  page,
  context,
}) => {
  await page.goto("/fr/route-planner?mode=base");
  await page.getByLabel("Ville de base").selectOption("pekin");
  await page.getByLabel("Départ").fill("2027-03-20");
  await page.getByLabel("Retour").fill("2027-03-22");
  await page
    .getByRole("button", { name: "Créer le voyage et son programme" })
    .click();
  await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
  const tripUrl = page.url();

  // Le service worker doit contrôler la page avant de couper le réseau.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();

  await page
    .getByRole("button", { name: "Préparer pour le hors ligne" })
    .click();
  await expect(page.getByText(/Disponible hors ligne/)).toBeVisible({
    timeout: 60_000,
  });

  await context.setOffline(true);

  // Le voyage, avec son programme.
  await page.goto(tripUrl);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.locator("article").filter({ hasText: /^Jour \d/ }),
  ).toHaveCount(3);
  await expect(
    page.getByText("seules les pages enregistrées sur cet appareil"),
  ).toBeVisible();

  // La ville du voyage.
  await page.goto("/fr/destinations/pekin");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Pékin");

  // Une page jamais enregistrée : message hors ligne plutôt qu'une erreur.
  await page.goto("/fr/destinations/lhassa");
  await expect(page.getByRole("heading", { name: "Hors ligne" })).toBeVisible();

  await context.setOffline(false);
});
