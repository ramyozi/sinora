import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, trackConsoleErrors } from "./helpers";

const LOCALES = ["fr", "en", "zh"] as const;
const PAGES = [
  "",
  "/destinations",
  "/destinations/pekin",
  "/events",
  "/events/beijing-yuyuantan-cherry-blossom",
  "/activites",
  "/route-planner",
  "/route-planner?mode=base",
  "/journal",
  "/preparer",
  "/a-propos",
  "/confidentialite",
];

for (const locale of LOCALES) {
  for (const path of PAGES) {
    test(`${locale}${path || "/"} s'affiche sans erreur`, async ({ page }) => {
      const errors = trackConsoleErrors(page);
      const response = await page.goto(`/${locale}${path}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("main")).toBeVisible();
      await page.waitForLoadState("networkidle");
      await expectNoHorizontalOverflow(page);
      expect(errors).toEqual([]);
    });
  }
}

test("redirige un ancien slug d'evenement", async ({ page }) => {
  const response = await page.goto("/fr/events/shanghai-pride-arts");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveURL(/shanghai-international-film-festival/);
});
