// Entrees Wikidata remontees par le pipeline qui ne sont pas des activites :
// personnes, especes vegetales, evenement historique, salle de concert,
// concept, marche de gros et attractions internes a un parc a theme (le parc
// lui-meme reste), et lieux sans nom ni en francais ni en anglais. Ecartees a la generation et a la lecture du dataset.
export const EXCLUDED_GENERATED_SLUGS = new Set<string>([
  // Personnes : OSM relie parfois un lieu a la fiche de la personne, dont
  // la photo est alors un portrait.
  "gen-chen-cheng-3565425",
  "gen-chiang-kai-shek-9109945",
  "gen-li-wenliang-4792369",
  "gen-xin-qiji-2646152",
  "gen-jing-hengyi-2510399",
  "gen-tsai-chih-chung-2057585",
  // Batiments et portes internes a la Cite interdite et au parc culturel de
  // Chengdu : la visite editoriale « forbidden-city-imperial-walk » et le
  // parc lui-meme les couvrent. Tombe de Xu Guangqi : meme lieu que le parc.
  "gen-the-palace-museum-4441391",
  "gen-meridian-gate-8156366",
  "gen-gate-of-supreme-harmony-8308745",
  "gen-hall-of-supreme-harmony-8449347",
  "gen-hall-of-union-8981229",
  "gen-palace-of-heavenly-purity-8981317",
  "gen-hall-of-preserving-harmony-8473398",
  "gen-gate-of-divine-might-8741722",
  "gen-gate-of-heavenly-purity-8807674",
  "gen-palace-of-earthly-tranquility-9012193",
  "gen-imperial-garden-of-the-forbidden-city-0802178",
  "gen-hall-of-ancestral-worship-forbidden-city-3525082",
  "gen-tomb-of-xu-guangqi-1009183",
  "gen-chengdu-twelve-bridge-martyrs-tombs-1920948",
  "gen-matteo-ricci-2812275",
  "gen-johann-adam-schall-von-bell-2877187",
  "gen-ferdinand-verbiest-2877327",
  "gen-ginkgo-biloba-7247603",
  "gen-styphnolobium-japonicum-7247605",
  "gen-well-of-concubine-zhen-9374047",
  "gen-hongkou-park-incident-7726250",
  "gen-mercedes-benz-arena-7230485",
  "gen-chinese-pyramids-0732097",
  "gen--3229598",
  "gen-seven-dwarfs-mine-train-2586398",
  "gen-stitch-encounter-2667177",
  "gen-rc-racer-9528012",
  "gen-slinky-dog-zigzag-spin-9528013",
  "gen-enchanted-storybook-castle-4348161",
  "gen-tron-lightcycle-power-run-5378407",
  "gen-pirates-of-the-caribbean-battle-for-the-sunken-t-5387203",
  "gen-voyage-to-the-crystal-grotto-2597432",
  "gen-roaring-rapids-2613409",
  "gen-buzz-lightyear-s-space-ranger-spin-2667712",
  "gen-ignite-the-dream-a-nighttime-spectacular-of-magi-2775391",
  "gen-for-the-first-time-in-forever-a-frozen-sing-alon-5016993",
  "gen-the-many-adventures-of-winnie-the-pooh-4342315",
  "gen-star-wars-launch-bay-3567862",
  "gen--5301249",
  "gen--7188839",
  "gen-1927-5101766",
  "gen--6291538",
  "gen--2187766",
  "gen--9214366",
  "gen--9214367",
  "gen--2424102",
  "gen--7543189",
  "gen--5283771",
]);

// Fiches écartées dont une autre fiche couvre le même lieu : un lien
// enregistré dans un carnet ou un favori y redirige au lieu d'aboutir à une
// page introuvable.
const FORBIDDEN_CITY = "forbidden-city-imperial-walk";
export const REPLACED_GENERATED_SLUGS: Record<string, string> = {
  "gen-the-palace-museum-4441391": FORBIDDEN_CITY,
  "gen-meridian-gate-8156366": FORBIDDEN_CITY,
  "gen-gate-of-supreme-harmony-8308745": FORBIDDEN_CITY,
  "gen-hall-of-supreme-harmony-8449347": FORBIDDEN_CITY,
  "gen-hall-of-union-8981229": FORBIDDEN_CITY,
  "gen-palace-of-heavenly-purity-8981317": FORBIDDEN_CITY,
  "gen-hall-of-preserving-harmony-8473398": FORBIDDEN_CITY,
  "gen-gate-of-divine-might-8741722": FORBIDDEN_CITY,
  "gen-gate-of-heavenly-purity-8807674": FORBIDDEN_CITY,
  "gen-palace-of-earthly-tranquility-9012193": FORBIDDEN_CITY,
  "gen-imperial-garden-of-the-forbidden-city-0802178": FORBIDDEN_CITY,
  "gen-hall-of-ancestral-worship-forbidden-city-3525082": FORBIDDEN_CITY,
  "gen-chengdu-twelve-bridge-martyrs-tombs-1920948":
    "gen-chengdu-culture-park-8440093",
};

// Racine d'un slug genere, sans l'identifiant final : le meme lieu peut
// revenir avec un autre identifiant (OSM ou Wikidata) d'une generation a
// l'autre.
function slugStem(slug: string): string {
  return slug.replace(/-\d+$/, "");
}

const EXCLUDED_STEMS = new Set(
  [...EXCLUDED_GENERATED_SLUGS].map(slugStem).filter((stem) => stem !== "gen-"),
);

/** Lieu genere ecarte, quel que soit son identifiant. */
export function isExcludedGenerated(slug: string): boolean {
  return (
    EXCLUDED_GENERATED_SLUGS.has(slug) || EXCLUDED_STEMS.has(slugStem(slug))
  );
}
