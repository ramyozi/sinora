import { expect, test } from "@playwright/test";

// Codes HTTP réels : une adresse inconnue répond 404 et une ancienne adresse
// est redirigée par le serveur (308), pas après coup dans le navigateur.
const MISSING = [
  "/fr/events/evenement-inconnu",
  "/fr/destinations/ville-inconnue",
  "/en/activites/activite-inconnue",
];

for (const path of MISSING) {
  test(`${path} répond 404`, async ({ request }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
}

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
