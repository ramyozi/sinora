import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, trackConsoleErrors } from "./helpers";

test("cree un voyage en ville de base et organise le programme", async ({
  page,
}) => {
  const errors = trackConsoleErrors(page);
  await page.goto("/fr/route-planner?mode=base");

  await page.getByLabel("Ville de base").selectOption("pekin");
  await page.getByLabel("Départ").fill("2027-03-20");
  await page.getByLabel("Retour").fill("2027-03-24");
  await page.getByRole("button", { name: "100 km" }).click();
  await expect(
    page.getByText("Événements dans la zone pendant ces dates"),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Créer le voyage et son programme" })
    .click();

  // Page programme : cinq jours, a Pekin.
  await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
  const days = page.locator("article").filter({ hasText: /^Jour \d/ });
  await expect(days).toHaveCount(5);

  // Ajout d'un element au premier jour.
  const day1 = days.nth(0);
  await day1.getByRole("button", { name: "Ajouter" }).click();
  await day1
    .getByPlaceholder("Visite, repas, réservation...")
    .fill("Cité interdite");
  await day1.getByPlaceholder("Visite, repas, réservation...").press("Enter");
  await expect(day1.getByText("Cité interdite", { exact: true })).toBeVisible();

  // Deplacement vers le deuxieme jour.
  await day1
    .getByLabel("Déplacer vers un autre jour")
    .selectOption({ index: 1 });
  await expect(
    days.nth(1).getByText("Cité interdite", { exact: true }),
  ).toBeVisible();
  await expect(day1.getByText("Cité interdite", { exact: true })).toHaveCount(
    0,
  );

  // Evenements pendant le voyage.
  await expect(page.getByText("Événements pendant le voyage")).toBeVisible();
  await expect(
    page.getByText("Cerisiers en fleurs de Yuyuantan").first(),
  ).toBeVisible();

  // Export agenda.
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Exporter vers mon agenda" }).click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/\.ics$/);
  const ics = await readFile((await download.path())!, "utf8");
  expect(ics).toContain("BEGIN:VCALENDAR");
  expect(ics).toContain("Cité interdite");
  expect(ics).toContain("DTSTART;VALUE=DATE:20270320");

  // Le voyage survit a un rechargement (stockage local).
  await page.reload();
  await expect(
    days.nth(1).getByText("Cité interdite", { exact: true }),
  ).toBeVisible();

  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test("sauvegarde et restaure le carnet", async ({ page }) => {
  await page.goto("/fr/route-planner?mode=base");
  await page.getByLabel("Ville de base").selectOption("shanghai");
  await page.getByLabel("Départ").fill("2027-04-01");
  await page.getByLabel("Retour").fill("2027-04-03");
  await page
    .getByRole("button", { name: "Créer le voyage et son programme" })
    .click();
  await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);

  await page.goto("/fr/journal");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Exporter une sauvegarde" }).click(),
  ]);
  const file = (await download.path())!;
  expect(download.suggestedFilename()).toMatch(/^sinora-carnet-.*\.json$/);

  // Carnet vide dans un nouveau contexte, puis restauration.
  const fresh = await page.context().browser()!.newContext();
  const other = await fresh.newPage();
  await other.goto(page.url());
  await other.getByText("Votre carnet est encore une page blanche").waitFor();
  await other.getByLabel("Importer une sauvegarde").setInputFiles(file);
  await other.getByRole("button", { name: "Oui, remplacer" }).click();
  await expect(other.getByText("Sauvegarde importée.")).toBeVisible();
  await expect(other.getByText("Shanghai et alentours").first()).toBeVisible();
  await fresh.close();
});

test("refuse un fichier qui n'est pas une sauvegarde", async ({ page }) => {
  await page.goto("/fr/journal");
  await page.getByLabel("Importer une sauvegarde").setInputFiles({
    name: "autre.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hello":"world"}'),
  });
  await expect(
    page.getByText("Ce fichier n'est pas une sauvegarde Sinora valide."),
  ).toBeVisible();
});
