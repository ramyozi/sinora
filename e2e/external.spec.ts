import { expect, test } from "@playwright/test";

// Accès depuis la Chine : le navigateur ne doit contacter que le domaine du
// site. Images et cartes passent par /media/... (voir src/lib/media-proxy.ts).

const PAGES = [
  "/fr",
  "/fr/events",
  "/fr/destinations",
  "/fr/destinations/pekin",
  "/fr/activites",
  "/fr/activites/forbidden-city-imperial-walk",
  "/fr/route-planner",
  "/fr/preparer/apps",
];

for (const path of PAGES) {
  test(`aucune ressource externe sur ${path}`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (url.startsWith("data:") || url.startsWith("blob:")) return;
      // Repli du relais : si Wikimedia refuse (limites sur les machines de
      // CI), /media/wikimedia/... redirige vers la source. Ce n'est pas une
      // ressource externe référencée par la page.
      const from = request.redirectedFrom()?.url();
      if (from?.startsWith(`${origin}/media/`)) return;
      // Script de commentaires que Vercel injecte sur les previews
      // uniquement ; absent en production.
      if (new URL(url).hostname === "vercel.live") return;
      if (new URL(url).origin !== origin) external.push(url);
    });
    await page.goto(path, { waitUntil: "networkidle" });
    // Laisse le temps aux cartes et aux images différées de se charger.
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(1500);
    expect(external).toEqual([]);
  });
}

test("la carte charge son style par le domaine du site", async ({ page }) => {
  const style = page.waitForResponse(
    (r) => r.url().includes("/media/map/styles/"),
    { timeout: 15000 },
  );
  await page.goto("/fr/destinations/pekin");
  await page.getByTestId("city-map").scrollIntoViewIfNeeded();
  const response = await style;
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("json");
});

test.describe("carte indisponible", () => {
  // Le service worker relaierait les requêtes de la carte hors de portée de
  // page.route : on le désactive pour simuler la panne.
  test.use({ serviceWorkers: "block" });

  test("affiche un message si la carte ne peut pas se charger", async ({
    page,
  }) => {
    await page.route("**/media/map/**", (route) => route.abort());
    await page.goto("/fr/destinations/pekin");
    await page.getByTestId("city-map").scrollIntoViewIfNeeded();
    await expect(
      page.getByRole("status").filter({ hasText: "La carte ne se charge pas" }),
    ).toBeVisible({ timeout: 20000 });
  });

  test("affiche un message sans WebGL2", async ({ page }) => {
    // MapLibre 6 exige WebGL2 : sur un appareil qui ne l'a pas, la page doit
    // rester utilisable et expliquer l'absence de carte.
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === "webgl2" || type === "webgl") return null;
        return (original as (...a: unknown[]) => unknown).call(
          this,
          type,
          ...args,
        );
      } as typeof HTMLCanvasElement.prototype.getContext;
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/fr/destinations/pekin");
    await page.getByTestId("city-map").scrollIntoViewIfNeeded();
    await expect(
      page.getByRole("status").filter({ hasText: "La carte ne se charge pas" }),
    ).toBeVisible({ timeout: 20000 });
    expect(errors).toEqual([]);
  });
});
