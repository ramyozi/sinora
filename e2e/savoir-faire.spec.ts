import { expect, test } from "@playwright/test";

test("cherche un savoir-faire et ouvre sa fiche", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fr/savoir-faire");
  await page.getByRole("button", { name: "Liste" }).click();
  const search = page.getByPlaceholder("Thé, broderie, une ville");
  await search.fill("nouilles");
  await expect(page.getByText("1 savoir-faire")).toBeVisible();
  await page
    .getByRole("link", { name: /Les nouilles au bœuf de Lanzhou/ })
    .click();
  await expect(page).toHaveURL(/\/fr\/savoir-faire\/nouilles-lanzhou$/);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Les nouilles au bœuf de Lanzhou",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Une journée" }),
  ).toBeVisible();
});

test("filtre par famille sur grand écran", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/fr/savoir-faire");
  await page.getByRole("button", { name: "Thé", exact: true }).click();
  await expect(page.getByText("3 savoir-faire")).toBeVisible();
  await page.getByRole("button", { name: "Tout", exact: true }).click();
  await expect(page.getByText("23 savoir-faire")).toBeVisible();
});

test("la page ville renvoie vers son savoir-faire", async ({ page }) => {
  await page.goto("/fr/destinations/hangzhou");
  await page.getByRole("link", { name: /Le thé vert Longjing/ }).click();
  await expect(page).toHaveURL(/\/fr\/savoir-faire\/the-longjing$/);
});
