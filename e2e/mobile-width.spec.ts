import { expect, test } from "@playwright/test";

// Sur le plus petit téléphone courant (320 px), aucune page ne doit défiler
// en largeur : un tableau masqué ou un graphique trop large suffisait à
// faire glisser toute la page.
const PAGES = [
  "/fr",
  "/fr/destinations",
  "/fr/destinations/chongqing",
  "/fr/destinations/harbin",
  "/fr/events",
  "/fr/events?city=lanzhou",
  "/fr/activites",
  "/fr/activites/forbidden-city-imperial-walk",
  "/fr/savoir-faire",
  "/fr/savoir-faire/glace-harbin",
  "/fr/preparer",
  "/fr/preparer/phrases",
  "/fr/route-planner",
  "/fr/a-propos",
];

test.describe("largeur mobile", () => {
  test.use({ viewport: { width: 320, height: 640 } });
  for (const path of PAGES) {
    test(`ne défile pas en largeur : ${path}`, async ({ page }) => {
      await page.goto(path);
      await page.mouse.wheel(0, 1200);
      const width = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(width.scroll).toBeLessThanOrEqual(width.client);
    });
  }
});
