import { expect, test } from "@playwright/test";

const rows = "#activities-results a[href*='/activites/']";

test("affiche les activites par pages de 24", async ({ page }) => {
  await page.goto("/fr/activites?view=list");
  await expect(page.locator(rows)).toHaveCount(24);
  await page
    .getByRole("navigation", { name: "Pagination" })
    .getByRole("link", { name: "Page suivante" })
    .click();
  await expect(page).toHaveURL(/[?&]page=2/);
  await expect(page.locator(rows)).toHaveCount(24);
});

test("filtre par categorie depuis l'URL", async ({ page }) => {
  await page.goto("/fr/activites?category=museum");
  await expect(page.locator(rows).first()).toBeVisible();
  await expect(
    page.getByRole("link", { name: /^Musée/ }).first(),
  ).toHaveAttribute("aria-current", "true");
});

// Plus de 2 000 activités : la liste est filtrée côté serveur et les filtres
// vivent dans l'URL.
test("garde la recherche et les filtres dans l'adresse", async ({ page }) => {
  await page.goto("/fr/activites?city=chongqing");
  const count = page.locator("[aria-live='polite']").first();
  const total = async () => Number((await count.innerText()).match(/\d+/)![0]);
  const before = await total();
  expect(before).toBeGreaterThan(10);
  const search = page.getByPlaceholder("Lieu, quartier, envie");
  await search.fill("temple");
  await search.press("Enter");
  await expect(page).toHaveURL(/[?&]q=temple/);
  await expect(page).toHaveURL(/city=chongqing/);
  await expect.poll(total).toBeLessThan(before);
  await page.reload();
  await expect(page.getByPlaceholder("Lieu, quartier, envie")).toHaveValue(
    "temple",
  );
});
