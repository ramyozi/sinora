import type { LocalizedText } from "@/data/cities/types";

// Règles d'entrée en Chine continentale utilisées par le vérificateur de visa.
// Sources : avis du département consulaire du ministère des Affaires
// étrangères du 1er décembre 2026 (exemption de 30 jours prolongée jusqu'au
// 31 décembre 2028 pour 49 pays), Administration nationale de l'immigration
// (transit 240 h : 57 pays depuis le 20 août 2026, aucun pays d'Afrique ;
// Hainan : 61 pays). Hong Kong et Macao ont leurs propres règles.

export const VISA_RULES_SOURCES = {
  visaFree30: {
    label: "Ministère chinois des Affaires étrangères, 1er décembre 2026",
    url: "https://cs.mfa.gov.cn/",
  },
  transit240: {
    label: "Administration nationale de l'immigration (NIA)",
    url: "https://en.nia.gov.cn/n147418/n147463/c183412/content.html",
  },
} as const;

/** Dernier jour de validité de l'exemption unilatérale de 30 jours. */
export const VISA_FREE_30_UNTIL = "2028-12-31";
export const VISA_FREE_30_MAX_DAYS = 30;
export const VISA_FREE_30_COUNTRY_COUNT = 49;
export const TRANSIT_240_MAX_DAYS = 10;
export const TRANSIT_240_COUNTRY_COUNT = 57;
export const HAINAN_COUNTRY_COUNT = 61;

export type CountryGroup = "visaFree30" | "transit240" | "visaRequired";

export interface Country {
  code: string;
  name: LocalizedText;
  group: CountryGroup;
}

const c = (
  code: string,
  fr: string,
  en: string,
  zh: string,
  group: CountryGroup,
): Country => ({ code, name: { fr, en, zh }, group });

// Les 49 pays de l'exemption unilatérale de 30 jours (liste officielle).
const VISA_FREE_30: Country[] = [
  c("FR", "France", "France", "法国", "visaFree30"),
  c("DE", "Allemagne", "Germany", "德国", "visaFree30"),
  c("ES", "Espagne", "Spain", "西班牙", "visaFree30"),
  c("IT", "Italie", "Italy", "意大利", "visaFree30"),
  c("NL", "Pays-Bas", "Netherlands", "荷兰", "visaFree30"),
  c("CH", "Suisse", "Switzerland", "瑞士", "visaFree30"),
  c("IE", "Irlande", "Ireland", "爱尔兰", "visaFree30"),
  c("HU", "Hongrie", "Hungary", "匈牙利", "visaFree30"),
  c("AT", "Autriche", "Austria", "奥地利", "visaFree30"),
  c("BE", "Belgique", "Belgium", "比利时", "visaFree30"),
  c("LU", "Luxembourg", "Luxembourg", "卢森堡", "visaFree30"),
  c("AU", "Australie", "Australia", "澳大利亚", "visaFree30"),
  c("NZ", "Nouvelle-Zélande", "New Zealand", "新西兰", "visaFree30"),
  c("PL", "Pologne", "Poland", "波兰", "visaFree30"),
  c("PT", "Portugal", "Portugal", "葡萄牙", "visaFree30"),
  c("GR", "Grèce", "Greece", "希腊", "visaFree30"),
  c("CY", "Chypre", "Cyprus", "塞浦路斯", "visaFree30"),
  c("SI", "Slovénie", "Slovenia", "斯洛文尼亚", "visaFree30"),
  c("SK", "Slovaquie", "Slovakia", "斯洛伐克", "visaFree30"),
  c("NO", "Norvège", "Norway", "挪威", "visaFree30"),
  c("FI", "Finlande", "Finland", "芬兰", "visaFree30"),
  c("DK", "Danemark", "Denmark", "丹麦", "visaFree30"),
  c("IS", "Islande", "Iceland", "冰岛", "visaFree30"),
  c("MC", "Monaco", "Monaco", "摩纳哥", "visaFree30"),
  c("LI", "Liechtenstein", "Liechtenstein", "列支敦士登", "visaFree30"),
  c("AD", "Andorre", "Andorra", "安道尔", "visaFree30"),
  c("KR", "Corée du Sud", "South Korea", "韩国", "visaFree30"),
  c("BG", "Bulgarie", "Bulgaria", "保加利亚", "visaFree30"),
  c("RO", "Roumanie", "Romania", "罗马尼亚", "visaFree30"),
  c("HR", "Croatie", "Croatia", "克罗地亚", "visaFree30"),
  c("ME", "Monténégro", "Montenegro", "黑山", "visaFree30"),
  c("MK", "Macédoine du Nord", "North Macedonia", "北马其顿", "visaFree30"),
  c("MT", "Malte", "Malta", "马耳他", "visaFree30"),
  c("EE", "Estonie", "Estonia", "爱沙尼亚", "visaFree30"),
  c("LV", "Lettonie", "Latvia", "拉脱维亚", "visaFree30"),
  c("JP", "Japon", "Japan", "日本", "visaFree30"),
  c("BR", "Brésil", "Brazil", "巴西", "visaFree30"),
  c("AR", "Argentine", "Argentina", "阿根廷", "visaFree30"),
  c("CL", "Chili", "Chile", "智利", "visaFree30"),
  c("PE", "Pérou", "Peru", "秘鲁", "visaFree30"),
  c("UY", "Uruguay", "Uruguay", "乌拉圭", "visaFree30"),
  c("SA", "Arabie saoudite", "Saudi Arabia", "沙特阿拉伯", "visaFree30"),
  c("OM", "Oman", "Oman", "阿曼", "visaFree30"),
  c("KW", "Koweït", "Kuwait", "科威特", "visaFree30"),
  c("BH", "Bahreïn", "Bahrain", "巴林", "visaFree30"),
  c("RU", "Russie", "Russia", "俄罗斯", "visaFree30"),
  c("SE", "Suède", "Sweden", "瑞典", "visaFree30"),
  c("CA", "Canada", "Canada", "加拿大", "visaFree30"),
  c("GB", "Royaume-Uni", "United Kingdom", "英国", "visaFree30"),
];

// Pays hors exemption de 30 jours mais éligibles au transit 240 h (liste
// limitée aux cas courants pour nos lecteurs ; les autres passent par
// « Autre nationalité »).
const TRANSIT_ONLY: Country[] = [
  c("US", "États-Unis", "United States", "美国", "transit240"),
  c("CZ", "Tchéquie", "Czechia", "捷克", "transit240"),
  c("LT", "Lituanie", "Lithuania", "立陶宛", "transit240"),
  c("MX", "Mexique", "Mexico", "墨西哥", "transit240"),
];

// Aucun pays d'Afrique n'est éligible au transit 240 h ni à l'exemption.
const VISA_REQUIRED: Country[] = [
  c("DZ", "Algérie", "Algeria", "阿尔及利亚", "visaRequired"),
  c("MA", "Maroc", "Morocco", "摩洛哥", "visaRequired"),
  c("TN", "Tunisie", "Tunisia", "突尼斯", "visaRequired"),
  c("SN", "Sénégal", "Senegal", "塞内加尔", "visaRequired"),
  c("CI", "Côte d'Ivoire", "Côte d'Ivoire", "科特迪瓦", "visaRequired"),
];

export const COUNTRIES: Country[] = [
  ...VISA_FREE_30,
  ...TRANSIT_ONLY,
  ...VISA_REQUIRED,
];

/** Code utilisé pour une nationalité absente de la liste. */
export const OTHER_COUNTRY = "OTHER";

export type TripPurpose =
  "tourism" | "business" | "family" | "transit" | "study" | "work";

export const TRIP_PURPOSES: TripPurpose[] = [
  "tourism",
  "business",
  "family",
  "transit",
  "study",
  "work",
];

export interface VisaCheckInput {
  country: string;
  days: number;
  purpose: TripPurpose;
  /** Sortie de Chine vers un pays ou une région tiers (et non un retour). */
  onwardThirdCountry: boolean;
}

export type VisaCheckResult =
  | { kind: "visaFree30"; until: string }
  | { kind: "transit240" }
  | {
      kind: "visaRequired";
      visaType: "L" | "M" | "Q" | "X" | "Z";
      reason: VisaRequiredReason;
    }
  | { kind: "unknown" };

export type VisaRequiredReason =
  "purpose" | "tooLong" | "noExemption" | "transitConditions";

const VISA_FOR_PURPOSE: Record<TripPurpose, "L" | "M" | "Q" | "X" | "Z"> = {
  tourism: "L",
  transit: "L",
  business: "M",
  family: "Q",
  study: "X",
  work: "Z",
};

export function findCountry(code: string): Country | undefined {
  return COUNTRIES.find((country) => country.code === code);
}

/**
 * Indique si un séjour en Chine continentale demande un visa. Le résultat
 * reste indicatif : la décision finale revient à la police aux frontières.
 */
export function checkVisa(input: VisaCheckInput): VisaCheckResult {
  const { purpose, days, onwardThirdCountry } = input;
  const visaType = VISA_FOR_PURPOSE[purpose];

  // Études et travail demandent toujours un visa, quelle que soit la durée.
  if (purpose === "study" || purpose === "work") {
    return { kind: "visaRequired", visaType, reason: "purpose" };
  }

  if (input.country === OTHER_COUNTRY) return { kind: "unknown" };
  const country = findCountry(input.country);
  if (!country) return { kind: "unknown" };

  if (country.group === "visaFree30") {
    if (days <= VISA_FREE_30_MAX_DAYS) {
      return { kind: "visaFree30", until: VISA_FREE_30_UNTIL };
    }
    return { kind: "visaRequired", visaType, reason: "tooLong" };
  }

  if (country.group === "transit240") {
    if (onwardThirdCountry && days <= TRANSIT_240_MAX_DAYS) {
      return { kind: "transit240" };
    }
    return { kind: "visaRequired", visaType, reason: "transitConditions" };
  }

  return { kind: "visaRequired", visaType, reason: "noExemption" };
}
