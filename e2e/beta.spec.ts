import AxeBuilder from "@axe-core/playwright";
import { expect, test, type BrowserContext } from "@playwright/test";
import { expectNoHorizontalOverflow, trackConsoleErrors } from "./helpers";

// Bêta 2.0 : bascule aller et retour depuis l'interface actuelle, parcours
// principaux et accessibilité de la nouvelle interface.

async function enableBeta(context: BrowserContext, baseURL: string) {
  await context.addCookies([{ name: "sinora-ui", value: "v2", url: baseURL }]);
}

test("l'interface actuelle reste celle par défaut et propose la bêta", async ({
  page,
}) => {
  await page.goto("/fr");
  await expect(page.locator("html")).not.toHaveAttribute("data-ui", "v2");
  await page.getByRole("link", { name: "Essayer la bêta" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ui", "v2");
  await expect(page).toHaveURL(/\/fr$/);
});

test("le lien ?ui=beta active la bêta et le menu la retire", async ({
  page,
}) => {
  await page.goto("/fr/events?ui=beta");
  await expect(page).toHaveURL(/\/fr\/events$/);
  await expect(page.locator("html")).toHaveAttribute("data-ui", "v2");

  await page.getByRole("button", { name: "Menu" }).click();
  await page
    .getByRole("dialog", { name: "Menu" })
    .getByRole("link", { name: "Revenir à l'interface actuelle" })
    .click();
  await expect(page).toHaveURL(/\/fr\/events$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-ui", "v2");
  // Revenu de la bêta : plus d'invitation.
  await expect(page.getByRole("link", { name: "Essayer la bêta" })).toHaveCount(
    0,
  );
});

test.describe("dans la bêta", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await enableBeta(context, baseURL!);
  });

  test("accueil, ville, événement et activité s'enchaînent", async ({
    page,
  }) => {
    const errors = trackConsoleErrors(page);
    await page.goto("/fr");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Où partir en Chine",
    );
    await expectNoHorizontalOverflow(page);

    await page.goto("/fr/destinations");
    await page
      .getByRole("searchbox", { name: "Chercher une ville" })
      .fill("chengdu");
    await page
      .getByRole("link", { name: /Chengdu/ })
      .first()
      .click();
    await expect(page).toHaveURL(/\/fr\/destinations\/chengdu$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Chengdu");
    await expectNoHorizontalOverflow(page);

    await page.goto("/fr/events?city=chengdu");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Événements à Chengdu",
    );
    await page.locator("#events-results a").first().click();
    await expect(page).toHaveURL(/\/fr\/events\/[a-z0-9-]+$/);
    await expectNoHorizontalOverflow(page);

    await page.goto("/fr/activites?city=chengdu");
    await page.locator("#activities-results a").first().click();
    await expect(page).toHaveURL(/\/fr\/activites\/[a-z0-9-]+$/);
    await expectNoHorizontalOverflow(page);

    // Les photos viennent de Wikimedia : une image refusée n'est pas une
    // erreur de la page.
    expect(errors.filter((e) => !/Failed to load resource/.test(e))).toEqual(
      [],
    );
  });

  test("la recherche de l'accueil filtre les villes", async ({ page }) => {
    await page.goto("/fr/destinations?q=gui");
    await expect(
      page.getByRole("link", { name: /Guilin/ }).first(),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Pékin/ })).toHaveCount(0);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`pages principales sans violation grave (${scheme})`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: scheme });
      for (const path of [
        "/fr",
        "/fr/destinations",
        "/fr/destinations/pekin",
        "/fr/events",
        "/fr/activites?city=pekin",
        "/fr/preparer",
      ]) {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        const { violations } = await new AxeBuilder({ page })
          .exclude(".maplibregl-canvas")
          .analyze();
        const serious = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${path} ${v.id}: ${v.nodes.length}`);
        expect(serious).toEqual([]);
      }
    });
  }
});
