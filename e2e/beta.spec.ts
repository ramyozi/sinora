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
  await page.getByRole("link", { name: /version améliorée/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-ui", "v2");
  await expect(page).toHaveURL(/\/fr$/);
});

test("le lien ?ui=beta active la bêta et le menu la retire", async ({
  page,
  isMobile,
}) => {
  const panel = isMobile ? "Menu" : "Réglages";
  await page.goto("/fr/events?ui=beta");
  await expect(page).toHaveURL(/\/fr\/events$/);
  await expect(page.locator("html")).toHaveAttribute("data-ui", "v2");

  await page.getByRole("button", { name: panel }).click();
  await page
    .getByRole("dialog", { name: panel })
    .getByRole("link", { name: "Revenir à l'interface actuelle" })
    .click();
  await expect(page).toHaveURL(/\/fr\/events$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-ui", "v2");
  // Revenu de la bêta : le bandeau reste là pour y retourner.
  await expect(
    page.getByRole("link", { name: /version améliorée/ }),
  ).toBeVisible();
});

test.describe("dans la bêta", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await enableBeta(context, baseURL!);
  });

  test("le planificateur crée un voyage et la page montre ses étapes", async ({
    page,
  }) => {
    await page.goto("/fr/route-planner?mode=base");
    await expect(
      page.getByRole("link", { name: "Ville de base" }),
    ).toHaveAttribute("aria-current", "page");
    await page.getByLabel("Ville de base").selectOption("pekin");
    await page.getByLabel("Départ").fill("2027-03-20");
    await page.getByLabel("Retour").fill("2027-03-24");
    await page
      .getByRole("button", { name: "Créer le voyage et son programme" })
      .click();
    await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
    const stages = page.getByRole("region", { name: "Étapes" });
    await expect(stages.getByText("Pékin")).toBeVisible();
    await expect(stages.getByText("5 jours")).toBeVisible();

    await page.goto("/fr/journal");
    await expect(
      page.getByRole("button", { name: "Nouveau voyage" }),
    ).toBeVisible();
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

    await page.goto("/fr/destinations?view=list");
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

  test("le panneau ne répète pas les rubriques de l'en-tête sur grand écran", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/fr/events");
    const panel = isMobile ? "Menu" : "Réglages";
    await page.getByRole("button", { name: panel }).click();
    const dialog = page.getByRole("dialog", { name: panel });
    await expect(dialog.getByText("Langue")).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Agenda" })).toHaveCount(
      isMobile ? 1 : 0,
    );
  });

  test("un clic qui charge montre tout de suite qu'il est pris en compte", async ({
    page,
  }) => {
    await page.goto("/fr/activites?city=pekin");
    await page.route(/category=museum/, async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    await page.getByRole("link", { name: "Musée", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-navigating", "");
    await expect(page).toHaveURL(/category=museum/);
    await expect(page.locator("html")).not.toHaveAttribute("data-navigating");
  });

  test("le menu des cartes passe au-dessus du reste de la page", async ({
    page,
  }) => {
    await page.goto("/fr/events/chongqing-wushan-red-leaves");
    await page.getByRole("button", { name: "Voir sur une carte" }).click();
    const item = page.getByRole("menuitem", { name: /Google Maps/ });
    await expect(item).toBeVisible();
    // Le point au centre de l'entrée doit appartenir au menu, pas à une
    // carte voisine qui le recouvrirait.
    const onTop = await item.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      return !!hit && el.contains(hit);
    });
    expect(onTop).toBe(true);
  });

  test("chaque liste se montre en liste, grille, compacte et carte ou calendrier", async ({
    page,
  }) => {
    await page.goto("/fr/destinations");
    const views = page.getByRole("group", { name: "Affichage" });
    // Sans choix retenu, les villes s'ouvrent sur la carte.
    await expect(views.getByRole("button", { name: "Carte" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await views.getByRole("button", { name: "Grille" }).click();
    await expect(page.locator(".s-vtile").first()).toBeVisible();
    await views.getByRole("button", { name: "Compacte" }).click();
    await expect(page.locator(".s-crow").first()).toBeVisible();
    // Le choix est retenu pour la prochaine visite.
    await page.reload();
    await expect(
      page
        .getByRole("group", { name: "Affichage" })
        .getByRole("button", { name: "Compacte" }),
    ).toHaveAttribute("aria-pressed", "true");

    await page.goto("/fr/events");
    await page
      .getByRole("group", { name: "Affichage" })
      .getByRole("button", { name: "Calendrier" })
      .click();
    await expect(page.locator(".s-cal").first()).toBeVisible();

    await page.goto("/fr/activites?view=grid");
    await expect(page.locator(".s-vtile").first()).toBeVisible();
    await page
      .getByRole("group", { name: "Affichage" })
      .getByRole("link", { name: "Compacte" })
      .click();
    await expect(page).toHaveURL(/view=compact/);
    await expect(page.locator(".s-crow").first()).toBeVisible();
  });

  test("ce qui se clique montre la main au survol", async ({ page }) => {
    await page.goto("/fr/events");
    const cursors = await page.evaluate(() =>
      [
        ...document.querySelectorAll(
          "main button:not(:disabled), main a[href], main select",
        ),
      ]
        .filter((el) => (el as HTMLElement).offsetParent !== null)
        .filter((el) => getComputedStyle(el).cursor !== "pointer")
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(cursors).toEqual([]);
  });

  test("la recherche de l'accueil filtre les villes", async ({ page }) => {
    await page.goto("/fr/destinations?q=gui&view=list");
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
        "/fr/journal",
        "/fr/route-planner",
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
