import { expect, test } from "@playwright/test";

// La météo du planificateur n'est demandée que pour les villes choisies,
// après l'affichage de la page (plus d'attente sur Open-Meteo au rendu).
test("charge la météo des seules villes choisies", async ({ page }) => {
  const requested: string[] = [];
  await page.route("**/api/city-context/*", async (route) => {
    const slug = route.request().url().split("/").pop()!;
    requested.push(slug);
    await route.fulfill({
      json: {
        slug,
        weather:
          slug === "pekin"
            ? {
                current: {
                  temperature: 21.4,
                  weatherCode: 0,
                  windSpeed: 5,
                  isDay: true,
                  time: "2027-07-15T10:00",
                },
                daily: [],
              }
            : null,
        aqi: null,
      },
    });
  });

  await page.goto("/fr/route-planner?cities=pekin,xian");
  const pekin = page.getByText("21°C");
  await expect(pekin).toBeVisible();
  await expect(page.getByText("Météo indisponible.").first()).toBeVisible();
  expect(requested.sort()).toEqual(["pekin", "xian"]);
});

// La page d'une ville reste en cache : sa météo arrive ensuite, dans le
// navigateur.
test("affiche la météo d'une ville après le chargement de sa page", async ({
  page,
}) => {
  await page.route("**/api/city-context/*", (route) =>
    route.fulfill({
      json: {
        slug: "pekin",
        weather: {
          current: {
            temperature: 7.6,
            weatherCode: 0,
            windSpeed: 5,
            isDay: true,
            time: "2027-01-15T10:00",
          },
          daily: [],
        },
        aqi: null,
      },
    }),
  );
  await page.goto("/fr/destinations/pekin");
  await expect(page.getByText("8°").first()).toBeVisible();
});

test("sert la liste sans filtre depuis sa version fixe", async ({ page }) => {
  await page.goto("/fr/activites");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page).toHaveURL(/\/fr\/activites$/);
  await page.goto("/fr/activites?category=museum");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
