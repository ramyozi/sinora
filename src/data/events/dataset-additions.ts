import type { SinoraEvent } from "./types";

// Helper compact : tous les events ajoutes en M4.1 PR2 partagent les memes defaults
// (source community, lastUpdated du commit, non verifies sauf override).
function ev(
  input: Omit<SinoraEvent, "source" | "lastUpdated" | "isVerified"> &
    Partial<Pick<SinoraEvent, "source" | "lastUpdated" | "isVerified">>,
): SinoraEvent {
  return {
    source: input.source ?? "community",
    lastUpdated: input.lastUpdated ?? "2026-05-20",
    isVerified: input.isVerified ?? false,
    ...input,
  };
}

// Expansion massive du calendrier evenementiel M4.1 PR2.
// Couvre festivals regionaux, marches saisonniers, evenements universitaires,
// culture pop, otaku et gaming. Format compact intentionnel.
export const eventsAdditions: SinoraEvent[] = [
  // ===== PEKIN =====
  ev({
    slug: "beijing-yuetan-temple-fair",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Altar_for_animal_sacrifice_at_the_Temple_of_Earth_in_Beijing.jpg",
    title: {
      fr: "Foire du Temple Yuetan",
      en: "Yuetan Temple Fair",
      zh: "月坛庙会",
    },
    summary: {
      fr: "Foire du Nouvel An dans le parc Yuetan : calligraphie, snacks, opéra de Pékin.",
      en: "Lunar New Year fair at Yuetan park: calligraphy, snacks, Peking opera.",
      zh: "月坛公园新春庙会:书法、小吃与京剧。",
    },
    category: "festival",
    citySlug: "pekin",
    wikiTitle: "Temple fair",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-02-17", end: "2026-02-22" },
      { start: "2027-02-06", end: "2027-02-11", estimated: true },
    ],
    niche: ["spiritual"],
    popularityScore: 55,
  }),
  ev({
    slug: "beijing-international-music-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/2026%E5%B9%B4%E5%8C%97%E4%BA%AC%E8%B6%85%E7%BA%A7%E8%8D%89%E8%8E%93%E9%9F%B3%E4%B9%90%E8%8A%82%E7%8E%B0%E5%9C%BA.jpg",
    title: {
      fr: "Festival international de musique de Pékin",
      en: "Beijing International Music Festival",
      zh: "北京国际音乐节",
    },
    summary: {
      fr: "Classique, jazz et musique contemporaine au National Centre for the Performing Arts.",
      en: "Classical, jazz and contemporary at the National Centre for the Performing Arts.",
      zh: "在国家大剧院举办的古典、爵士与当代音乐节。",
    },
    category: "music",
    citySlug: "pekin",
    venue: { fr: "NCPA", en: "NCPA", zh: "国家大剧院" },
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Beijing Music Festival",
    occurrences: [
      { start: "2026-10-10", end: "2026-10-30" },
      { start: "2027-10-09", end: "2027-10-29", estimated: true },
    ],
    niche: ["nightlife"],
    isVerified: true,
    popularityScore: 70,
  }),
  ev({
    slug: "beijing-marathon",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Beijing_national_stadium.jpg",
    title: {
      fr: "Marathon de Pékin",
      en: "Beijing Marathon",
      zh: "北京马拉松",
    },
    summary: {
      fr: "Course de 42 km de Tiananmen au stade Olympique : 30 000 coureurs internationaux.",
      en: "42 km race from Tiananmen to the Olympic Park: 30,000 runners worldwide.",
      zh: "天安门至奥林匹克公园 42 公里,3 万名国内外跑者。",
    },
    category: "sport",
    citySlug: "pekin",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    wikiTitle: "Beijing Marathon",
    occurrences: [
      { start: "2026-10-18", end: "2026-10-18" },
      { start: "2027-10-17", end: "2027-10-17", estimated: true },
    ],
    niche: ["nature"],
    isVerified: true,
    popularityScore: 78,
  }),
  ev({
    slug: "beijing-comicon",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Entrance_E1_of_China_National_Convention_Center_(20200118105157).jpg",
    wikiTitle: "China National Convention Center",
    title: {
      fr: "Beijing Anime Carnival",
      en: "Beijing Anime Carnival",
      zh: "北京动漫嘉年华",
    },
    summary: {
      fr: "Cosplay, manga, jeux vidéo et éditeurs au Beijing Exhibition Center.",
      en: "Cosplay, manga, video games and publishers at the Beijing Exhibition Center.",
      zh: "Cos、漫画、游戏与出版社齐聚北京展览馆。",
    },
    category: "tech",
    citySlug: "pekin",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-08-15", end: "2026-08-17" },
      { start: "2027-08-14", end: "2027-08-16", estimated: true },
    ],
    niche: ["otaku"],
    popularityScore: 65,
  }),

  // ===== SHANGHAI =====
  ev({
    slug: "shanghai-comicup",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Shanghai_Comicup_21_Cosplay.jpg",
    wikiTitle: "Shanghai New International Expo Centre",
    title: {
      fr: "Comicup Shanghai",
      en: "Comicup Shanghai",
      zh: "上海 Comicup",
    },
    summary: {
      fr: "Plus grande convention anime/manga d'Asie : doujinshi, cosplay, IP japonaises et chinoises.",
      en: "Asia's biggest anime/manga convention: doujinshi, cosplay, Japanese and Chinese IPs.",
      zh: "亚洲最大动漫同人盛会,涵盖同人志、cos 与中日 IP。",
    },
    category: "tech",
    citySlug: "shanghai",
    venue: {
      fr: "Shanghai New International Expo Center",
      en: "SNIEC",
      zh: "上海新国际博览中心",
    },
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-05-01", end: "2026-05-03" },
      { start: "2027-05-01", end: "2027-05-03", estimated: true },
    ],
    niche: ["otaku"],
    isVerified: true,
    popularityScore: 90,
  }),
  ev({
    slug: "shanghai-chinajoy",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/ChinaJoy_2025_-_General_13.jpg",
    title: {
      fr: "ChinaJoy (Shanghai)",
      en: "ChinaJoy",
      zh: "ChinaJoy 中国国际数码互动娱乐展览会",
    },
    summary: {
      fr: "Salon mondial du jeu vidéo et de l'esport, conférences, eSports cup, stars du streaming.",
      en: "World-class gaming and esports expo: conferences, eSports cup, streamer stars.",
      zh: "全球游戏与电竞博览会:论坛、eSports 杯赛、主播明星。",
    },
    category: "tech",
    citySlug: "shanghai",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 2,
    wikiTitle: "ChinaJoy",
    occurrences: [
      { start: "2026-07-30", end: "2026-08-02" },
      { start: "2027-07-29", end: "2027-08-01", estimated: true },
    ],
    niche: ["otaku", "nightlife"],
    isVerified: true,
    popularityScore: 92,
  }),
  ev({
    slug: "shanghai-jazz-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/20240120_Night_view_of_Shanghai_Concert_Hall_02.jpg",
    title: {
      fr: "Shanghai JZ Festival",
      en: "Shanghai JZ Festival",
      zh: "上海爵士音乐节",
    },
    summary: {
      fr: "Festival jazz au Expo Park, têtes d'affiche internationales et scènes locales.",
      en: "Jazz festival in Expo Park: international headliners and local stages.",
      zh: "世博园爵士节:国际明星与本地舞台并存。",
    },
    category: "music",
    citySlug: "shanghai",
    wikiTitle: "Peace Hotel",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-09-18", end: "2026-09-20" },
      { start: "2027-09-17", end: "2027-09-19", estimated: true },
    ],
    niche: ["nightlife"],
    popularityScore: 68,
  }),
  ev({
    slug: "shanghai-art021",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Baptiste_Tavernier_-_ART021.jpg",
    title: {
      fr: "ART021 Shanghai",
      en: "ART021 Shanghai",
      zh: "ART021 上海当代艺术博览会",
    },
    summary: {
      fr: "Foire d'art contemporain phare, galeries d'Asie et collectionneurs internationaux.",
      en: "Flagship contemporary art fair, Asian galleries and global collectors.",
      zh: "顶级当代艺博会,亚洲画廊与国际藏家齐聚。",
    },
    category: "art",
    citySlug: "shanghai",
    wikiTitle: "West Bund",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-11-12", end: "2026-11-15" },
      { start: "2027-11-11", end: "2027-11-14", estimated: true },
    ],
    niche: ["art"],
    isVerified: true,
    popularityScore: 75,
  }),
  ev({
    slug: "shanghai-marathon",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Shanghai_International_Marathon_2016.jpg",
    title: {
      fr: "Marathon de Shanghai",
      en: "Shanghai Marathon",
      zh: "上海马拉松",
    },
    summary: {
      fr: "Parcours longeant le Bund, ouvert aux internationaux, 38 000 coureurs.",
      en: "Bundside course open to international runners, 38,000 participants.",
      zh: "外滩沿线赛道,面向国际选手开放,38000 人参赛。",
    },
    category: "sport",
    citySlug: "shanghai",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    wikiTitle: "Shanghai Marathon",
    occurrences: [
      { start: "2026-12-06", end: "2026-12-06" },
      { start: "2027-12-05", end: "2027-12-05", estimated: true },
    ],
    niche: ["nature"],
    isVerified: true,
    popularityScore: 80,
  }),
  ev({
    slug: "shanghai-mid-autumn-yuyuan",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/China-Shanghai-YuGarden-the_Lantern_Festival-2012_1846.JPG",
    title: {
      fr: "Lanternes de Yu Garden",
      en: "Yu Garden Lantern Festival",
      zh: "豫园灯会",
    },
    summary: {
      fr: "Vieille ville illuminée, lanternes géantes au-dessus des canaux. Spectacle nocturne emblématique.",
      en: "Old town lit up, giant lanterns above the canals. Iconic night show.",
      zh: "老城区点亮,巨型灯笼悬于水巷之上,夜景标志。",
    },
    category: "lantern",
    citySlug: "shanghai",
    wikiTitle: "Yu Garden",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-09-25", end: "2026-09-30" },
      { start: "2027-09-14", end: "2027-09-19", estimated: true },
    ],
    niche: ["spiritual", "photography"],
    popularityScore: 70,
  }),

  // ===== XI'AN =====
  ev({
    slug: "xian-lantern",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Lantern_dragon_on_the_City_wall_of_Xi'an.JPG",
    title: {
      fr: "Fête des lanternes de la muraille de Xi'an",
      en: "Xi'an Lantern Show",
      zh: "西安城墙灯会",
    },
    summary: {
      fr: "Lanternes sur la muraille Ming, thème impérial Tang, accessible à vélo le long du rempart.",
      en: "Lanterns on the Ming wall, Tang imperial theme, bike along the rampart.",
      zh: "明城墙上灯笼,唐风皇家主题,可骑车环城观赏。",
    },
    category: "lantern",
    citySlug: "xian",
    wikiTitle: "Xi'an City Wall",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-01-01", end: "2026-03-22" },
      { start: "2027-01-01", end: "2027-03-14", estimated: true },
    ],
    niche: ["photography"],
    popularityScore: 72,
  }),

  // ===== CHENGDU =====
  ev({
    slug: "chengdu-bilibili-world",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Cosplay_of_Fischl_%26_Keqing_(BilibiliWorld_2021).jpg",
    wikiTitle: "Chengdu",
    title: {
      fr: "Bilibili World (Chengdu)",
      en: "Bilibili World Chengdu",
      zh: "Bilibili World 成都",
    },
    summary: {
      fr: "Convention pop culture chinoise : creators, ACG, IP comme Mihoyo et NetEase.",
      en: "Chinese pop culture convention: creators, ACG, IP from Mihoyo and NetEase.",
      zh: "中国流行文化盛会:创作者、ACG、米哈游与网易等 IP。",
    },
    category: "tech",
    citySlug: "chengdu",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-07-11", end: "2026-07-13" },
      { start: "2027-07-10", end: "2027-07-12", estimated: true },
    ],
    niche: ["otaku"],
    popularityScore: 88,
  }),
  ev({
    slug: "chengdu-hotpot-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Chengdu_hot_pot.jpg",
    title: {
      fr: "Festival du Hotpot de Chengdu",
      en: "Chengdu Hotpot Festival",
      zh: "成都火锅节",
    },
    summary: {
      fr: "100 restaurants en plein air, classements du piquant, démonstrations de coupes.",
      en: "100 open-air restaurants, spice rankings, knife-skill demos.",
      zh: "百家露天火锅,辣度排行,刀工表演。",
    },
    category: "food",
    citySlug: "chengdu",
    wikiTitle: "Hot pot",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-09-08", end: "2026-09-14" },
      { start: "2027-09-07", end: "2027-09-13", estimated: true },
    ],
    niche: ["food-hunter"],
    popularityScore: 80,
  }),

  // ===== GUANGZHOU =====
  ev({
    slug: "guangzhou-canton-fair",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/%E4%B8%AD%E5%9B%BD%E8%BF%9B%E5%87%BA%E5%8F%A3%E5%95%86%E5%93%81%E4%BA%A4%E6%98%93%E4%BC%9A%E5%B1%95%E9%A6%86.JPG",
    title: { fr: "Foire de Canton", en: "Canton Fair", zh: "广交会" },
    summary: {
      fr: "Plus grande foire commerciale de Chine, secteurs allant de l'électronique aux jouets. Réservation hôtel critique.",
      en: "China's biggest trade fair, sectors from electronics to toys. Hotel booking critical.",
      zh: "中国规模最大贸易展会,从电子到玩具门类齐全,酒店一房难求。",
    },
    category: "tech",
    citySlug: "guangzhou",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 0,
    wikiTitle: "Canton Fair",
    occurrences: [
      { start: "2026-04-15", end: "2026-05-05" },
      { start: "2026-10-15", end: "2026-11-04" },
      { start: "2027-04-15", end: "2027-05-05" },
      { start: "2027-10-15", end: "2027-11-04", estimated: true },
    ],
    isVerified: true,
    popularityScore: 90,
  }),
  ev({
    slug: "guangzhou-yueju-opera",
    title: {
      fr: "Festival d'opéra cantonais (Yueju)",
      en: "Cantonese Opera Festival",
      zh: "粤剧艺术节",
    },
    summary: {
      fr: "Performances au théâtre Sun Yat-sen, programmes pédagogiques, costumes élaborés.",
      en: "Performances at Sun Yat-sen Memorial Hall, education programs, elaborate costumes.",
      zh: "中山纪念堂演出、教育活动、华丽戏服。",
    },
    category: "art",
    citySlug: "guangzhou",
    wikiTitle: "Cantonese opera",
    crowd: "modere",
    eventPriority: "low",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-11-20", end: "2026-11-30" },
      { start: "2027-11-19", end: "2027-11-29", estimated: true },
    ],
    niche: ["art"],
    popularityScore: 50,
  }),

  // ===== HARBIN =====
  ev({
    slug: "harbin-summer-music-concerts",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/201907_Harbin_Old_Synagogue_Concert_Hall_at_night.jpg",
    title: {
      fr: "Concerts de l'été de Harbin",
      en: "Harbin Summer Music Concert",
      zh: "哈尔滨之夏音乐会",
    },
    summary: {
      fr: "Héritage musical russe et chinois, concerts en plein air pendant 2 semaines.",
      en: "Russian and Chinese musical heritage, two weeks of open-air concerts.",
      zh: "中俄音乐传承,户外音乐会持续两周。",
    },
    category: "music",
    citySlug: "harbin",
    wikiTitle: "Saint Sophia Cathedral, Harbin",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-08-06", end: "2026-08-20" },
      { start: "2027-08-06", end: "2027-08-20", estimated: true },
    ],
    isVerified: true,
    popularityScore: 70,
  }),

  // ===== HANGZHOU =====
  ev({
    slug: "hangzhou-tea-festival",
    title: {
      fr: "Festival du Thé Longjing",
      en: "Longjing Tea Festival",
      zh: "西湖龙井茶文化节",
    },
    summary: {
      fr: "Récolte du Longjing pré-Qingming, dégustations sur les collines de Meijiawu.",
      en: "Pre-Qingming Longjing harvest, tastings on Meijiawu hills.",
      zh: "清明前龙井茶采摘,梅家坞茶山品茗。",
    },
    category: "food",
    citySlug: "hangzhou",
    wikiTitle: "Longjing tea",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-03-25", end: "2026-04-05" },
      { start: "2027-03-25", end: "2027-04-05", estimated: true },
    ],
    niche: ["food-hunter", "nature"],
    popularityScore: 72,
  }),
  ev({
    slug: "hangzhou-osmanthus",
    title: {
      fr: "Festival de l'Osmanthus",
      en: "Osmanthus Festival",
      zh: "桂花节",
    },
    summary: {
      fr: "Le West Lake embaume, gâteaux de lune au osmanthus et croisières parfumées.",
      en: "West Lake scented with osmanthus, osmanthus mooncakes and fragrant cruises.",
      zh: "西湖飘香,桂花月饼与花香游船。",
    },
    category: "festival",
    citySlug: "hangzhou",
    wikiTitle: "Osmanthus fragrans",
    crowd: "modere",
    eventPriority: "low",
    travelImpact: "none",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-09-25", end: "2026-10-08" },
      { start: "2027-09-14", end: "2027-09-27", estimated: true },
    ],
    niche: ["nature", "spiritual"],
    popularityScore: 60,
  }),

  // ===== KUNMING / YUNNAN =====
  ev({
    slug: "dali-three-pagodas",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Festival_Time_in_Dali_(48418711482).jpg",
    title: {
      fr: "Fête des Trois Pagodes (Bai)",
      en: "Three Pagodas Bai Festival",
      zh: "大理三月街民族节",
    },
    summary: {
      fr: "Foire millénaire de la minorité Bai, chants, processions et danses traditionnelles.",
      en: "Millennial Bai minority fair, songs, processions and traditional dances.",
      zh: "白族千年集市,歌舞与民族巡游。",
    },
    category: "festival",
    citySlug: "dali",
    wikiTitle: "Three Pagodas",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-04-21", end: "2026-04-27" },
      { start: "2027-04-21", end: "2027-04-27", estimated: true },
    ],
    niche: ["spiritual", "photography"],
    popularityScore: 65,
  }),
  ev({
    slug: "yunnan-torch-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Torch_Festival_in_Eshan_02.jpg",
    title: {
      fr: "Festival des Torches (Yi)",
      en: "Yi Torch Festival",
      zh: "彝族火把节",
    },
    summary: {
      fr: "Communautés Yi du Yunnan : torches gigantesques, courses de chevaux et chants de feu.",
      en: "Yunnan Yi communities: giant torches, horse races and fire chants.",
      zh: "云南彝族聚居:巨型火把、赛马与火把对歌。",
    },
    category: "religious",
    citySlug: "kunming",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Torch Festival",
    occurrences: [
      { start: "2026-08-06", end: "2026-08-08" },
      { start: "2027-07-27", end: "2027-07-29", estimated: true },
    ],
    niche: ["spiritual"],
    isVerified: true,
    lastUpdated: "2027-01-17",
    popularityScore: 70,
  }),
  ev({
    slug: "lijiang-mosuo-water-festival",
    title: {
      fr: "Festival de l'eau Mosuo (Lijiang)",
      en: "Mosuo Water Splashing Festival",
      zh: "摩梭泼水节",
    },
    summary: {
      fr: "Rituel d'aspersion au bord du lac Lugu, costumes traditionnels Mosuo.",
      en: "Splashing ritual on Lugu Lake, traditional Mosuo costumes.",
      zh: "泸沽湖畔泼水仪式,摩梭族传统服饰。",
    },
    category: "religious",
    citySlug: "lijiang",
    wikiTitle: "Lugu Lake",
    crowd: "modere",
    eventPriority: "low",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-04-13", end: "2026-04-15" },
      { start: "2027-04-13", end: "2027-04-15", estimated: true },
    ],
    niche: ["spiritual", "photography"],
    popularityScore: 55,
  }),

  // ===== GUILIN =====

  // ===== SUZHOU =====
  ev({
    slug: "suzhou-silk-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Robe_for_Empress_Xiaoding's_wedding,_China,_probably_Imperial_Silk_Manufactory,_Suzhou,_Guangxu_period,_c._1888-1889_AD,_silk_-_Peabody_Essex_Museum_-_DSC07855.jpg",
    title: {
      fr: "Festival de la Soie de Suzhou",
      en: "Suzhou Silk Festival",
      zh: "苏州丝绸节",
    },
    summary: {
      fr: "Défilés Qipao, ateliers de tissage, marché de soie historique à Pingjiang Road.",
      en: "Qipao parades, weaving workshops, historic silk market on Pingjiang Road.",
      zh: "旗袍巡演、织造工坊、平江路丝绸古市。",
    },
    category: "art",
    citySlug: "suzhou",
    wikiTitle: "Silk",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-09-15", end: "2026-09-22" },
      { start: "2027-09-14", end: "2027-09-21", estimated: true },
    ],
    niche: ["art"],
    popularityScore: 60,
  }),

  // ===== XIAMEN =====
  ev({
    slug: "xiamen-marathon",
    wikiImage: false,
    title: {
      fr: "Marathon de Xiamen",
      en: "Xiamen Marathon",
      zh: "厦门国际马拉松",
    },
    summary: {
      fr: "Parcours longeant l'océan, certifié IAAF Gold Label, 35 000 coureurs internationaux.",
      en: "Ocean-side course, IAAF Gold Label, 35,000 international runners.",
      zh: "沿海赛道,国际田联金标赛事,3.5 万选手。",
    },
    category: "sport",
    citySlug: "xiamen",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    wikiTitle: "Xiamen International Marathon",
    occurrences: [
      { start: "2026-01-04", end: "2026-01-04" },
      { start: "2027-01-03", end: "2027-01-03", estimated: true },
    ],
    isVerified: true,
    popularityScore: 78,
  }),

  // ===== QINGDAO =====
  ev({
    slug: "qingdao-international-sailing-week",
    title: {
      fr: "Semaine internationale de la voile",
      en: "International Sailing Week",
      zh: "青岛国际帆船周",
    },
    summary: {
      fr: "Héritage olympique 2008 : régates, démonstrations VR voile, plages animées.",
      en: "Olympic 2008 heritage: regattas, sailing VR demos, lively beaches.",
      zh: "2008 奥运遗产:帆船竞赛、VR 帆船体验、海滩热闹非凡。",
    },
    category: "sport",
    citySlug: "qingdao",
    wikiTitle: "Qingdao Olympic Sailing Center",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-08-15", end: "2026-08-23" },
      { start: "2027-08-14", end: "2027-08-22", estimated: true },
    ],
    niche: ["nature"],
    popularityScore: 70,
  }),

  // ===== NANJING =====
  ev({
    slug: "nanjing-plum-blossom",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Ming_Temples_Nanjing_Plum_Blossom_Festival.jpg",
    title: {
      fr: "Festival des Pruniers en fleurs",
      en: "Plum Blossom Festival",
      zh: "南京国际梅花节",
    },
    summary: {
      fr: "Mont Zijin couvert de pruniers en fleurs, observations Tang, cuisine de Nankin.",
      en: "Zijin Mountain covered in plum blossoms, Tang viewing, Nanjing cuisine.",
      zh: "紫金山梅花山花海,唐风赏花,金陵小吃。",
    },
    category: "festival",
    citySlug: "nanjing",
    wikiTitle: "Purple Mountain (Nanjing)",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-02-25", end: "2026-03-15" },
      { start: "2027-02-25", end: "2027-03-15", estimated: true },
    ],
    niche: ["nature", "photography"],
    popularityScore: 68,
  }),

  // ===== WUHAN =====
  ev({
    slug: "wuhan-cherry-blossom",
    title: {
      fr: "Floraison des cerisiers de l'Université de Wuhan",
      en: "Wuhan University Cherry Blossom",
      zh: "武汉大学樱花季",
    },
    summary: {
      fr: "Allée des cerisiers du campus historique, sakura emblématique de la jeunesse chinoise.",
      en: "Historic campus cherry blossom avenue, an emblem of Chinese youth.",
      zh: "武大樱花大道,中国青春象征。",
    },
    category: "festival",
    citySlug: "wuhan",
    wikiTitle: "Cherry blossom",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-03-15", end: "2026-04-05" },
      { start: "2027-03-15", end: "2027-04-05", estimated: true },
    ],
    niche: ["nature", "photography"],
    isVerified: true,
    popularityScore: 92,
  }),

  // ===== FENGHUANG =====
  ev({
    slug: "fenghuang-miao-new-year",
    title: {
      fr: "Nouvel An Miao à Fenghuang",
      en: "Miao New Year (Fenghuang)",
      zh: "凤凰苗年",
    },
    summary: {
      fr: "Rituels Miao au bord de la Tuojiang, costumes argentés, danses ancestrales.",
      en: "Miao rituals along the Tuojiang, silver costumes, ancestral dances.",
      zh: "沱江畔苗族祭祀,银饰服装与古老舞蹈。",
    },
    category: "festival",
    citySlug: "fenghuang",
    wikiTitle: "Fenghuang County",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-10-29", end: "2026-11-02" },
      { start: "2027-10-28", end: "2027-11-01", estimated: true },
    ],
    niche: ["spiritual", "photography"],
    popularityScore: 60,
  }),

  // ===== DUNHUANG / SILK ROAD =====
  ev({
    slug: "dunhuang-cultural-expo",
    title: {
      fr: "Expo culturelle de la route de la soie",
      en: "Silk Road Cultural Expo",
      zh: "丝绸之路国际文化博览会",
    },
    summary: {
      fr: "Reconstruction des caravanes Tang, projections au Mogao Grottoes, marché silkroad.",
      en: "Tang caravan reconstruction, Mogao Grottoes mappings, silk road market.",
      zh: "唐代商队复原、莫高窟投影、丝路集市。",
    },
    category: "art",
    citySlug: "dunhuang",
    wikiTitle: "Mogao Caves",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-09-15", end: "2026-09-30" },
      { start: "2027-09-14", end: "2027-09-29", estimated: true },
    ],
    niche: ["spiritual", "art"],
    popularityScore: 65,
  }),

  // ===== KASHGAR =====
  ev({
    slug: "kashgar-id-al-fitr",
    title: {
      fr: "Eid al-Fitr à Kashgar",
      en: "Eid al-Fitr in Kashgar",
      zh: "喀什开斋节",
    },
    summary: {
      fr: "Fin du Ramadan, danses devant la grande mosquée Id Kah, repas communautaires.",
      en: "End of Ramadan, dances in front of Id Kah Mosque, community meals.",
      zh: "斋月结束,艾提尕尔清真寺前舞蹈,集体团饭。",
    },
    category: "religious",
    citySlug: "kachgar",
    wikiTitle: "Id Kah Mosque",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-03-20", end: "2026-03-21" },
      { start: "2027-03-10", end: "2027-03-11", estimated: true },
    ],
    niche: ["spiritual"],
    popularityScore: 85,
  }),

  // ===== URUMQI =====
  ev({
    slug: "urumqi-grape-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/%E5%B9%B2%E6%9E%9C%E5%BA%97.China_Xinjiang_Urumqi_Welcome_you_to_tour_the,_%D0%9A%D0%B8%D1%82%D0%B0%D0%B9_%D0%A1%D0%B8%D0%BD%D1%8C%D1%86%D0%B7_-_panoramio.jpg",
    title: {
      fr: "Festival du Raisin de Turpan (depuis Urumqi)",
      en: "Turpan Grape Festival",
      zh: "吐鲁番葡萄节",
    },
    summary: {
      fr: "Récolte du raisin uyghour, vins désertiques, depuis Urumqi en 3h de route.",
      en: "Uyghur grape harvest, desert wines, 3h drive from Urumqi.",
      zh: "维吾尔葡萄丰收,沙漠葡萄酒,从乌鲁木齐 3 小时车程。",
    },
    category: "food",
    citySlug: "urumqi",
    wikiTitle: "Turpan",
    crowd: "modere",
    eventPriority: "low",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-08-20", end: "2026-08-30" },
      { start: "2027-08-19", end: "2027-08-29", estimated: true },
    ],
    niche: ["food-hunter", "halal"] as string[],
    popularityScore: 55,
  }),

  // ===== HOHHOT / MONGOLIE INTERIEURE =====
  ev({
    slug: "naadam-hohhot",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Naadam_Festival_2.jpg",
    title: { fr: "Festival Naadam", en: "Naadam Festival", zh: "那达慕大会" },
    summary: {
      fr: "Lutte mongole, tir à l'arc, courses de chevaux dans la steppe près de Hohhot.",
      en: "Mongolian wrestling, archery, horse racing on the steppe near Hohhot.",
      zh: "蒙古摔跤、射箭、赛马,呼和浩特草原盛事。",
    },
    category: "sport",
    citySlug: "hohhot",
    crowd: "dense",
    eventPriority: "high",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Naadam",
    occurrences: [
      { start: "2026-07-11", end: "2026-07-15" },
      { start: "2027-07-11", end: "2027-07-15", estimated: true },
    ],
    niche: ["spiritual", "photography"],
    isVerified: true,
    popularityScore: 85,
  }),

  // ===== QUINGDAO / DALIAN =====
  ev({
    slug: "dalian-international-marathon",
    title: {
      fr: "Marathon de Dalian",
      en: "Dalian Marathon",
      zh: "大连马拉松",
    },
    summary: {
      fr: "Course en bord de mer, brises fraîches, public dense au Xinghai Square.",
      en: "Coastal race, fresh breeze, dense crowd at Xinghai Square.",
      zh: "海滨赛道,海风清爽,星海广场观众如潮。",
    },
    category: "sport",
    citySlug: "dalian",
    wikiTitle: "Dalian Marathon",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-05-31", end: "2026-05-31" },
      { start: "2027-05-30", end: "2027-05-30", estimated: true },
    ],
    niche: ["nature"],
    popularityScore: 65,
  }),
  ev({
    slug: "dalian-beach-culture-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/2018_Dalian_Festival_Beer_House_3rd.jpg",
    title: {
      fr: "Festival international de la culture de plage de Dalian",
      en: "Dalian International Beach Culture Festival",
      zh: "大连国际沙滩文化节",
    },
    summary: {
      fr: "Concerts, musique électronique et animations de plage pendant tout l'été à Jinshitan, au nord-est de Dalian.",
      en: "Concerts, electronic music and beach events all summer long at Jinshitan, north-east of Dalian.",
      zh: "整个夏季在大连金石滩举办音乐会、电子音乐节和沙滩活动。",
    },
    category: "festival",
    citySlug: "dalian",
    wikiTitle: "Xinghai Square",
    crowd: "modere",
    eventPriority: "low",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-07-24", end: "2026-08-31" },
      { start: "2027-07-23", end: "2027-08-31", estimated: true },
    ],
    niche: ["nightlife"],
    popularityScore: 55,
    isVerified: false,
    lastUpdated: "2027-01-17",
  }),

  // ===== ZHENGZHOU / SHAOLIN =====
  ev({
    slug: "shaolin-summer-camp",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Shi_DeRu_and_Shi_DeYang.jpg",
    title: {
      fr: "Camp d'été Shaolin",
      en: "Shaolin Summer Camp",
      zh: "少林夏令营",
    },
    summary: {
      fr: "Une semaine d'immersion Shaolin : méditation matinale, kung fu, végétarien strict.",
      en: "Week-long Shaolin immersion: dawn meditation, kung fu, strict vegetarian.",
      zh: "为期一周的少林沉浸:晨练打坐、习武、严格素食。",
    },
    category: "religious",
    citySlug: "zhengzhou",
    wikiTitle: "Shaolin kung fu",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 5,
    occurrences: [
      { start: "2026-07-20", end: "2026-07-27" },
      { start: "2027-07-19", end: "2027-07-26", estimated: true },
    ],
    niche: ["spiritual"],
    popularityScore: 60,
  }),

  // ===== HUANGSHAN =====
  ev({
    slug: "huangshan-tourism-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Huangshan_pic_1.jpg",
    title: {
      fr: "Festival international du tourisme de Huangshan",
      en: "Huangshan International Tourism Festival",
      zh: "黄山国际旅游节",
    },
    summary: {
      fr: "D'octobre à décembre : expositions de photographie et de calligraphie, spectacles populaires, villages Hui et monts Huangshan en automne.",
      en: "October to December: photography and calligraphy shows, folk performances, Huizhou villages and Mount Huangshan in autumn.",
      zh: "十月至十二月：摄影与书画展、民俗演出，秋季的徽州古村与黄山。",
    },
    category: "festival",
    citySlug: "huangshan",
    wikiTitle: "Huangshan",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-10-01", end: "2026-12-15" },
      { start: "2027-10-01", end: "2027-12-15", estimated: true },
    ],
    niche: ["photography", "nature"],
    popularityScore: 65,
    isVerified: false,
    lastUpdated: "2027-01-17",
  }),

  // ===== PINGYAO =====
  ev({
    slug: "pingyao-photo-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Pingyao_Old_City_1.jpg",
    title: {
      fr: "Festival international de la photo de Pingyao",
      en: "Pingyao International Photo Festival",
      zh: "平遥国际摄影大展",
    },
    summary: {
      fr: "Murs Ming convertis en galeries, expositions photographes mondiaux.",
      en: "Ming walls turned into galleries, world photographers on show.",
      zh: "明城墙化身画廊,全球摄影师参展。",
    },
    category: "art",
    citySlug: "pingyao",
    wikiTitle: "Pingyao",
    crowd: "modere",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-09-19", end: "2026-09-25" },
      { start: "2027-09-19", end: "2027-09-25", estimated: true },
    ],
    niche: ["photography", "art"],
    isVerified: true,
    popularityScore: 80,
  }),

  // ===== JINAN =====
  ev({
    slug: "jinan-springs-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Jinan_Baotu_Spring_pond-20150519-RM-174132.jpg",
    title: {
      fr: "Festival international des sources de Jinan",
      en: "Jinan International Spring Water Festival",
      zh: "中国（济南）国际泉水节",
    },
    summary: {
      fr: "Cérémonie d'hommage aux sources au parc de Baotu, défilés, concerts et lanternes flottantes autour des 72 sources de la ville.",
      en: "Spring worship ceremony at Baotu Spring Park, parades, concerts and floating lanterns around the city's 72 springs.",
      zh: "趵突泉公园祭泉仪式，巡游、音乐会和河灯，遍及全城七十二名泉。",
    },
    category: "festival",
    citySlug: "jinan",
    wikiTitle: "Baotu Spring",
    crowd: "modere",
    eventPriority: "low",
    travelImpact: "none",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-09-06", end: "2026-09-11" },
      { start: "2027-09-06", end: "2027-09-11", estimated: true },
    ],
    niche: ["nature"],
    popularityScore: 55,
    lastUpdated: "2027-01-17",
  }),

  // ===== MACAO =====
  ev({
    slug: "macao-grand-prix",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/70th_MACAU_GRAND_PRIX_(108).jpg",
    title: {
      fr: "Macao Grand Prix",
      en: "Macau Grand Prix",
      zh: "澳门格兰披治大赛车",
    },
    summary: {
      fr: "Course mythique sur le circuit urbain de Guia, F3, motos et tourisme.",
      en: "Iconic race on the Guia street circuit: F3, bikes and touring cars.",
      zh: "东望洋赛道传奇:F3、摩托与房车。",
    },
    category: "sport",
    citySlug: "macao",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 3,
    wikiTitle: "Macau Grand Prix",
    occurrences: [
      { start: "2026-11-19", end: "2026-11-22" },
      { start: "2027-11-18", end: "2027-11-21", estimated: true },
    ],
    niche: ["nightlife"],
    isVerified: true,
    popularityScore: 90,
  }),

  // ===== HONG KONG =====
  ev({
    slug: "hk-art-basel",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Max_Zorn_-_2012_-_International_Art_Fair_Hong_Kong.jpg",
    title: {
      fr: "Art Basel Hong Kong",
      en: "Art Basel Hong Kong",
      zh: "巴塞尔艺术展香港",
    },
    summary: {
      fr: "Plus grande foire d'art d'Asie au Convention Center, programmation galeries internationales.",
      en: "Asia's biggest art fair at the Convention Center, international gallery program.",
      zh: "亚洲规模最大艺博会,香港会展中心,国际画廊云集。",
    },
    category: "art",
    citySlug: "hong-kong",
    crowd: "modere",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Art Basel",
    occurrences: [
      { start: "2026-03-26", end: "2026-03-30" },
      { start: "2027-03-25", end: "2027-03-27" },
    ],
    niche: ["art"],
    isVerified: true,
    popularityScore: 88,
  }),
  ev({
    slug: "hk-clockenflap",
    title: {
      fr: "Clockenflap (HK)",
      en: "Clockenflap",
      zh: "Clockenflap 音乐节",
    },
    summary: {
      fr: "Festival musique et arts en plein air au Central Harbourfront, lineup international.",
      en: "Open-air music and arts festival at Central Harbourfront, global lineup.",
      zh: "中环海滨户外音乐艺术节,国际阵容。",
    },
    category: "music",
    citySlug: "hong-kong",
    crowd: "dense",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Clockenflap",
    occurrences: [
      { start: "2026-12-04", end: "2026-12-06" },
      { start: "2027-12-03", end: "2027-12-05", estimated: true },
    ],
    niche: ["nightlife"],
    isVerified: true,
    popularityScore: 88,
  }),
];
