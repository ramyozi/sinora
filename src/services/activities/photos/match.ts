// Rapprochement entre un lieu et les fichiers Wikimedia Commons trouvés
// autour de sa position. Un fichier n'est retenu que si son nom reprend le
// nom du lieu : une photo voisine d'un autre bâtiment ne doit jamais passer.

import type { ActivityCategory } from "@/data/activities/types";

/** Mots trop courants pour identifier un lieu à eux seuls. */
const STOP = new Set(
  (
    "the of and a an de la le du des in at on to " +
    "temple park museum restaurant cafe coffee bar pub tea house teahouse " +
    "street road lu jie lane alley china chinese hall garden gardens market " +
    "shop store noodles noodle food court city old new west east north south " +
    "center centre square building tower bridge gate hotel mall district " +
    "photo view dsc img jpg jpeg png"
  ).split(" "),
);

/** Suffixes chinois génériques retirés pour obtenir le cœur du nom. */
const ZH_SUFFIXES = [
  "博物馆",
  "纪念馆",
  "美术馆",
  "风景区",
  "景区",
  "公园",
  "餐厅",
  "饭店",
  "酒家",
  "酒吧",
  "茶馆",
  "咖啡",
  "市场",
  "寺",
  "庙",
  "店",
  "馆",
];

export function normalizeLatin(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Nom de fichier sans le préfixe ni l'extension. */
export function fileStem(title: string): string {
  return title.replace(/^File:/i, "").replace(/\.[a-z0-9]{2,5}$/i, "");
}

function zhCore(zh: string): string {
  let core = zh.replace(/[（(].*?[）)]/g, "").trim();
  for (const s of ZH_SUFFIXES) {
    if (core.endsWith(s) && core.length - s.length >= 2) {
      core = core.slice(0, -s.length);
      break;
    }
  }
  return core;
}

/**
 * Force du rapprochement entre un nom de fichier et le nom du lieu :
 * 3 nom chinois complet, 2 cœur du nom chinois ou nom latin complet,
 * 1 tous les mots distinctifs du nom latin, 0 aucun.
 */
export function matchStrength(
  fileTitle: string,
  name: { en: string; zh?: string },
  cityWords: string[] = [],
): number {
  const stem = fileStem(fileTitle);
  const zh = (name.zh ?? "").replace(/[\u200b-\u200f\ufeff]/g, "").trim();
  if (zh.length >= 2 && stem.includes(zh)) return 3;
  const core = zh ? zhCore(zh) : "";
  if (core.length >= 2 && core !== zh && stem.includes(core)) return 2;

  const file = ` ${normalizeLatin(stem)} `;
  const en = normalizeLatin(name.en);
  const skip = new Set([...STOP, ...cityWords.map(normalizeLatin)]);
  const words = en.split(" ").filter((w) => w.length >= 4 && !skip.has(w));
  // Nom latin complet : seulement s'il contient au moins un mot distinctif.
  if (
    words.length >= 1 &&
    en.split(" ").length >= 2 &&
    file.includes(` ${en} `)
  )
    return 2;
  if (words.length >= 2 && words.every((w) => file.includes(` ${w} `)))
    return 1;
  return 0;
}

/** Rayon de recherche autour du lieu, en mètres. */
export function searchRadius(category: ActivityCategory): number {
  switch (category) {
    case "park":
    case "nature":
    case "hiking":
    case "viewpoint":
    case "excursion":
    case "cruise":
      return 600;
    case "monument":
    case "museum":
    case "spiritual":
    case "historic-quarter":
    case "zen":
    case "iconic":
      return 250;
    default:
      return 100;
  }
}

/** Formats d'image affichables en vignette. */
export function isPhotoFile(title: string): boolean {
  return /\.(jpe?g|png|webp)$/i.test(title);
}
