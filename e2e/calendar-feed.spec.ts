import { expect, test } from "@playwright/test";

test.describe("abonnement à l'agenda", () => {
  test("le flux d'une ville est un calendrier", async ({ request }) => {
    const response = await request.get("/api/calendar/pekin?lang=fr");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/calendar");
    const body = await response.text();
    expect(body).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(body).toContain("X-WR-CALNAME:Sinora : Pékin");
    expect(body).toContain("BEGIN:VEVENT");
    expect((await request.get("/api/calendar/inconnue")).status()).toBe(404);
  });

  test("la page ville propose les liens d'abonnement", async ({ page }) => {
    await page.goto("/fr/destinations/pekin");
    await page.getByText("S'abonner", { exact: true }).click();
    await expect(
      page.getByRole("link", { name: "Apple Calendrier, Outlook" }),
    ).toHaveAttribute("href", /^webcal:\/\/.+\/api\/calendar\/pekin\?lang=fr$/);
    await expect(
      page.getByRole("link", { name: "Google Agenda" }),
    ).toHaveAttribute(
      "href",
      /^https:\/\/calendar\.google\.com\/calendar\/r\?cid=webcal/,
    );
  });

  test("l'agenda filtré sur une ville propose l'abonnement", async ({
    page,
  }) => {
    await page.goto("/fr/events?city=xian");
    await page.getByText("S'abonner", { exact: true }).click();
    await expect(
      page.getByRole("link", { name: "Apple Calendrier, Outlook" }),
    ).toHaveAttribute("href", /\/api\/calendar\/xian\?lang=fr$/);
  });
});
