import { expect, test } from "@playwright/test";

// Aperçus de partage : chaque page annonce une image Open Graph qui doit
// réellement se générer (une erreur de mise en page Satori ne casse que
// l'image, pas la page, et passait inaperçue).
const PAGES = [
  "/fr",
  "/en/events",
  "/zh/destinations/pekin",
  "/fr/preparer/visa",
  "/fr/events/beijing-yuyuantan-cherry-blossom",
];

test.describe("aperçus de partage", () => {
  for (const path of PAGES) {
    test(`${path} annonce une image Open Graph valide`, async ({
      page,
      request,
    }) => {
      await page.goto(path);
      const content = await page
        .locator('meta[property="og:image"]')
        .first()
        .getAttribute("content");
      expect(content).toBeTruthy();
      const url = new URL(content!);
      if (url.hostname === "upload.wikimedia.org") {
        // Photo de la page (événement, ville) : un JPEG ou PNG Wikimedia.
        expect(url.pathname).toMatch(/\.(jpe?g|png)$/i);
      } else {
        const response = await request.get(url.pathname + url.search);
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toContain("image/png");
        expect((await response.body()).byteLength).toBeGreaterThan(10_000);
      }

      // Le titre partagé est celui de la page, pas celui de l'accueil.
      const ogTitle = await page
        .locator('meta[property="og:title"]')
        .getAttribute("content");
      expect(ogTitle).toBe(await page.title());
    });
  }
});
