import type { SinoraEvent } from "./types";

// Calendrier d'evenements majeurs de Chine, peuples sur 2026 et 2027.
// Quelques fetes lunaires sont approximees a leur date gregorienne reelle.
export const events: SinoraEvent[] = [
  // ===== HIVER =====
  {
    slug: "harbin-ice-snow",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Harbin_International_Snow_And_Ice_Festival_(196186661).jpeg",
    title: {
      fr: "Festival international de la glace et de la neige de Harbin",
      en: "Harbin International Ice and Snow Festival",
      zh: "哈尔滨国际冰雪节",
    },
    summary: {
      fr: "Plus grand festival de sculptures de glace au monde, palais géants illuminés et patinage sur la rivière Songhua. Les sites ouvrent fin décembre, l'ouverture officielle a lieu le 5 janvier.",
      en: "The world's largest ice-sculpture festival, giant illuminated palaces and Songhua river skating. The sites open in late December; the official opening is on 5 January.",
      zh: "全球最大的冰雪艺术节,巨型冰宫亮灯,松花江滑冰。各园区十二月底开放,1 月 5 日正式开幕。",
    },
    category: "ice-snow",
    citySlug: "harbin",
    venue: {
      fr: "Sun Island et Ice and Snow World",
      en: "Sun Island and Ice and Snow World",
      zh: "太阳岛与冰雪大世界",
    },
    crowd: "dense",
    eventPriority: "high",
    travelImpact: "must-include",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Harbin International Ice and Snow Sculpture Festival",
    occurrences: [
      { start: "2025-12-27", end: "2026-02-28" },
      { start: "2026-12-26", end: "2027-02-28", estimated: true },
      { start: "2027-12-25", end: "2028-02-27", estimated: true },
    ],
    niche: ["photography", "nature"],
    longDescription: {
      fr: "Chaque hiver, Harbin se transforme en capitale mondiale de la glace. Des blocs découpés dans la rivière Songhua gelée servent à bâtir des palais, des tours et des temples à taille réelle, illuminés de l'intérieur à la tombée de la nuit. Le parc Ice and Snow World s'étend sur des dizaines d'hectares ; l'île du Soleil voisine accueille les sculptures de neige monumentales. Le froid est extrême, souvent sous les -20 °C, mais le spectacle nocturne est sans équivalent.",
      en: "Every winter, Harbin becomes the world capital of ice. Blocks cut from the frozen Songhua river are carved into full-scale palaces, towers and temples, lit from within after dark. The Ice and Snow World park stretches over dozens of hectares; neighbouring Sun Island hosts the monumental snow sculptures. The cold is extreme, often below -20 C, but the night spectacle has no equal.",
      zh: "每年冬季,哈尔滨成为世界冰雪之都。从冰封的松花江切割出的冰块,被雕琢成与真实建筑等大的宫殿、塔楼与庙宇,入夜后由内部点亮。冰雪大世界园区绵延数十公顷,邻近的太阳岛则陈列巨型雪雕。气温极低,常在零下20度以下,但夜间的景象举世无双。",
    },
    highlights: [
      {
        fr: "Palais de glace grandeur nature illuminés de néon multicolore",
        en: "Life-size ice palaces lit with multicolour neon",
        zh: "霓虹点亮的真实尺寸冰宫",
      },
      {
        fr: "Sculptures de neige monumentales de l'île du Soleil",
        en: "Monumental snow sculptures on Sun Island",
        zh: "太阳岛的巨型雪雕",
      },
      {
        fr: "Toboggans de glace et patinage sur la rivière gelée",
        en: "Ice slides and skating on the frozen river",
        zh: "冰滑梯与江面滑冰",
      },
      {
        fr: "Baignade hivernale et sculpture sur glace en direct",
        en: "Winter swimming and live ice carving",
        zh: "冬泳与现场冰雕表演",
      },
    ],
    practicalTips: [
      {
        fr: "Visez la tombée de la nuit : les structures s'illuminent vers 16h30.",
        en: "Aim for nightfall: the structures light up around 4:30pm.",
        zh: "瞄准入夜时分:冰建筑约16:30亮灯。",
      },
      {
        fr: "Équipement grand froid indispensable : bottes, sous-couches, protège-visage.",
        en: "Extreme-cold gear is essential: boots, base layers, face cover.",
        zh: "必备极寒装备:雪地靴、保暖内衣、面罩。",
      },
      {
        fr: "Gardez la batterie du téléphone au chaud, elle se vide très vite.",
        en: "Keep your phone battery warm, it drains very fast.",
        zh: "手机电池需保暖,低温下耗电极快。",
      },
    ],
    coordinates: { lat: 45.7717, lng: 126.5944 },
    address: {
      fr: "Ice and Snow World, district de Songbei, Harbin, Heilongjiang",
      en: "Ice and Snow World, Songbei District, Harbin, Heilongjiang",
      zh: "黑龙江省哈尔滨市松北区冰雪大世界",
    },
    priceInfo: {
      fr: "Ice and Snow World environ 330 CNY ; tarifs réduits en soirée.",
      en: "Ice and Snow World around 330 CNY; reduced evening rates.",
      zh: "冰雪大世界约330元;夜场票价较低。",
    },
    durationHint: {
      fr: "Prévoir 3 à 4 heures, de préférence en soirée.",
      en: "Allow 3 to 4 hours, ideally in the evening.",
      zh: "建议预留3至4小时,夜间为佳。",
    },
    galleryWikiTitles: ["Songhua River", "Songhua River"],
  },
  {
    slug: "spring-festival",
    title: {
      fr: "Nouvel An chinois (fête du Printemps)",
      en: "Spring Festival (Lunar New Year)",
      zh: "春节",
    },
    summary: {
      fr: "Fête la plus importante de l'année : retrouvailles familiales, lampions rouges, feux d'artifice. Affluence record dans les gares.",
      en: "China's biggest holiday: family reunions, red lanterns, fireworks. Record crowds in train stations.",
      zh: "中国最重要节日:阖家团圆、红灯笼、烟花。火车站人潮汹涌。",
    },
    category: "festival",
    citySlug: "pekin",
    wikiTitle: "Chinese New Year",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 0,
    occurrences: [
      { start: "2026-02-17", end: "2026-02-23" },
      { start: "2027-02-06", end: "2027-02-12" },
    ],
    niche: ["spiritual"],
    longDescription: {
      fr: "Le Nouvel An lunaire est le moment le plus intense de l'année en Chine. Des centaines de millions de personnes voyagent pour retrouver leur famille : c'est la plus grande migration humaine du monde. Les rues se parent de lampions rouges et de couplets calligraphiés, les temples se remplissent pour les premières prières de l'année, et les nuits résonnent de feux d'artifice. Pour le voyageur, c'est une plongée saisissante dans la Chine intime, à condition d'accepter une logistique de transport sous tension.",
      en: "The Lunar New Year is the most intense moment of the year in China. Hundreds of millions of people travel to reunite with family in the world's largest human migration. Streets fill with red lanterns and calligraphed couplets, temples crowd for the year's first prayers, and nights echo with fireworks. For the traveller it is a striking immersion into intimate China, provided you accept transport logistics under heavy strain.",
      zh: "农历新年是中国一年中最热烈的时刻。数以亿计的人返乡团聚,形成全球最大的人口迁徙。街巷挂满红灯笼与手写春联,寺庙因新年首次祈福而人潮涌动,夜空回荡烟花。对旅行者而言,这是深入中国日常的震撼体验,但须接受紧张的交通安排。",
    },
    highlights: [
      {
        fr: "Réveillon en famille et plats porte-bonheur",
        en: "Family reunion dinner and lucky dishes",
        zh: "年夜饭与吉祥菜肴",
      },
      {
        fr: "Temples bondés pour les premières prières de l'année",
        en: "Temples packed for the year's first prayers",
        zh: "寺庙挤满新年首次祈福的人群",
      },
      {
        fr: "Danses du lion et du dragon dans les rues",
        en: "Lion and dragon dances in the streets",
        zh: "街头舞狮舞龙",
      },
      {
        fr: "Feux d'artifice et marchés du Nouvel An",
        en: "Fireworks and New Year markets",
        zh: "烟花与春节庙会",
      },
    ],
    practicalTips: [
      {
        fr: "Réservez trains et hôtels dès l'ouverture des ventes, 30 à 60 jours avant.",
        en: "Book trains and hotels the moment sales open, 30 to 60 days ahead.",
        zh: "车票与酒店一开售即预订,提前30至60天。",
      },
      {
        fr: "Beaucoup de petits commerces ferment plusieurs jours : prévoyez en conséquence.",
        en: "Many small shops close for several days: plan accordingly.",
        zh: "许多小店歇业数日,需提前安排。",
      },
      {
        fr: "Les grandes villes se vident, les zones rurales s'animent : un bon moment pour les métropoles plus calmes.",
        en: "Big cities empty out while rural areas come alive: a good time for calmer metropolises.",
        zh: "大城市变得冷清,乡村则热闹起来:适合体验更安静的都市。",
      },
    ],
    priceInfo: {
      fr: "Festivités de rue gratuites ; certains temples appliquent un droit d'entrée.",
      en: "Street festivities are free; some temples charge an entrance fee.",
      zh: "街头庆典免费;部分寺庙收取门票。",
    },
    durationHint: {
      fr: "Le pic d'intensité dure environ une semaine.",
      en: "The peak intensity lasts about a week.",
      zh: "最热烈的阶段约持续一周。",
    },
  },
  {
    slug: "datong-lantern",
    title: {
      fr: "Festival des Lanternes de Datong",
      en: "Datong Lantern Festival",
      zh: "大同灯会",
    },
    summary: {
      fr: "Lampions géants dans la vieille ville fortifiée, illuminations Tang et Ming. Clôture du Nouvel An lunaire.",
      en: "Giant lanterns in the walled old town, Tang and Ming illuminations. Closes the Lunar New Year.",
      zh: "大同古城内的大型灯笼,唐明风格灯光,元宵收官。",
    },
    category: "lantern",
    citySlug: "datong",
    wikiTitle: "Datong",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-02-28", end: "2026-03-08" },
      { start: "2027-02-17", end: "2027-02-26", estimated: true },
    ],
    niche: ["photography", "spiritual"],
  },

  // ===== PRINTEMPS =====
  {
    slug: "qingming",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Burning_joss_paper_on_the_Tomb_Sweeping_Day.jpg",
    title: {
      fr: "Qingming (Fête des Morts)",
      en: "Qingming Festival",
      zh: "清明节",
    },
    summary: {
      fr: "Hommage aux ancêtres dans les cimetières, cerisiers en fleurs et excursions familiales. Affluence dans les transports.",
      en: "Ancestor remembrance at cemeteries, cherry blossoms and family outings. Crowded transport.",
      zh: "祭祖扫墓,樱花盛开,家庭出游;公共交通拥挤。",
    },
    category: "religious",
    citySlug: "hangzhou",
    wikiTitle: "Qingming Festival",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-04-04", end: "2026-04-06" },
      { start: "2027-04-04", end: "2027-04-06" },
    ],
    niche: ["spiritual"],
  },
  {
    slug: "luoyang-peony",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/%E6%B4%9B%E9%98%B3%E7%89%A1%E4%B8%B9.jpg",
    title: {
      fr: "Festival des Pivoines de Luoyang",
      en: "Luoyang Peony Festival",
      zh: "洛阳牡丹文化节",
    },
    summary: {
      fr: "Capitale des pivoines : champs flamboyants, costumes Tang et processions. Symbole de la prospérité.",
      en: "Peony capital: blazing fields, Tang costumes and processions. A symbol of prosperity.",
      zh: "牡丹之都:花海绚烂,唐装巡游,寓意富贵。",
    },
    category: "festival",
    citySlug: "luoyang",
    wikiTitle: "Paeonia suffruticosa",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    occurrences: [
      { start: "2026-04-05", end: "2026-05-05" },
      { start: "2027-04-05", end: "2027-05-05", estimated: true },
    ],
    niche: ["photography", "nature"],
  },
  {
    slug: "labour-day",
    wikiTitle: "Golden Week (China)",
    title: {
      fr: "Fête du Travail (semaine férié)",
      en: "Labour Day Holiday",
      zh: "劳动节假期",
    },
    summary: {
      fr: "5 jours de congés nationaux : sites touristiques saturés, billets de train quasi introuvables. À planifier en conséquence.",
      en: "5-day national holiday: tourist sites packed, train tickets near-impossible. Plan accordingly.",
      zh: "五一长假:景点爆满,火车票一票难求,需提前规划。",
    },
    category: "national",
    citySlug: "shanghai",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 0,
    occurrences: [
      { start: "2026-05-01", end: "2026-05-05" },
      { start: "2027-05-01", end: "2027-05-05" },
    ],
  },

  // ===== ETE =====
  {
    slug: "dragon-boat",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Dragon_Boat_Festival_in_Datang_002.jpg",
    title: {
      fr: "Fête du Bateau-Dragon (Duanwu)",
      en: "Dragon Boat Festival (Duanwu)",
      zh: "端午节",
    },
    summary: {
      fr: "Courses de bateaux-dragons, zongzi (riz gluant en feuilles) et hommage au poète Qu Yuan. Atmosphères fluviales électriques.",
      en: "Dragon boat races, zongzi (sticky rice in leaves) and homage to poet Qu Yuan. Electric riverside vibes.",
      zh: "龙舟竞渡、粽子飘香,纪念屈原。江畔气氛热烈。",
    },
    category: "festival",
    citySlug: "guilin",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    wikiTitle: "Dragon Boat Festival",
    occurrences: [
      { start: "2026-06-19", end: "2026-06-21" },
      { start: "2027-06-09", end: "2027-06-11" },
    ],
    niche: ["spiritual"],
  },
  {
    slug: "shanghai-international-film-festival",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/2026_Shanghai_International_Film_Festival_Closing_Ceremony_Red_Carpet.jpg",
    title: {
      fr: "Festival international du film de Shanghai",
      en: "Shanghai International Film Festival",
      zh: "上海国际电影节",
    },
    summary: {
      fr: "Seul festival de cinéma chinois classé A par la FIAPF : plus de 400 films, premières mondiales, projections dans toute la ville.",
      en: "China's only FIAPF A-list film festival: 400+ films, world premieres, screenings across the city.",
      zh: "中国唯一的国际电影制片人协会 A 类电影节：400 余部影片、世界首映，全城放映。",
    },
    category: "art",
    citySlug: "shanghai",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Shanghai International Film Festival",
    occurrences: [
      { start: "2026-06-12", end: "2026-06-21" },
      { start: "2027-06-12", end: "2027-06-21", estimated: true },
    ],
    niche: ["art"],
    lastUpdated: "2027-01-17",
  },

  // ===== AUTOMNE =====
  {
    slug: "mid-autumn",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Mid-Autumn_Festival-beijing.jpg",
    title: {
      fr: "Fête de la Mi-Automne",
      en: "Mid-Autumn Festival",
      zh: "中秋节",
    },
    summary: {
      fr: "Pleine lune, gâteaux mooncakes et réunions familiales. Éclairages traditionnels sur les lacs.",
      en: "Full moon, mooncakes and family gatherings. Traditional lights over the lakes.",
      zh: "圆月、月饼与家庭团聚,湖畔点亮传统灯火。",
    },
    category: "festival",
    citySlug: "suzhou",
    crowd: "dense",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 1,
    wikiTitle: "Mid-Autumn Festival",
    occurrences: [
      { start: "2026-09-25", end: "2026-09-27" },
      { start: "2027-09-14", end: "2027-09-16" },
    ],
    niche: ["spiritual", "photography"],
  },
  {
    slug: "golden-week",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Tiananmen_Square_-_National_Day_2004.JPG",
    title: {
      fr: "Golden Week (Fête nationale)",
      en: "Golden Week (National Day)",
      zh: "国庆黄金周",
    },
    summary: {
      fr: "7 jours fériés autour du 1er octobre. Cité interdite et Grande Muraille saturées, billets de train explosent.",
      en: "7-day holiday around October 1st. Forbidden City and Great Wall packed, train tickets surge.",
      zh: "10 月 1 日前后 7 天长假,故宫与长城爆满,火车票紧张。",
    },
    category: "national",
    citySlug: "pekin",
    crowd: "extreme",
    eventPriority: "high",
    travelImpact: "detour",
    recommendedStayExtensionDays: 0,
    wikiTitle: "Golden Week (China)",
    occurrences: [
      { start: "2026-10-01", end: "2026-10-07" },
      { start: "2027-10-01", end: "2027-10-07" },
    ],
  },
  {
    slug: "qingdao-beer",
    imageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/%E9%9D%92%E5%B2%9B%E8%A5%BF%E6%B5%B7%E5%B2%B8%E9%87%91%E6%B2%99%E6%BB%A9%E5%95%A4%E9%85%92%E5%9F%8E%E4%B8%BB%E5%85%A5%E5%8F%A302.jpg",
    title: {
      fr: "Festival de la Bière de Qingdao",
      en: "Qingdao International Beer Festival",
      zh: "青岛国际啤酒节",
    },
    summary: {
      fr: "Oktoberfest chinois au bord de la mer Jaune : tentes de brasseurs internationaux, concerts et fruits de mer.",
      en: "Chinese Oktoberfest by the Yellow Sea: international brewer tents, concerts and seafood.",
      zh: "黄海之畔的中国啤酒节:国际酒商帐篷、演唱会与海鲜。",
    },
    category: "food",
    citySlug: "qingdao",
    crowd: "dense",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    wikiTitle: "Qingdao International Beer Festival",
    occurrences: [
      { start: "2026-07-25", end: "2026-08-23" },
      { start: "2027-07-24", end: "2027-08-22", estimated: true },
    ],
    niche: ["nightlife", "food-hunter"],
  },
  {
    slug: "shanghai-tech-summit",
    title: {
      fr: "World Artificial Intelligence Conférence (Shanghai)",
      en: "World Artificial Intelligence Conference",
      zh: "世界人工智能大会",
    },
    summary: {
      fr: "Rendez-vous annuel IA et innovation, Pudong en effervescence : robotique, véhicules autonomes, talks exécutifs.",
      en: "Annual AI and innovation gathering, Pudong buzzing: robotics, autonomous vehicles, exec talks.",
      zh: "年度人工智能与创新大会,浦东热闹非凡:机器人、自动驾驶、行业演讲。",
    },
    category: "tech",
    citySlug: "shanghai",
    wikiTitle: "World Artificial Intelligence Conference",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-07-08", end: "2026-07-10" },
      { start: "2027-07-07", end: "2027-07-09", estimated: true },
    ],
    niche: ["otaku"],
  },
  {
    slug: "shaolin-kungfu",
    title: {
      fr: "Festival international d'arts martiaux de Shaolin",
      en: "Shaolin International Martial Arts Festival",
      zh: "少林国际武术节",
    },
    summary: {
      fr: "Démonstrations Shaolin, compétitions de wushu, cérémonies au temple. Accès depuis Zhengzhou ou Luoyang.",
      en: "Shaolin demonstrations, wushu competitions, temple ceremonies. Access via Zhengzhou or Luoyang.",
      zh: "少林表演、武术竞赛与寺庙仪式,从郑州或洛阳可达。",
    },
    category: "sport",
    citySlug: "zhengzhou",
    wikiTitle: "Shaolin Monastery",
    crowd: "modere",
    eventPriority: "medium",
    travelImpact: "detour",
    recommendedStayExtensionDays: 2,
    occurrences: [
      { start: "2026-10-15", end: "2026-10-20" },
      { start: "2027-10-14", end: "2027-10-19", estimated: true },
    ],
    niche: ["spiritual"],
  },
];
