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
