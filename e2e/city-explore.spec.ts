import { expect, test } from "@playwright/test";

test.describe("activités et événements d'une ville", () => {
  test("la page ville montre ses activités et ses prochains événements", async ({
    page,
  }) => {
    await page.goto("/fr/destinations/chengdu");
    const activities = page.getByRole("region", {
      name: "Activités à Chengdu",
    });
    await expect(activities.getByRole("link").first()).toBeVisible();
    expect(
      await activities.locator("article, a[href*='/activites/']").count(),
    ).toBeGreaterThanOrEqual(3);
    const events = page.getByRole("region", {
      name: "Événements à venir à Chengdu",
    });
    await expect(events.locator("a[href*='/events/']").first()).toBeVisible();
    await events.getByRole("link", { name: /Voir les \d+ événements/ }).click();
    await expect(page).toHaveURL(/\/fr\/events\?city=chengdu/);
    // Pas de bandeau national sous « Événements à Chengdu ».
    await expect(page.getByText("En ce moment en Chine")).toHaveCount(0);
  });
});
