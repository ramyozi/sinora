import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";
import robots from "./robots";
import { getAllEvents } from "@/data/events";
import { SITE_URL } from "@/lib/site";

describe("sitemap et robots", () => {
  const urls = sitemap().map((e) => e.url);

  it("utilise le domaine de production", () => {
    expect(SITE_URL).toBe("https://sinora.ramzibenmansour.com");
    expect(urls.every((u) => u.startsWith(`${SITE_URL}/`))).toBe(true);
    expect(robots().sitemap).toBe(`${SITE_URL}/sitemap.xml`);
  });

  it("liste les pages evenement et activite dans les trois langues", () => {
    const slug = getAllEvents()[0].slug;
    for (const locale of ["fr", "en", "zh"]) {
      expect(urls).toContain(`${SITE_URL}/${locale}/events/${slug}`);
      expect(urls).toContain(`${SITE_URL}/${locale}/activites`);
    }
    expect(urls.some((u) => u.includes("/activites/"))).toBe(true);
  });

  it("n'expose pas le carnet", () => {
    expect(urls.some((u) => u.includes("/journal"))).toBe(false);
  });

  it("n'a pas de doublons", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });
});
