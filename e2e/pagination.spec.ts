import { expect, test } from "@playwright/test";

// Navigation par flèches : présentes sur mobile comme sur ordinateur (les
// numéros de page ne s'affichent qu'à partir de la tablette).
test.describe("pagination", () => {
  test("les événements se parcourent par pages", async ({ page }) => {
    await page.goto("/fr/events");
    const nav = page.getByRole("navigation", { name: "Pagination" });
    const firstCard = page
      .locator("#events-results a[href*='/events/']")
      .first();
    const first = await firstCard.getAttribute("href");
    await nav.getByRole("link", { name: "Page suivante" }).click();
    await expect(page).toHaveURL(/[?&]page=2/);
    await expect(page.getByText(/^25 à 48 sur \d+$/)).toBeVisible();
    await expect(firstCard).not.toHaveAttribute("href", first!);

    // Une recherche ramène à la première page.
    await page.getByPlaceholder(/Rechercher un événement/).fill("lanternes");
    await expect(page).not.toHaveURL(/page=/);
  });

  test("les activités se parcourent par pages", async ({ page }) => {
    await page.goto("/fr/activites?page=3");
    await expect(page.getByText(/49 à 72 sur \d+/)).toBeVisible();
    await page
      .getByRole("navigation", { name: "Pagination" })
      .getByRole("link", { name: "Page précédente" })
      .click();
    await expect(page).toHaveURL(/[?&]page=2/);
  });

  test("une page hors limites revient à la dernière", async ({ page }) => {
    await page.goto("/fr/events?page=999");
    const nav = page.getByRole("navigation", { name: "Pagination" });
    await expect(
      nav.getByRole("link", { name: "Page précédente" }),
    ).toBeVisible();
    await expect(nav.getByRole("link", { name: "Page suivante" })).toHaveCount(
      0,
    );
  });
});
