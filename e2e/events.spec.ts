import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, trackConsoleErrors } from "./helpers";

test("trouve des evenements autour de Pekin en mars", async ({ page }) => {
  const errors = trackConsoleErrors(page);
  await page.goto(
    "/fr/events?city=pekin&radius=50&from=2027-03-01&to=2027-03-31",
  );
  const cards = page.locator("main article");
  await expect(cards.first()).toBeVisible();
  expect(await cards.count()).toBeGreaterThanOrEqual(2);
  await expect(
    page.getByText("Cerisiers en fleurs de Yuyuantan"),
  ).toBeVisible();
  await expect(page.getByText("Dates estimées").first()).toBeVisible();
  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test("ignore des dates invalides dans l'URL", async ({ page }) => {
  await page.goto("/fr/events?from=abc&to=2027-13-45");
  await expect(page.locator("main article").first()).toBeVisible();
});

test("propose des pistes quand rien ne correspond", async ({ page }) => {
  await page.goto(
    "/fr/events?city=xian&radius=50&category=ice-snow&from=2027-03-01&to=2027-03-31",
  );
  await expect(
    page.getByText("Aucun événement avec ces filtres."),
  ).toBeVisible();
  const suggestion = page.getByRole("button", { name: /Toutes les villes/ });
  await expect(suggestion).toContainText("2 événements");
  await suggestion.click();
  await expect(page).not.toHaveURL(/city=/);
  await expect(page.locator("main article")).toHaveCount(2);
});

test("filtre par type depuis les puces", async ({ page }) => {
  await page.goto("/fr/events?city=pekin&from=2027-01-01&to=2027-12-31");
  const cards = page.locator("main article");
  await expect(cards.first()).toBeVisible();
  const all = await cards.count();
  await page.goto(
    "/fr/events?city=pekin&from=2027-01-01&to=2027-12-31&category=ice-snow",
  );
  await expect(cards.first()).toBeVisible();
  // Les resultats sont calcules cote client : attendre que la liste filtree
  // remplace la liste complete.
  await expect(cards).not.toHaveCount(all);
  const iceSnow = await cards.count();
  expect(iceSnow).toBeGreaterThan(0);
  expect(iceSnow).toBeLessThan(all);
});
