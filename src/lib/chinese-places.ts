import "server-only";
import { getCityBySlug } from "@/data/cities";
import { getAllEvents } from "@/data/events";
import { getAllActivities } from "@/data/activities";
import type { ChinesePlace } from "@/components/trip/chinese-card";

// Activités rédigées à la main : leur titre chinois décrit l'activité
// (« 天坛晨间生活 »), pas le lieu. Nom du lieu à montrer, ou `null` quand
// l'activité n'a pas d'adresse unique (pas de fiche).
export const CURATED_PLACE_ZH: Record<string, string | null> = {
  "mutianyu-great-wall-hike": "慕田峪长城",
  "forbidden-city-imperial-walk": "故宫博物院",
  "temple-of-heaven-morning-rituals": "天坛公园",
  "houhai-hutong-stroll": "后海",
  "798-art-district-afternoon": "798艺术区",
  "jingshan-sunset-viewpoint": "景山公园",
  "wangfujing-snack-crawl": "王府井步行街",
  "the-bund-night-stroll": "外滩",
  "shanghai-tower-sky-deck": "上海中心大厦",
  "yu-garden-classical-morning": "豫园",
  "tianzifang-art-lanes": "田子坊",
  "french-concession-cafe-walk": "武康大楼",
  "huangpu-river-cruise": "十六铺码头",
  "panda-base-morning": "成都大熊猫繁育研究基地",
  "peoples-park-tea-house": "人民公园鹤鸣茶社",
  "jinli-ancient-street": "锦里古街",
  "wenshu-monastery-incense": "文殊院",
  "sichuan-hotpot-night": null,
  "sichuan-opera-face-changing": "蜀风雅韵",
  "terracotta-army-visit": "秦始皇帝陵博物院",
  "xian-city-wall-bike-ride": "西安城墙永宁门",
  "muslim-quarter-food-crawl": "回民街",
  "big-wild-goose-pagoda": "大雁塔",
  "mount-hua-day-excursion": "华山风景名胜区",
  "shaanxi-history-museum": "陕西历史博物馆",
  "mutianyu-toboggan": "慕田峪长城滑道",
  "zhangjiajie-grand-canyon-glass-bridge": "张家界大峡谷玻璃桥",
  "tianmen-mountain-glass-skywalk": "天门山国家森林公园",
  "yaoshan-alpine-slide": "尧山景区",
  "yangshuo-rock-climbing": "月亮山",
  "harbin-super-ice-slide": "哈尔滨冰雪大世界",
  "shanghai-murder-mystery-games": null,
  "pekin-murder-mystery-games": null,
  "chengdu-murder-mystery-games": null,
};

// Noms en caractères chinois des lieux qu'un programme peut référencer
// (événements et activités), pour les fiches à montrer sur place.
export function getChinesePlaces(): ChinesePlace[] {
  const places: ChinesePlace[] = [];
  for (const e of getAllEvents()) {
    const city = getCityBySlug(e.citySlug);
    const coords = e.coordinates ?? city?.coordinates;
    if (!coords) continue;
    places.push({
      key: `event:${e.slug}`,
      name: e.title.zh,
      detail: e.venue?.zh ?? null,
      city: city?.name.zh ?? null,
      lat: coords.lat,
      lng: coords.lng,
    });
  }
  for (const a of getAllActivities()) {
    const city = getCityBySlug(a.citySlug);
    const curated = CURATED_PLACE_ZH[a.slug];
    if (curated === null) continue;
    // Enseigne au nom latin (bar, restaurant) : rien à montrer en chinois.
    if (!curated && !/[\u4e00-\u9fff]/.test(a.title.zh)) continue;
    places.push({
      key: `activity:${a.slug}`,
      name: curated ?? a.title.zh,
      detail: a.district?.zh ?? null,
      city: city?.name.zh ?? null,
      lat: a.coordinates.lat,
      lng: a.coordinates.lng,
    });
  }
  return places;
}
