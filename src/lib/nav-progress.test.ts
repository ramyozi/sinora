import { describe, expect, it } from "vitest";
import { isInternalNavigation } from "./nav-progress";

const here = {
  origin: "https://sinora.test",
  pathname: "/fr/activites",
  search: "?city=pekin",
};
const click = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
};
const link = (href: string, target = "", download = false) => ({
  href,
  target,
  hasAttribute: (n: string) => n === "download" && download,
});

describe("isInternalNavigation", () => {
  it("retient un lien vers une autre page ou d'autres filtres", () => {
    expect(isInternalNavigation(link("/fr/events"), click, here)).toBe(true);
    expect(
      isInternalNavigation(link("/fr/activites?city=xian"), click, here),
    ).toBe(true);
  });

  it("ignore la page courante et les ancres", () => {
    expect(
      isInternalNavigation(link("/fr/activites?city=pekin"), click, here),
    ).toBe(false);
    expect(
      isInternalNavigation(link("/fr/activites?city=pekin#top"), click, here),
    ).toBe(false);
  });

  it("ignore les liens externes, nouveaux onglets et téléchargements", () => {
    expect(
      isInternalNavigation(link("https://example.com/"), click, here),
    ).toBe(false);
    expect(
      isInternalNavigation(link("/fr/events", "_blank"), click, here),
    ).toBe(false);
    expect(isInternalNavigation(link("/fr/a.ics", "", true), click, here)).toBe(
      false,
    );
    expect(
      isInternalNavigation(
        link("/fr/events"),
        { ...click, metaKey: true },
        here,
      ),
    ).toBe(false);
    expect(isInternalNavigation(link("/api/ui?v=v1"), click, here)).toBe(false);
  });
});
