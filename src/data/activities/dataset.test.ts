import { describe, expect, it } from "vitest";
import { curatedActivities } from "./index";

// Garde-fou orthographique sur les activites editoriales (les activites
// generees reprennent les libelles Wikidata tels quels).
const UNACCENTED =
  /(?<!\p{L})(fete|annee|ete|theatre|scenes?|activites|reservez|reservation|soirees?|hotels?|pekin|imperiale?|opera|cinema|musee|apres|tres|journee|cafes?|metro|deja|siecles?|premiere|riviere|lumiere|interieur|entree|decouverte|experience|itineraire|telepherique|velo)(?!\p{L})/iu;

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
});
