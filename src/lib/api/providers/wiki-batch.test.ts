import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { batchUrl, loadPageImage, parseBatch, WIKI_BATCH_SIZE } =
  await import("./wiki-batch");

const original = (name: string) => ({
  source: `https://upload.wikimedia.org/${name}.jpg`,
  width: 2000,
  height: 1000,
});

describe("parseBatch", () => {
  it("suit normalisation et redirections, null si absent ou sans image", () => {
    const result = parseBatch(
      ["yu Garden", "Kuan-Zhai Alley", "Nowhere", "Datong", "Beijing"],
      {
        query: {
          normalized: [{ from: "yu Garden", to: "Yu Garden" }],
          redirects: [{ from: "Kuan-Zhai Alley", to: "Kuanzhai Alley" }],
          pages: [
            {
              title: "Yu Garden",
              fullurl: "https://en.wikipedia.org/wiki/Yu_Garden",
              original: original("yu"),
            },
            { title: "Kuanzhai Alley", original: original("kz") },
            { title: "Nowhere", missing: true },
            { title: "Datong" },
            { title: "Beijing", original: original("bj") },
          ],
        },
      },
    );
    expect(result.get("yu Garden")).toMatchObject({
      source: "https://upload.wikimedia.org/yu.jpg",
      articleUrl: "https://en.wikipedia.org/wiki/Yu_Garden",
    });
    expect(result.get("Kuan-Zhai Alley")?.articleUrl).toBe(
      "https://en.wikipedia.org/wiki/Kuanzhai%20Alley",
    );
    expect(result.get("Nowhere")).toBeNull();
    expect(result.get("Datong")).toBeNull();
    expect(result.get("Beijing")?.width).toBe(2000);
  });

  it("construit une URL avec tous les titres", () => {
    const url = new URL(batchUrl(["A", "B|C"]));
    expect(url.searchParams.get("titles")).toBe("A|B|C");
    expect(url.searchParams.get("prop")).toBe("pageimages|info");
  });
});

describe("loadPageImage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("regroupe les demandes simultanées par lots de 50", async () => {
    const fetchMock = vi.fn(async (input: string) => {
      const titles = new URL(input).searchParams.get("titles")!.split("|");
      const pages = titles.map((title) => ({
        title,
        original: original(title),
      }));
      return new Response(JSON.stringify({ query: { pages } }));
    });
    vi.stubGlobal("fetch", fetchMock);

    const titles = Array.from({ length: 120 }, (_, i) => `Page ${i}`);
    const images = await Promise.all(
      [...titles, "Page 3"].map((t) => loadPageImage(t)),
    );
    expect(fetchMock).toHaveBeenCalledTimes(Math.ceil(120 / WIKI_BATCH_SIZE));
    expect(images[3]?.source).toContain("Page 3");
    expect(images[120]).toEqual(images[3]);
  });

  it("fait échouer les demandes du lot quand l'appel échoue", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("{}", { status: 429 })),
    );
    await expect(loadPageImage("Tianjin")).rejects.toThrow("429");
  });
});
