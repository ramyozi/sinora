import { expect, test } from "@playwright/test";

// Codes HTTP réels : une adresse inconnue répond 404 et une ancienne adresse
// est redirigée par le serveur (308), pas après coup dans le navigateur.
const MISSING = [
  "/fr/events/evenement-inconnu",
  "/fr/destinations/ville-inconnue",
  "/en/activites/activite-inconnue",
  "/fr/page-inexistante",
  "/zh/a/b/c",
];

for (const path of MISSING) {
  test(`${path} répond 404`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
}

test("une adresse inconnue garde la mise en page du site, dans sa langue", async ({
  page,
}) => {
  await page.goto("/en/page-inexistante");
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to home" })).toBeVisible();
  await expect(page.locator("header").first()).toBeVisible();
});

test("une ancienne adresse d'activité est redirigée par le serveur", async ({
  request,
}) => {
  const response = await request.get(
    "/fr/activites/gen-happy-valley-beijing-1",
    {
      maxRedirects: 0,
    },
  );
  expect(response.status()).toBe(308);
  expect(response.headers().location).toContain(
    "/fr/activites/gen-happy-valley-beijing-9171402",
  );
});

test("une adresse remplacée est redirigée par le serveur", async ({
  request,
}) => {
  const response = await request.get(
    "/fr/activites/gen-the-palace-museum-4441391",
    { maxRedirects: 0 },
  );
  expect(response.status()).toBe(308);
});
