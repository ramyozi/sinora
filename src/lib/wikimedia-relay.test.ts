import { afterEach, describe, expect, it, vi } from "vitest";
import {
  relayWikimedia,
  WIKIMEDIA_USER_AGENT,
  wikimediaUpstream,
} from "./wikimedia-relay";

const PATH = [
  "wikipedia",
  "commons",
  "thumb",
  "a",
  "a9",
  "Example.jpg",
  "960px-Example.jpg",
];

describe("wikimediaUpstream", () => {
  it("reconstruit l'URL d'origine", () => {
    expect(wikimediaUpstream(PATH)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Example.jpg/960px-Example.jpg",
    );
  });

  it("refuse les chemins hors des fichiers Wikipedia", () => {
    expect(wikimediaUpstream(["w", "index.php", "a", "b"])).toBeNull();
    expect(wikimediaUpstream(["wikipedia", "..", "a", "b"])).toBeNull();
    expect(wikimediaUpstream(["wikipedia"])).toBeNull();
  });
});

describe("relayWikimedia", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("s'identifie et rend une réponse mise en cache par le CDN", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("img", {
        status: 200,
        headers: { "content-type": "image/jpeg" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const res = await relayWikimedia(PATH);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/jpeg");
    expect(res.headers.get("cache-control")).toContain("s-maxage=31536000");
    expect(fetchMock.mock.calls[0][1].headers["User-Agent"]).toBe(
      WIKIMEDIA_USER_AGENT,
    );
  });

  it("redirige vers la source, gardée une heure, quand Wikimedia limite (429)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(null, { status: 429 })),
    );
    const res = await relayWikimedia(PATH);
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toContain("upload.wikimedia.org");
    expect(res.headers.get("cache-control")).toBe(
      "public, max-age=0, s-maxage=3600",
    );
  });
});
