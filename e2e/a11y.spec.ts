import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Accessibilite : aucune violation grave (contraste, roles, libelles) sur les
// pages principales, en theme clair et sombre.
const PAGES = [
  "/fr",
  "/fr/destinations",
  "/fr/destinations/pekin",
  "/fr/events",
  "/fr/events/beijing-yuyuantan-cherry-blossom",
  "/fr/activites",
  "/fr/savoir-faire",
  "/fr/savoir-faire/the-longjing",
  "/fr/route-planner",
  "/fr/route-planner?mode=base",
  "/fr/journal",
  "/fr/preparer",
  "/fr/preparer/calendrier",
  "/fr/preparer/budget",
  "/fr/preparer/visa",
  "/fr/a-propos",
  "/fr/confidentialite",
  "/en/events",
  "/zh/destinations/pekin",
];

for (const scheme of ["light", "dark"] as const) {
  test.describe(`theme ${scheme}`, () => {
    test.use({ colorScheme: scheme });
    for (const path of PAGES) {
      test(`${path} sans violation grave`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        const { violations } = await new AxeBuilder({ page })
          .exclude(".maplibregl-canvas")
          .analyze();
        const serious = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map(
            (v) =>
              `${v.id}: ${v.nodes
                .map((n) => n.target.join(" "))
                .slice(0, 3)
                .join(", ")}`,
          );
        expect(serious).toEqual([]);
      });
    }
  });
}
