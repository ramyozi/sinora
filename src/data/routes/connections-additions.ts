import type { Connection, LocalizedNote, TransportMode } from "./types";

/**
 * Liaisons des villes ajoutées au catalogue après le premier graphe
 * (Canton, Shenzhen, Xiamen, Nankin, Wuhan, Hohhot, Urumqi...). Durées et
 * fourchettes de prix indicatives, ordre de grandeur 2025-2026, d'après les
 * horaires des trains à grande vitesse (12306) et des vols directs courants.
 */
type Extra = Partial<
  Omit<
    Connection,
    "from" | "to" | "mode" | "durationHours" | "distanceKm" | "priceCNY"
  >
>;

function link(
  from: string,
  to: string,
  mode: TransportMode,
  durationHours: number,
  distanceKm: number,
  priceCNY: [number, number],
  extra: Extra = {},
): Connection {
  return { from, to, mode, durationHours, distanceKm, priceCNY, ...extra };
}

const note = (fr: string, en: string, zh: string): LocalizedNote => ({
  fr,
  en,
  zh,
});

const chunyun: Extra = {
  crowdedPeriods: ["chunyun", "spring-festival", "may-day", "golden-week"],
};

export const connectionAdditions: Connection[] = [
  // Delta de la rivière des Perles
  link("guangzhou", "shenzhen", "hsr", 0.5, 140, [75, 150], chunyun),
  link("guangzhou", "hong-kong", "hsr", 1, 140, [215, 350]),
  link("guangzhou", "foshan", "hsr", 0.3, 25, [10, 25]),
  link("guangzhou", "zhuhai", "hsr", 1, 120, [70, 100]),
  link("guangzhou", "wuzhou", "hsr", 1.5, 230, [80, 130]),
  link("guangzhou", "nanning", "hsr", 3.5, 570, [180, 320]),
  link("guangzhou", "guilin", "hsr", 2.5, 500, [140, 250]),
  link("guangzhou", "changsha", "hsr", 2.5, 700, [310, 520], chunyun),
  link("guangzhou", "xiamen", "hsr", 3.5, 600, [260, 420]),
  link("guangzhou", "pekin", "hsr", 8, 2300, [860, 1700], chunyun),
  link("guangzhou", "shanghai", "hsr", 7, 1800, [790, 1600], chunyun),
  link("guangzhou", "chengdu", "flight", 2.5, 1400, [700, 1500]),
  link("guangzhou", "kunming", "hsr", 7, 1300, [500, 900]),
  link("shenzhen", "hong-kong", "hsr", 0.3, 30, [70, 120]),
  link("shenzhen", "xiamen", "hsr", 3.5, 520, [200, 330]),
  link("shenzhen", "shanghai", "flight", 2.5, 1400, [700, 1600]),
  link("shenzhen", "pekin", "flight", 3.5, 2100, [900, 2000]),
  link("foshan", "guilin", "hsr", 2.5, 470, [140, 240]),
  link("zhuhai", "macao", "bus", 0.5, 10, [5, 20], {
    fatigue: 1,
    note: note(
      "Frontière à pied au poste de Gongbei, puis bus ou taxi : prévoir le passeport et un permis pour Macao.",
      "Walk across the Gongbei border post, then bus or taxi: bring your passport and Macao entry papers.",
      "步行经拱北口岸过关后乘公交或出租车，请携带护照和往来澳门的证件。",
    ),
  }),
  link("zhuhai", "hong-kong", "bus", 1, 55, [65, 100], {
    note: note(
      "Navettes par le pont Hong Kong-Zhuhai-Macao, contrôles aux deux bouts.",
      "Shuttle buses over the Hong Kong-Zhuhai-Macao Bridge, checks at both ends.",
      "经港珠澳大桥的穿梭巴士，两端均需通关。",
    ),
  }),
  link("macao", "hong-kong", "bus", 1, 55, [65, 100], {
    note: note(
      "Navettes par le pont Hong Kong-Zhuhai-Macao, toutes les quelques minutes.",
      "Shuttle buses over the Hong Kong-Zhuhai-Macao Bridge, every few minutes.",
      "港珠澳大桥穿梭巴士，班次密集。",
    ),
  }),
  link("guangzhou", "yangshuo", "hsr", 2.3, 420, [130, 200], {
    note: note(
      "Gare de Yangshuo, à une demi-heure en navette du centre du bourg.",
      "Yangshuo station, half an hour by shuttle from the town centre.",
      "阳朔站距县城约半小时车程，有接驳车。",
    ),
  }),
  link("wuzhou", "nanning", "hsr", 2, 340, [100, 160]),

  // Fujian
  link("xiamen", "zhangzhou", "hsr", 0.3, 50, [20, 35]),
  link("xiamen", "fuzhou", "hsr", 1.5, 250, [90, 150]),
  link("xiamen", "shanghai", "flight", 2, 900, [500, 1200]),
  link("zhangzhou", "shenzhen", "hsr", 3, 470, [180, 300]),
  link("fuzhou", "shanghai", "hsr", 4.5, 850, [330, 520]),
  link("fuzhou", "hangzhou", "hsr", 3.5, 700, [300, 450]),
  link("fuzhou", "nanchang", "hsr", 3, 600, [200, 330]),
  link("fuzhou", "pekin", "flight", 3, 1600, [800, 1600]),

  // Yangzi et Anhui
  link("nanjing", "shanghai", "hsr", 1.2, 300, [135, 230], {
    crowdedPeriods: ["chunyun", "may-day", "golden-week"],
  }),
  link("nanjing", "pekin", "hsr", 3.5, 1000, [440, 750]),
  link("nanjing", "hangzhou", "hsr", 1.2, 250, [110, 180]),
  link("nanjing", "suzhou", "hsr", 0.8, 220, [100, 160]),
  link("nanjing", "hefei", "hsr", 1, 160, [60, 100]),
  link("nanjing", "huangshan", "hsr", 2.5, 380, [150, 250]),
  link("nanjing", "wuhan", "hsr", 3, 520, [200, 330]),
  link("hefei", "shanghai", "hsr", 2.5, 450, [180, 280]),
  link("hefei", "huangshan", "hsr", 1.5, 270, [100, 160], { scenic: 4 }),
  link("hefei", "fuzhou", "hsr", 4, 800, [300, 450], { scenic: 4 }),
  link("hefei", "wuhan", "hsr", 2, 350, [130, 220]),
  link("hefei", "zhengzhou", "hsr", 2.5, 600, [230, 380]),

  // Centre
  link("wuhan", "pekin", "hsr", 4.5, 1200, [500, 900]),
  link("wuhan", "shanghai", "hsr", 4, 800, [300, 560]),
  link("wuhan", "guangzhou", "hsr", 4, 1000, [460, 780], chunyun),
  link("wuhan", "changsha", "hsr", 1.3, 360, [160, 260]),
  link("wuhan", "xian", "hsr", 4, 800, [300, 500]),
  link("wuhan", "xiangyang", "hsr", 1.5, 300, [130, 220]),
  link("wuhan", "nanchang", "hsr", 2, 350, [120, 200]),
  link("wuhan", "zhengzhou", "hsr", 2, 520, [240, 400]),
  link("changsha", "zhangjiajie", "hsr", 1.8, 300, [150, 230]),
  link("changsha", "fenghuang", "hsr", 3, 400, [180, 300], { scenic: 3 }),
  link("changsha", "guilin", "hsr", 3, 560, [230, 380]),
  link("changsha", "nanchang", "hsr", 1.5, 340, [140, 230]),
  link("changsha", "shanghai", "hsr", 4.5, 1000, [460, 780]),
  link("nanchang", "shanghai", "hsr", 3.5, 800, [300, 500]),
  link("xiangyang", "zhengzhou", "hsr", 2, 390, [160, 260]),
  link("zhengzhou", "pekin", "hsr", 2.5, 690, [300, 520]),
  link("zhengzhou", "xian", "hsr", 2, 480, [230, 380]),
  link("zhengzhou", "luoyang", "hsr", 0.6, 120, [55, 90]),
  link("zhengzhou", "shanghai", "hsr", 4, 1000, [420, 700]),
  link("zhengzhou", "taiyuan", "hsr", 2, 430, [180, 300]),
  link("zhengzhou", "jinan", "hsr", 2, 430, [180, 300]),

  // Nord et Shandong
  link("tianjin", "pekin", "hsr", 0.5, 120, [55, 100]),
  link("tianjin", "jinan", "hsr", 1.5, 330, [150, 260]),
  link("tianjin", "dalian", "flight", 1, 400, [400, 900]),
  link("jinan", "pekin", "hsr", 1.5, 400, [180, 300]),
  link("jinan", "shanghai", "hsr", 3.5, 900, [400, 700]),
  link("jinan", "qingdao", "hsr", 1.5, 370, [120, 200]),
  link("qingdao", "pekin", "hsr", 3.5, 800, [300, 600]),
  link("qingdao", "shanghai", "hsr", 5, 900, [350, 600]),
  link("qingdao", "dalian", "flight", 1, 300, [400, 900]),
  link("chengde", "pekin", "hsr", 1, 200, [90, 150], {
    note: note(
      "Gare de Chengde-Sud, à une demi-heure de la résidence de montagne.",
      "Chengde South station, half an hour from the Mountain Resort.",
      "承德南站距避暑山庄约半小时车程。",
    ),
  }),
  link("chengde", "tianjin", "bus", 4, 300, [100, 150]),
  link("dalian", "pekin", "hsr", 5, 850, [380, 700]),
  link("dalian", "harbin", "hsr", 3.5, 900, [400, 600]),
  link("dalian", "shanghai", "flight", 2, 1000, [600, 1400]),
  link("taiyuan", "pekin", "hsr", 2.5, 500, [180, 300]),
  link("taiyuan", "pingyao", "hsr", 0.5, 100, [30, 50]),
  link("taiyuan", "datong", "hsr", 1.5, 300, [130, 200]),
  link("taiyuan", "xian", "hsr", 3, 600, [200, 330]),
  link("hohhot", "pekin", "hsr", 2.5, 450, [210, 350]),
  link("hohhot", "datong", "hsr", 1, 250, [100, 160]),
  link("hohhot", "taiyuan", "train", 5, 500, [150, 250]),
  link("hohhot", "yinchuan", "hsr", 4.5, 600, [260, 400]),
  link("hohhot", "shanghai", "flight", 2.5, 1400, [800, 1600]),

  // Nord-Ouest
  link("yinchuan", "lanzhou", "hsr", 3, 450, [200, 300]),
  link("yinchuan", "xian", "hsr", 3, 620, [260, 400]),
  link("yinchuan", "pekin", "flight", 2, 1000, [700, 1500]),
  link("lanzhou", "xian", "hsr", 3, 500, [200, 300]),
  link("lanzhou", "dunhuang", "flight", 2, 1100, [600, 1200], {
    note: note(
      "Aussi en train de nuit (environ 9 h) pour économiser une nuit d'hôtel.",
      "Also by overnight train (about 9 h), which saves a hotel night.",
      "也可乘夜车（约9小时），省一晚住宿。",
    ),
  }),
  link("lanzhou", "chengdu", "flight", 1.5, 700, [500, 1100]),
  link("lanzhou", "pekin", "flight", 2.5, 1200, [800, 1600]),
  link("lanzhou", "jiuzhaigou", "bus", 8, 450, [150, 250], {
    fatigue: 4,
    scenic: 4,
    note: note(
      "Pas encore de train au nord de Jiuzhaigou : routes de montagne, départs le matin.",
      "No train north of Jiuzhaigou yet: mountain roads, morning departures.",
      "九寨沟以北尚未通火车，山路行车，早上发车。",
    ),
  }),
  link("urumqi", "kachgar", "flight", 2, 1100, [700, 1400]),
  link("urumqi", "dunhuang", "flight", 2, 1100, [600, 1200]),
  link("urumqi", "lanzhou", "flight", 2.5, 1600, [800, 1600]),
  link("urumqi", "pekin", "flight", 4, 2500, [1200, 2600]),
  link("urumqi", "xian", "flight", 3.5, 2100, [1000, 2000]),
  link("urumqi", "shanghai", "flight", 5, 3300, [1300, 2800]),
  link("urumqi", "chengdu", "flight", 3.5, 2000, [1000, 2000]),

  // Sud-Ouest
  link("chengdu", "jiuzhaigou", "hsr", 2, 330, [140, 220], {
    scenic: 4,
    note: note(
      "Train jusqu'à la gare de Huanglong-Jiuzhai, puis une heure de bus jusqu'à la vallée.",
      "Train to Huanglong-Jiuzhai station, then an hour by bus to the valley.",
      "乘火车至黄龙九寨站，再换乘约一小时巴士进沟。",
    ),
  }),
  link("lijiang", "shangri-la", "hsr", 1.5, 140, [60, 100], { scenic: 5 }),
  link("kunming", "shangri-la", "flight", 1, 500, [600, 1200]),
  link("nanning", "guilin", "hsr", 2, 400, [120, 200]),
  link("nanning", "kunming", "hsr", 4.5, 830, [250, 420]),
];
