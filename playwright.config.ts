import { defineConfig, devices } from "@playwright/test";

// Tests de bout en bout sur le build de production. En local, `PW_CHROME`
// permet d'utiliser un Chrome deja installe au lieu du navigateur Playwright.
// `E2E_BASE_URL` vise un site deja en ligne (surveillance de la production) :
// aucun serveur local n'est alors demarre. Pour la recette d'un deploiement
// protege, `E2E_STORAGE_STATE` pointe vers un fichier d'etat Playwright
// contenant le cookie d'acces Vercel. La barre d'outils Vercel des previews
// interroge le reseau en continu : l'en-tete x-vercel-skip-toolbar la retire.
const port = Number(process.env.E2E_PORT ?? 3200);
const remote = process.env.E2E_BASE_URL;
const baseURL = remote ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: {
    baseURL,
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    trace: "retain-on-failure",
    storageState: process.env.E2E_STORAGE_STATE,
    extraHTTPHeaders: remote ? { "x-vercel-skip-toolbar": "1" } : undefined,
    launchOptions: process.env.PW_CHROME
      ? { executablePath: process.env.PW_CHROME }
      : undefined,
  },
  projects: [
    { name: "mobile", use: { ...devices["Pixel 7"], browserName: "chromium" } },
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: remote
    ? undefined
    : {
        command: `pnpm start -p ${port}`,
        url: `${baseURL}/fr`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
