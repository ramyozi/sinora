import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, trackConsoleErrors } from "./helpers";

// Nouvelle interface, servie à tous : bascule vers l'ancienne (conservée pour
// mémoire) et retour, parcours principaux et accessibilité.

test("la nouvelle interface est celle par défaut, sans mention bêta", async ({
  page,
}) => {
  await page.goto("/fr");
  await expect(page.locator("html")).toHaveAttribute("data-ui", "v2");
  await expect(page.getByText(/\bBêta\b/)).toHaveCount(0);
});

test("les réglages ouvrent l'ancienne interface et son bandeau ramène", async ({
  page,
  isMobile,
}) => {
  const panel = isMobile ? "Menu" : "Réglages";
  await page.goto("/fr/events");
  await page.getByRole("button", { name: panel }).click();
  const dialog = page.getByRole("dialog", { name: panel });
  await expect(dialog.getByText("plus mise à jour")).toBeVisible();
  await dialog.getByRole("link", { name: "Voir l'ancienne interface" }).click();
  await expect(page).toHaveURL(/\/fr\/events$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-ui", "v2");

  // Le choix tient au rechargement, et le bandeau fixe ramène.
  await page.reload();
  const notice = page
    .getByRole("note")
    .filter({ hasText: "Ancienne interface" });
  await expect(notice).toBeVisible();
  await notice
    .getByRole("link", { name: "Revenir à la nouvelle interface" })
    .click();
  await expect(page).toHaveURL(/\/fr\/events$/);
  await expect(page.locator("html")).toHaveAttribute("data-ui", "v2");
});

test("le lien ?ui=v1 ouvre l'ancienne interface", async ({ page }) => {
  await page.goto("/fr/destinations?ui=v1");
  await expect(page).toHaveURL(/\/fr\/destinations$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-ui", "v2");
  await expect(
    page
      .getByRole("note")
      .getByRole("link", { name: "Revenir à la nouvelle interface" }),
  ).toBeVisible();
});

test.describe("dans la bêta", () => {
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
    // L'écoute des clics se pose à l'hydratation.
    await page.waitForLoadState("networkidle");
    await page.route(/category=museum/, async (route) => {
      await new Promise((r) => setTimeout(r, 1500));
      await route.continue();
    });
    // Le lien peut être préchargé : la navigation est alors trop rapide pour
    // un sondage. On enregistre chaque passage de l'attribut.
    await page.evaluate(() => {
      const w = window as unknown as { navLog: (string | null)[] };
      w.navLog = [];
      new MutationObserver(() =>
        w.navLog.push(document.documentElement.getAttribute("data-navigating")),
      ).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-navigating"],
      });
    });
    await page.getByRole("link", { name: "Musée", exact: true }).click();
    await expect(page).toHaveURL(/category=museum/);
    await expect(page.locator("html")).not.toHaveAttribute("data-navigating");
    const log = await page.evaluate(
      () => (window as unknown as { navLog: (string | null)[] }).navLog,
    );
    expect(log[0]).toBe("");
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

test("un voyage à plusieurs villes affiche les trajets entre les étapes", async ({
  page,
}) => {
  await page.goto("/fr/route-planner?cities=nanjing,wuhan,changsha");
  await page
    .getByRole("button", { name: "Sauvegarder dans mon carnet" })
    .click();
  await expect(page.getByLabel("Nom du voyage")).toHaveValue(
    "Nankin - Changsha",
  );
  await page.getByRole("button", { name: "Sauvegarder", exact: true }).click();
  await page.getByRole("link", { name: "Ouvrir le programme" }).click();
  await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
  const stages = page.getByRole("region", { name: "Étapes" });
  await expect(stages.getByText("Trajets entre les étapes")).toBeVisible();
  await expect(stages.getByText("Nankin - Wuhan")).toBeVisible();
  await expect(stages.getByText("Wuhan - Changsha")).toBeVisible();
  await expect(stages.getByText(/indicatif/).first()).toBeVisible();
});

test.describe("périodes de foule et séjour allongé", () => {
  async function createBaseTrip(
    page: import("@playwright/test").Page,
    city: string,
    start: string,
    end: string,
  ) {
    await page.goto("/fr/route-planner?mode=base");
    await page.getByLabel("Ville de base").selectOption(city);
    await page.getByLabel("Départ").fill(start);
    await page.getByLabel("Retour").fill(end);
    await page
      .getByRole("button", { name: "Créer le voyage et son programme" })
      .click();
    await expect(page).toHaveURL(/\/fr\/journal\/[^/?]+/);
    return page.getByRole("region", { name: "Étapes" });
  }

  test("un voyage début mai prévient des congés du 1er mai", async ({
    page,
  }) => {
    const stages = await createBaseTrip(
      page,
      "pekin",
      "2027-05-01",
      "2027-05-05",
    );
    const note = stages.getByRole("note", {
      name: "Périodes de forte affluence",
    });
    await expect(note).toContainText("Congés du 1er mai");
    await expect(note).toContainText("15 jours avant");
  });

  test("Lhassa pendant le Shoton propose de rester un jour de plus", async ({
    page,
  }) => {
    const stages = await createBaseTrip(
      page,
      "lhassa",
      "2027-07-30",
      "2027-08-02",
    );
    await expect(stages.getByText("4 jours")).toBeVisible();
    await stages
      .getByRole("button", { name: /Rester un jour de plus pour Shoton/ })
      .click();
    await expect(stages.getByText("5 jours")).toBeVisible();
  });
});
