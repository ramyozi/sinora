import { describe, expect, it } from "vitest";
import {
  commonsFileOriginal,
  isPhotoUrl,
  wikimediaOriginal,
  wikimediaThumb,
} from "./wikimedia";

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

  it("résout les liens Special:FilePath sans redirection", () => {
    // Le dossier vient du MD5 de « Hua_Shan.jpg ».
    expect(
      wikimediaThumb(
        "https://commons.wikimedia.org/wiki/Special:FilePath/Hua%20Shan.jpg?width=1280",
        960,
      ),
    ).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Hua_Shan.jpg/960px-Hua_Shan.jpg",
    );
  });

  it("retrouve l'original d'une vignette", () => {
    expect(
      wikimediaOriginal(
        "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Example.jpg/960px-Example.jpg",
      ),
    ).toBe("https://upload.wikimedia.org/wikipedia/commons/a/a9/Example.jpg");
    expect(
      wikimediaOriginal(
        "https://upload.wikimedia.org/wikipedia/commons/a/a9/Example.jpg",
      ),
    ).toBeNull();
  });

  it("calcule le chemin Commons à partir du nom de fichier", () => {
    expect(commonsFileOriginal("File:example.jpg")).toBe(
      "https://upload.wikimedia.org/wikipedia/commons/a/a9/Example.jpg",
    );
  });

  it("laisse les autres domaines et formats intacts", () => {
    const other = "https://images.unsplash.com/photo-1?w=800";
    expect(wikimediaThumb(other, 960)).toBe(other);
    const tif = "https://upload.wikimedia.org/wikipedia/commons/1/12/Scan.tif";
    expect(wikimediaThumb(tif, 960)).toBe(tif);
  });
});

describe("isPhotoUrl", () => {
  const u = (name: string) =>
    `https://upload.wikimedia.org/wikipedia/commons/a/ab/${encodeURIComponent(name)}?utm_source=x`;
  it("écarte cartes, logos et emblèmes", () => {
    for (const name of [
      "Eastern_China_blank_relief_map.svg",
      "Map_of_Changfeng_Park,_Shanghai.JPG",
      "Rsadaomap2009.jpg",
      "Tai_Kwun_logo.svg",
      "Happy_Valley_LOGO.jpg",
      "China_Fujian2_location_map.svg",
      "Logo_白天鵝賓館.gif",
    ])
      expect(isPhotoUrl(u(name))).toBe(false);
  });
  it("garde les photos, même avec « map » dans un mot", () => {
    for (const name of [
      "Tianping_Mountain_maple.JPG",
      "Happy_Valley_Chengdu_overview_6.jpg",
      "巢湖风光001.jpg",
    ])
      expect(isPhotoUrl(u(name))).toBe(true);
  });
});
