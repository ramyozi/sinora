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
