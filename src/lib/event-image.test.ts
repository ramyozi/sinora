import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const lead = vi.fn();
vi.mock("@/lib/api/providers/wiki-image", async () => {
  const actual = await vi.importActual<
    typeof import("@/lib/api/providers/wiki-image")
  >("@/lib/api/providers/wiki-image");
  return { ...actual, getWikiLeadImage: (t: string) => lead(t) };
});

const { resolveEventImage, commonsPage } = await import("./event-image");

const base = {
  slug: "harbin-ice-snow",
  title: { fr: "", en: "", zh: "" },
} as never;

describe("photo d'un événement", () => {
  beforeEach(() => lead.mockReset());

  it("préfère la photo choisie, sans appeler Wikipédia", async () => {
    const image = await resolveEventImage({
      ...(base as object),
      imageUrl:
        "https://commons.wikimedia.org/wiki/Special:FilePath/Ice_castle_Harbin.jpg",
      wikiTitle: "Harbin",
    } as never);
    expect(lead).not.toHaveBeenCalled();
    expect(image?.url).toContain("upload.wikimedia.org");
    expect(image?.url).toContain("Ice_castle_Harbin.jpg");
    expect(image?.articleUrl).toBe(
      "https://commons.wikimedia.org/wiki/File:Ice_castle_Harbin.jpg",
    );
  });

  it("retombe sur l'article puis sur la ville", async () => {
    lead.mockResolvedValueOnce(null).mockResolvedValueOnce({ url: "city" });
    const image = await resolveEventImage(
      { ...(base as object), wikiTitle: "Missing" } as never,
      "Harbin",
    );
    expect(lead).toHaveBeenNthCalledWith(1, "Missing");
    expect(lead).toHaveBeenNthCalledWith(2, "Harbin");
    expect(image).toEqual({ url: "city" });
  });

  it("saute l'image de l'article quand elle a été écartée", async () => {
    lead.mockResolvedValueOnce({ url: "city" });
    const image = await resolveEventImage(
      {
        ...(base as object),
        wikiTitle: "Songhua River",
        wikiImage: false,
      } as never,
      "Harbin",
    );
    expect(lead).toHaveBeenCalledTimes(1);
    expect(lead).toHaveBeenCalledWith("Harbin");
    expect(image).toEqual({ url: "city" });
  });

  it("donne la page Commons du fichier", () => {
    expect(
      commonsPage(
        "https://commons.wikimedia.org/wiki/Special:FilePath/A_b.jpg",
      ),
    ).toBe("https://commons.wikimedia.org/wiki/File:A_b.jpg");
  });
});
