import { expect, test } from "@playwright/test";

test("affiche les activites par pages de 24", async ({ page }) => {
  await page.goto("/fr/activites");
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(24);
  await page
    .getByRole("navigation", { name: "Pagination" })
    .getByRole("link", { name: "Page suivante" })
    .click();
  await expect(page).toHaveURL(/[?&]page=2/);
  await expect(cards).toHaveCount(24);
});

test("filtre par categorie depuis l'URL", async ({ page }) => {
  await page.goto("/fr/activites?category=museum");
  const cards = page.locator("main article");
  await expect(cards.first()).toBeVisible();
  await expect(page.getByText(/expériences/).first()).toBeVisible();
});

// Plus de 2 000 activités : la liste est filtrée côté serveur, les filtres
// vivent dans l'URL et la recherche part après une courte pause.
test("garde la recherche et les filtres dans l'adresse", async ({ page }) => {
  await page.goto("/fr/activites?city=chongqing");
  const count = page.locator("#activities-results");
  const before = Number((await count.innerText()).match(/\d+/)![0]);
  expect(before).toBeGreaterThan(10);
  await page.getByPlaceholder(/Rechercher/).fill("temple");
  await expect(page).toHaveURL(/[?&]q=temple/);
  await expect(page).toHaveURL(/city=chongqing/);
  await expect
    .poll(async () => Number((await count.innerText()).match(/\d+/)![0]))
    .toBeLessThan(before);
  await page.reload();
  await expect(page.getByPlaceholder(/Rechercher/)).toHaveValue("temple");
});
