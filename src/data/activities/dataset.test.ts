import {
  VOYAGE_ALIASES,
  voyageAliasRedirects,
} from "@/services/activities/voyage/build";
import { describe, expect, it } from "vitest";
import {
  curatedActivities,
  getAllActivities,
  resolveActivitySlug,
} from "./index";
import { EXCLUDED_GENERATED_SLUGS, REPLACED_GENERATED_SLUGS } from "./excluded";
import { getCityBySlug } from "@/data/cities";

// Garde-fou orthographique sur les activites editoriales (les activites
// generees reprennent les libelles Wikidata tels quels).
const UNACCENTED =
  /(?<!\p{L})(fete|annee|ete|theatre|scenes?|activites|reservez|reservation|soirees?|hotels?|pekin|imperiale?|opera|cinema|musee|apres|tres|journee|cafes?|metro|deja|siecles?|premiere|riviere|lumiere|interieur|entree|decouverte|experience|itineraire|telepherique|velo|the|artiere)(?!\p{L})/iu;

function frenchTexts(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => frenchTexts(v, out));
  else if (value && typeof value === "object") {
    for (const [key, v] of Object.entries(value)) {
      if (key === "fr" && typeof v === "string") out.push(v);
      else frenchTexts(v, out);
    }
  }
  return out;
}

describe("activites editoriales", () => {
  it("n'ont pas de texte francais sans accents", () => {
    const offenders = curatedActivities.flatMap((a) =>
      frenchTexts(a)
        .filter((t) => UNACCENTED.test(t))
        .map((t) => `${a.slug}: ${t.slice(0, 60)}`),
    );
    expect(offenders).toEqual([]);
  });

  it("n'affichent pas de titre francais en chinois ni de transcription", () => {
    const cjk = /[\u3400-\u9fff]/;
    const offenders = getAllActivities()
      .filter(
        (a) =>
          cjk.test(a.title.fr) ||
          /chinois simplifi|chinese:|pinyin/i.test(
            `${a.summary.fr} ${a.summary.en}`,
          ),
      )
      .map((a) => a.slug);
    expect(offenders).toEqual([]);
  });

  it("ecartent les entrees qui ne sont pas des activites", () => {
    const slugs = new Set(getAllActivities().map((a) => a.slug));
    for (const slug of EXCLUDED_GENERATED_SLUGS)
      expect(slugs.has(slug), slug).toBe(false);
  });
});

describe("qualite du catalogue", () => {
  const all = getAllActivities();

  it("a des titres et resumes dans les trois langues", () => {
    for (const a of all) {
      for (const lang of ["fr", "en", "zh"] as const) {
        expect(a.title[lang]?.trim(), `${a.slug} titre ${lang}`).toBeTruthy();
        expect(
          a.summary[lang]?.trim(),
          `${a.slug} resume ${lang}`,
        ).toBeTruthy();
      }
    }
  });

  it("ecrit les titres chinois en caracteres chinois", () => {
    // Exception : enseigne de bar ou de restaurant tirée de Wikivoyage, dont
    // le nom latin est celui affiché sur place.
    const signs = new Set(["food", "cafe", "nightlife", "tea-house"]);
    const latin = all.filter(
      (a) =>
        !/[\u4e00-\u9fff]/.test(a.title.zh) &&
        !(a.slug.startsWith("wv-") && signs.has(a.category)),
    );
    expect(latin.map((a) => a.slug)).toEqual([]);
  });

  it("place chaque activite a moins de 150 km de sa ville", () => {
    const rad = (d: number) => (d * Math.PI) / 180;
    const far = all.filter((a) => {
      const city = getCityBySlug(a.citySlug);
      if (!city) return true;
      const { lat, lng } = a.coordinates;
      const c = city.coordinates;
      const h =
        Math.sin(rad(c.lat - lat) / 2) ** 2 +
        Math.cos(rad(lat)) *
          Math.cos(rad(c.lat)) *
          Math.sin(rad(c.lng - lng) / 2) ** 2;
      return 2 * 6371 * Math.asin(Math.sqrt(h)) > 150;
    });
    expect(far.map((a) => a.slug)).toEqual([]);
  });

  it("n'a pas deux activites du meme titre dans une ville", () => {
    const seen = new Set<string>();
    const dupes = all.filter((a) => {
      const key = `${a.citySlug}:${a.title.en.toLowerCase()}`;
      if (seen.has(key)) return true;
      seen.add(key);
      return false;
    });
    expect(dupes.map((a) => a.slug)).toEqual([]);
  });

  it("garde peu de resumes coupes en plein milieu", () => {
    const cut = all.filter(
      (a) => a.summary.fr.endsWith("…") || a.summary.en.endsWith("…"),
    );
    expect(cut.length).toBeLessThanOrEqual(25);
  });
});

describe("fiches remplacees", () => {
  it("redirigent vers une fiche existante et sont bien ecartees", () => {
    for (const [from, to] of Object.entries(REPLACED_GENERATED_SLUGS)) {
      expect(EXCLUDED_GENERATED_SLUGS.has(from), from).toBe(true);
      expect(resolveActivitySlug(to), to).toBeTruthy();
    }
  });
});

describe("lieux visitables depuis la ville", () => {
  it("n'inclut pas Kinmen, administrée par Taïwan, dans les activités de Xiamen", () => {
    const kinmen = getAllActivities().filter(
      ({ coordinates: { lat, lng } }) =>
        lat >= 24.35 && lat <= 24.53 && lng >= 118.2 && lng <= 118.5,
    );
    expect(kinmen.map((a) => a.slug)).toEqual([]);
  });
});

describe("fiches Wikivoyage fusionnées", () => {
  it("désignent chacune un lieu existant", () => {
    const stems = new Set(
      getAllActivities().map((a) => a.slug.replace(/-\d+$/, "")),
    );
    const broken = Object.entries(VOYAGE_ALIASES)
      .filter(([, stem]) => !stems.has(stem))
      .map(([key]) => key);
    expect(broken).toEqual([]);
  });

  it("redirigent leur ancienne adresse vers le lieu gardé", () => {
    for (const from of Object.keys(voyageAliasRedirects())) {
      const to = resolveActivitySlug(from);
      expect(to, from).toBeTruthy();
      expect(to!.startsWith("wv-"), from).toBe(false);
    }
  });
});
