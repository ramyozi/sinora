import { describe, expect, it } from "vitest";
import { wikimediaThumb } from "./wikimedia";

const ORIGINAL =
  "https://upload.wikimedia.org/wikipedia/commons/8/8a/Xiamen_International_Marathon_2013.jpg?utm_source=en.wikipedia.org&utm_campaign=api";

describe("wikimediaThumb", () => {
  it("transforme un original en vignette", () => {
    expect(wikimediaThumb(ORIGINAL, 960)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Xiamen_International_Marathon_2013.jpg/960px-Xiamen_International_Marathon_2013.jpg",
    );
  });

  it("change la largeur d'une vignette existante", () => {
    const thumb =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/A_b.jpg/320px-A_b.jpg";
    expect(wikimediaThumb(thumb, 500)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/A_b.jpg/500px-A_b.jpg",
    );
  });

  it("accepte les vignettes du domaine thumb", () => {
    expect(
      wikimediaThumb(
        "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Yu_Garden.jpg/3840px-Yu_Garden.jpg?utm_source=en.wikipedia.org",
        960,
      ),
    ).toBe(
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/45/Yu_Garden.jpg/960px-Yu_Garden.jpg",
    );
  });

  it("garde l'original quand il est plus petit", () => {
    expect(wikimediaThumb(ORIGINAL, 1280, 800)).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/8/8a/Xiamen_International_Marathon_2013.jpg",
    );
  });

  it("rend un SVG en PNG", () => {
    expect(
      wikimediaThumb(
        "https://upload.wikimedia.org/wikipedia/en/4/4a/Logo.svg",
        330,
      ),
    ).toBe(
      "https://upload.wikimedia.org/wikipedia/en/thumb/4/4a/Logo.svg/330px-Logo.svg.png",
    );
  });

  it("borne la largeur des liens Special:FilePath", () => {
    expect(
      wikimediaThumb(
        "https://commons.wikimedia.org/wiki/Special:FilePath/Hua%20Shan.jpg?width=1280",
        960,
      ),
    ).toBe(
      "https://commons.wikimedia.org/wiki/Special:FilePath/Hua%20Shan.jpg?width=960",
    );
  });

  it("laisse les autres domaines et formats intacts", () => {
    const other = "https://images.unsplash.com/photo-1?w=800";
    expect(wikimediaThumb(other, 960)).toBe(other);
    const tif = "https://upload.wikimedia.org/wikipedia/commons/1/12/Scan.tif";
    expect(wikimediaThumb(tif, 960)).toBe(tif);
  });
});
