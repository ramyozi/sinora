import { expect, test } from "@playwright/test";

test.describe("activités et événements d'une ville", () => {
  test("la page ville montre ses activités et ses prochains événements", async ({
    page,
  }) => {
    await page.goto("/fr/destinations/chengdu");
    const main = page.locator("main");
    await expect(main.locator("a[href*='/activites/']").first()).toBeVisible();
    expect(
      await main.locator("a[href*='/activites/']").count(),
    ).toBeGreaterThanOrEqual(3);
    await expect(main.locator("a[href*='/events/']").first()).toBeVisible();
    await main.locator("a[href*='/events?city=chengdu']").first().click();
    await expect(page).toHaveURL(/\/fr\/events\?city=chengdu/);
  });
});
