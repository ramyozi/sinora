import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { trackConsoleErrors } from "./helpers";

/**
 * Erreurs console de la page, sans les refus de débit (429) des photos
 * Wikimedia, qui ne disent rien de l'affichage.
 */
function pageErrors(page: Page): () => string[] {
  const errors = trackConsoleErrors(page);
  return () => errors.filter((e) => !/status of 429/.test(e));
}

// Nouvelle interface : chaque affichage des listes et chaque page principale, du plus
// petit téléphone au grand écran. On vérifie que rien ne déborde, que la
// navigation est la bonne pour la largeur, que les affichages ont la forme
// attendue (colonnes de la grille, semaine du calendrier) et que les
// contrastes tiennent en clair comme en sombre.

const FORMATS = [
  { name: "petit téléphone", width: 320, height: 640 },
  { name: "téléphone", width: 390, height: 844 },
  { name: "tablette portrait", width: 768, height: 1024 },
  { name: "tablette paysage", width: 1024, height: 768 },
  { name: "portable", width: 1366, height: 768 },
  { name: "grand écran", width: 1920, height: 1080 },
] as const;

const LISTS = [
  { path: "/fr/destinations", views: ["list", "grid", "compact", "map"] },
  { path: "/fr/events", views: ["list", "grid", "compact", "calendar"] },
  { path: "/fr/activites", views: ["list", "grid", "compact", "map"] },
] as const;

const PAGES = [
  "/fr",
  "/fr/destinations/pekin",
  "/fr/destinations/foshan",
  "/fr/events/macao-fireworks-contest",
  "/fr/activites/forbidden-city-imperial-walk",
  "/fr/preparer",
  "/fr/savoir-faire/nouilles-lanzhou",
  "/fr/preparer/phrases",
  "/fr/preparer/visa",
  "/fr/journal",
  "/fr/route-planner",
  "/fr/a-propos",
  "/en/events?view=grid",
  "/zh/destinations?view=compact",
];

test.beforeEach(async ({}, testInfo) => {
  // Les largeurs sont fixées test par test : un seul projet suffit.
  test.skip(testInfo.project.name !== "desktop", "largeurs fixées à la main");
});

/** Éléments visibles qui sortent de l'écran sans être dans une zone qui défile. */
async function overflowing(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const clipped = (el: Element) => {
      for (
        let p = el.parentElement;
        p && p !== document.body;
        p = p.parentElement
      ) {
        const ox = getComputedStyle(p).overflowX;
        if (ox !== "visible") return true;
      }
      return false;
    };
    const out: string[] = [];
    for (const el of document.body.querySelectorAll("*")) {
      if (el.closest(".maplibregl-map, dialog:not([open])")) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || s.position === "fixed") continue;
      if ((r.right > vw + 1 || r.left < -1) && !clipped(el)) {
        const cls = typeof el.className === "string" ? el.className : "";
        out.push(
          `${el.tagName.toLowerCase()}.${cls.split(" ").slice(0, 3).join(".")} [${Math.round(r.left)}..${Math.round(r.right)}]`,
        );
      }
    }
    return out.slice(0, 10);
  });
}

async function expectLayout(page: Page, width: number) {
  expect(await overflowing(page), "éléments hors de l'écran").toEqual([]);
  const size = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(size.scroll, "la page défile en largeur").toBeLessThanOrEqual(
    size.client,
  );

  // Barre d'onglets sur téléphone et tablette, liens d'en-tête au-delà.
  if (width < 1024) {
    await expect(page.locator(".s-tabbar")).toBeVisible();
    await expect(page.locator(".s-links")).toBeHidden();
  } else {
    await expect(page.locator(".s-tabbar")).toBeHidden();
    await expect(page.locator(".s-links")).toBeVisible();
  }
}

/** Colonnes réellement affichées par une grille CSS. */
async function columns(page: Page, selector: string): Promise<number> {
  return page
    .locator(selector)
    .first()
    .evaluate(
      (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
    );
}

for (const format of FORMATS) {
  test.describe(format.name, () => {
    test.use({ viewport: { width: format.width, height: format.height } });

    for (const list of LISTS) {
      test(`affichages de ${list.path}`, async ({ page }) => {
        const errors = pageErrors(page);
        for (const view of list.views) {
          await page.goto(`${list.path}?view=${view}`);
          await page.mouse.wheel(0, 1500);

          // Le sélecteur tient dans la largeur, avec des cibles assez grandes.
          const views = page.getByRole("group", { name: "Affichage" });
          await expect(views).toBeVisible();
          const box = await views.boundingBox();
          expect(box!.x + box!.width).toBeLessThanOrEqual(format.width);
          for (const seg of await views.locator("> *").all()) {
            expect((await seg.boundingBox())!.height).toBeGreaterThanOrEqual(
              36,
            );
          }
          const current = views.locator(
            '[aria-pressed="true"], [aria-current="page"]',
          );
          await expect(current).toHaveCount(1);
          // Sous 520 px, l'icône seule ; le nom reste dans l'accessibilité.
          await expect(current.locator(".s-vl")).toHaveCSS(
            "position",
            format.width < 520 ? "absolute" : "static",
          );

          if (view === "grid") {
            await expect(page.locator(".s-vtile").first()).toBeVisible();
            const expected =
              format.width >= 1200 ? 4 : format.width >= 768 ? 3 : 2;
            expect(await columns(page, ".s-vgrid")).toBe(expected);
            // Titre et détails restent dans leur tuile.
            const spill = await page
              .locator(".s-vtile")
              .evaluateAll(
                (tiles) =>
                  tiles
                    .slice(0, 12)
                    .filter((t) => t.scrollWidth > t.clientWidth + 1).length,
              );
            expect(spill).toBe(0);
          }
          if (view === "compact") {
            const rows = page.locator(".s-crow");
            await expect(rows.first()).toBeVisible();
            expect(
              (await rows.first().boundingBox())!.height,
            ).toBeGreaterThanOrEqual(44);
          }
          if (view === "list") {
            await expect(
              page.locator("main a.s-row, main .s-row").first(),
            ).toBeVisible();
          }
          if (view === "calendar") {
            const cal = page.locator(".s-cal").first();
            await expect(cal).toBeVisible();
            expect(await columns(page, ".s-cal")).toBe(7);
            const cell = (await cal.locator(".s-day").first().boundingBox())!;
            expect(cell.width).toBeGreaterThanOrEqual(38);
            // Titres dans les cases sur grand écran, points et liste ailleurs.
            if (format.width >= 1024) {
              await expect(cal.locator("a").first()).toBeVisible();
            } else {
              await expect(cal.locator(".s-dots").first()).toBeVisible();
              await expect(page.locator(".s-crow").first()).toBeVisible();
            }
          }
          if (view === "map") {
            const map = page.locator('[role="application"]').first();
            await expect(map).toBeVisible();
            const m = (await map.boundingBox())!;
            expect(m.height).toBeGreaterThanOrEqual(300);
            expect(m.x + m.width).toBeLessThanOrEqual(format.width);
          }

          await expectLayout(page, format.width);
        }
        expect(errors()).toEqual([]);
      });
    }
  });
}

test.describe("pages principales", () => {
  for (const path of PAGES) {
    test(`${path} à toutes les largeurs`, async ({ page }) => {
      const errors = pageErrors(page);
      for (const format of FORMATS) {
        await page.setViewportSize({
          width: format.width,
          height: format.height,
        });
        await page.goto(path);
        await page.mouse.wheel(0, 2000);
        await expectLayout(page, format.width);
      }
      expect(errors()).toEqual([]);
    });
  }
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(`contrastes en thème ${scheme}`, () => {
    test.use({ colorScheme: scheme });
    for (const width of [390, 1366]) {
      test(`affichages des listes à ${width} px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        for (const list of LISTS) {
          for (const view of list.views.filter((v) => v !== "map")) {
            await page.goto(`${list.path}?view=${view}`);
            // Les fiches liées sont des pages en cache, préchargées en entier
            // dès qu'elles apparaissent : le réseau ne se calme pas tout de
            // suite sur un serveur froid. La liste rendue suffit à l'analyse.
            await page.waitForLoadState("load");
            await page.locator("main").first().waitFor();
            const { violations } = await new AxeBuilder({ page })
              .exclude(".maplibregl-canvas")
              .analyze();
            const serious = violations
              .filter((v) => v.impact === "serious" || v.impact === "critical")
              .map(
                (v) =>
                  `${list.path}?view=${view} ${v.id}: ${v.nodes
                    .map((n) => n.target.join(" "))
                    .slice(0, 3)
                    .join(", ")}`,
              );
            expect(serious).toEqual([]);
          }
        }
      });
    }
  });
}
