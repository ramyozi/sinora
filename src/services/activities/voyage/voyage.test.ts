import { describe, expect, it } from "vitest";
import type { Activity } from "../../../data/activities/types";
import { cleanWikitext, extractListings, type Listing } from "./parse";
import {
  budgetFrom,
  buildCityVoyage,
  chineseName,
  findMatch,
  lead,
  listingCategory,
  pageUrl,
} from "./build";

const PAGE = `
==See==
* {{see
| name=Jinli Ancient Street | alt=锦里古街 (jǐn lǐ gǔ jiē) | lat=30.6485 | long=104.0475
| price={{CNY|60}} | wikipedia=Jinli | wikidata=Q6202606 | image=Jinli.jpg
| content=An old street near the [[Wuhou Shrine|Wuhouci]] temple, with '''snacks''' at &yen;1-10.<ref>x</ref>
}}
<!-- * {{see| name=Commented out | lat=30.6 | long=104.0 | content=Hidden place that should never appear. }} -->
* {{see| name=No coordinates | content=A place without any coordinates at all. }}

==Drink==
* {{listing| name=Little Bar | alt=小酒馆 | lat=30.64 | long=104.06 | content=Live music most nights, a cornerstone of the local rock scene. }}
`;

function listing(over: Partial<Listing> = {}): Listing {
  return {
    type: "see",
    name: "Somewhere",
    lat: 30.65,
    lng: 104.06,
    content: "A long enough description of a lovely place worth a visit.",
    page: "Chengdu",
    ...over,
  };
}

function existing(over: Partial<Activity>): Activity {
  return {
    slug: "gen-x",
    title: { fr: "X", en: "X", zh: "某地" },
    coordinates: { lat: 30.65, lng: 104.06 },
    ...over,
  } as Activity;
}

const CITY = {
  slug: "chengdu",
  name: { fr: "Chengdu", en: "Chengdu", zh: "成都" },
  coordinates: { lat: 30.66, lng: 104.06 },
};

describe("extractListings", () => {
  const listings = extractListings(PAGE, "Chengdu");

  it("lit les fiches avec coordonnées, hors commentaires", () => {
    expect(listings.map((l) => l.name)).toEqual([
      "Jinli Ancient Street",
      "Little Bar",
    ]);
  });

  it("déduit le type d'un {{listing}} depuis la section", () => {
    expect(listings[1]!.type).toBe("drink");
  });

  it("nettoie le texte et garde les champs utiles", () => {
    const jinli = listings[0]!;
    expect(jinli.content).toBe(
      "An old street near the Wuhouci temple, with snacks at ¥1-10.",
    );
    expect(jinli.price).toBe("¥60");
    expect(jinli.wikidata).toBe("Q6202606");
    expect(jinli.image).toBe("Jinli.jpg");
  });
});

describe("cleanWikitext", () => {
  it("retire modèles inconnus, liens externes et balises", () => {
    expect(
      cleanWikitext(
        "Open {{dead link|2020}}daily<br/>see [http://x.cn the site] {{lang|zh|你好}}",
      ),
    ).toBe("Open daily see the site 你好");
  });
});

describe("conversion", () => {
  it("extrait le nom chinois du champ alt", () => {
    expect(chineseName("锦里古街 (jǐn lǐ gǔ jiē)")).toBe("锦里古街");
    expect(chineseName("Qian Gaoyuan")).toBeUndefined();
  });

  it("classe les fiches", () => {
    expect(listingCategory(listing({ name: "Sichuan Museum" }))).toBe("museum");
    expect(listingCategory(listing({ name: "Wenshu Monastery" }))).toBe(
      "spiritual",
    );
    expect(listingCategory(listing({ type: "eat", name: "Chen Mapo" }))).toBe(
      "food",
    );
    expect(listingCategory(listing({ name: "Bell Tower" }))).toBe("monument");
    expect(listingCategory(listing({ name: "Oriental Pearl TV Tower" }))).toBe(
      "viewpoint",
    );
    expect(listingCategory(listing({ type: "drink", name: "Jah Bar" }))).toBe(
      "nightlife",
    );
  });

  it("estime le budget depuis le prix", () => {
    expect(budgetFrom("Free", "museum")).toBe("free");
    expect(budgetFrom("¥30", "food")).toBe("low");
    expect(budgetFrom("¥80-120", "food")).toBe("moderate");
    expect(budgetFrom(undefined, "park")).toBe("low");
  });

  it("coupe le résumé à la fin d'une vraie phrase", () => {
    expect(lead("Built in A.D. 1341 by locals. It merges styles.")).toBe(
      "Built in A.D. 1341 by locals. It merges styles.",
    );
    expect(
      lead(
        "This large temple was rebuilt in the Ming dynasty and remains very active today. Monks still live here.",
      ),
    ).toBe(
      "This large temple was rebuilt in the Ming dynasty and remains very active today.",
    );
  });

  it("construit l'adresse de la page", () => {
    expect(pageUrl("Beijing/Dongcheng")).toBe(
      "https://en.wikivoyage.org/wiki/Beijing/Dongcheng",
    );
  });
});

describe("findMatch", () => {
  it("reconnaît le même lieu par nom chinois ou proximité", () => {
    const shrine = existing({
      slug: "gen-wuhou",
      title: { fr: "Wuhou", en: "Wuhou Shrine", zh: "武侯祠" },
    });
    expect(
      findMatch(listing({ name: "Wuhouci", alt: "武侯祠" }), [shrine]),
    ).toBe(shrine);
    expect(
      findMatch(listing({ name: "Wuhou Shrine Museum" }), [shrine])?.slug,
    ).toBe("gen-wuhou");
  });

  it("rattache une activité rédigée dont le nom chinois contient celui du lieu", () => {
    const army = existing({
      slug: "terracotta-army-visit",
      title: {
        fr: "Armée",
        en: "Facing the Terracotta Army",
        zh: "直面兵马俑",
      },
    });
    expect(
      findMatch(
        listing({
          name: "Army of Terracotta Warriors and Horses",
          lat: 30.655,
        }),
        [army],
      ),
    ).toBe(army);
    expect(
      findMatch(listing({ name: "Bingmayong", wikidata: "Q2" }), [army], {
        Q2: "兵马俑",
      }),
    ).toBe(army);
  });

  it("ignore un nom proche loin du lieu", () => {
    const far = existing({
      title: { fr: "Wenshu", en: "Wenshu Monastery", zh: "文殊院" },
      coordinates: { lat: 30.8, lng: 104.06 },
    });
    expect(findMatch(listing({ name: "Wenshu Temple" }), [far])).toBe(
      undefined,
    );
  });

  it("garde le même nom exact dans la ville malgré des coordonnées décalées", () => {
    const shifted = existing({
      title: { fr: "Pagodes", en: "Sun and Moon Pagodas", zh: "日月双塔" },
      coordinates: { lat: 30.8, lng: 104.06 },
    });
    expect(
      findMatch(listing({ name: "Sun and Moon Pagodas" }), [shifted]),
    ).toBe(shifted);
  });
});

describe("buildCityVoyage", () => {
  it("enrichit, ajoute et écarte chaînes, doublons et lieux trop loin", () => {
    const known = existing({
      slug: "gen-jinli",
      title: { fr: "Jinli", en: "Jinli Ancient Street", zh: "锦里" },
    });
    const data = buildCityVoyage(
      CITY,
      [
        listing({ name: "Jinli Ancient Street" }),
        listing({ name: "Little Bar", type: "drink", alt: "小酒馆" }),
        listing({ name: "Little Bar", type: "drink" }),
        listing({ name: "Pizza Hut", type: "eat" }),
        listing({ name: "Far away", lat: 32.5 }),
        listing({ name: "Tiny", content: "Too short." }),
      ],
      [known],
    );
    expect(Object.keys(data.enrich)).toEqual(["gen-jinli"]);
    expect(data.added.map((a) => a.slug)).toEqual(["wv-chengdu-little-bar"]);
    const bar = data.added[0]!;
    expect(bar.category).toBe("nightlife");
    expect(bar.title.zh).toBe("小酒馆");
    expect(bar.summary.fr).toBe("Bar à Chengdu.");
    expect(bar.voyage?.url).toBe("https://en.wikivoyage.org/wiki/Chengdu");
  });

  it("met la photo de la fiche ou de Wikidata", () => {
    const data = buildCityVoyage(
      CITY,
      [listing({ name: "Sichuan Museum", wikidata: "Q1", alt: "四川博物院" })],
      [],
      { Q1: "Sichuan Museum.jpg" },
    );
    expect(data.added[0]!.coverImageUrl).toBe(
      "https://commons.wikimedia.org/wiki/Special:FilePath/Sichuan_Museum.jpg",
    );
  });
});

describe("fiches sans texte", () => {
  it("restent de côté dans une ville déjà bien fournie", () => {
    const many = Array.from({ length: 40 }, (_, i) =>
      existing({
        slug: `gen-${i}`,
        title: { fr: `P${i}`, en: `Place ${i}`, zh: "地方" },
        coordinates: { lat: 30.7 + i / 100, lng: 104.2 },
      }),
    );
    const data = buildCityVoyage(
      CITY,
      [listing({ name: "Hong Bridge", alt: "虹桥", content: "" })],
      many,
    );
    expect(data.added).toEqual([]);
  });

  it("gardent un site avec nom chinois, écartent restaurants et noms latins", () => {
    const data = buildCityVoyage(
      CITY,
      [
        listing({ name: "Hong Bridge", alt: "虹桥", content: "" }),
        listing({ name: "Nameless Sight", content: "" }),
        listing({ name: "Noodle Shop", alt: "面馆", type: "eat", content: "" }),
      ],
      [],
    );
    expect(data.added.map((a) => a.title.en)).toEqual(["Hong Bridge"]);
    expect(data.added[0]!.summary.en).toBe("Sight in Chengdu.");
  });
});
