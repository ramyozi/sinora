import { expect, test } from "@playwright/test";

// Une sélection qui ne laisse qu'un ou deux événements ne s'arrête plus là :
// des pistes pour en voir davantage s'affichent sous la liste.
test("propose d'élargir quand il reste très peu d'événements", async ({
  page,
}) => {
  await page.goto("/fr/events");
  await page
    .getByPlaceholder(/Rechercher un événement/)
    .fill("Fête de la glace et de la neige");
  const few = page.getByTestId("events-few");
  await expect(few).toBeVisible();
  await expect(few).toContainText(/Seulement|Un seul/);
  await few.getByRole("button", { name: /Sans la recherche/ }).click();
  await expect(few).toBeHidden();
  await expect(
    page.locator("#events-results a[href*='/events/']").nth(5),
  ).toBeVisible();
});

test("propose des pistes chiffrées quand rien ne correspond", async ({
  page,
}) => {
  await page.goto("/fr/events?city=xian&category=ice-snow");
  await expect(
    page.getByText("Aucun événement avec ces filtres."),
  ).toBeVisible();
  const suggestion = page.getByRole("button", { name: /Toutes les villes/ });
  await expect(suggestion).toContainText(/\d+ événements?/);
  await suggestion.click();
  await expect(page).not.toHaveURL(/city=/);
  await expect(
    page.locator("#events-results a[href*='/events/']").first(),
  ).toBeVisible();
});
