import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, trackConsoleErrors } from "./helpers";

const rows = "#events-results a[href*='/events/']";

test("trouve des evenements autour de Pekin en mars", async ({ page }) => {
  const errors = trackConsoleErrors(page);
  await page.goto(
    "/fr/events?city=pekin&radius=50&from=2027-03-01&to=2027-03-31&view=list",
  );
  await expect(page.locator(rows).first()).toBeVisible();
  expect(await page.locator(rows).count()).toBeGreaterThanOrEqual(2);
  await expect(
    page.locator(rows).filter({ hasText: "Cerisiers en fleurs de Yuyuantan" }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test("ignore des dates invalides dans l'URL", async ({ page }) => {
  await page.goto("/fr/events?from=abc&to=2027-13-45");
  await expect(page.locator(rows).first()).toBeVisible();
});

test("dit clairement quand rien ne correspond", async ({ page }) => {
  await page.goto(
    "/fr/events?city=xian&radius=50&category=ice-snow&from=2027-03-01&to=2027-03-31",
  );
  await expect(page.locator(rows)).toHaveCount(0);
  await expect(
    page.getByText("Aucun événement avec ces filtres."),
  ).toBeVisible();
});

test("filtre par type depuis l'URL", async ({ page }) => {
  await page.goto("/fr/events?city=pekin&from=2027-01-01&to=2027-12-31");
  await expect(page.locator(rows).first()).toBeVisible();
  const all = await page.locator(rows).count();
  await page.goto(
    "/fr/events?city=pekin&from=2027-01-01&to=2027-12-31&category=ice-snow",
  );
  // Les résultats sont calculés côté client : attendre la liste filtrée.
  await expect(page.locator(rows)).not.toHaveCount(all);
  const iceSnow = await page.locator(rows).count();
  expect(iceSnow).toBeGreaterThan(0);
  expect(iceSnow).toBeLessThan(all);
});
