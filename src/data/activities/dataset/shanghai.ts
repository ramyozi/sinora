import type { Activity } from "../types";

// ============================================================================
// Activites - Shanghai (citySlug: "shanghai")
// ============================================================================

export const shanghaiActivities: Activity[] = [
  {
    slug: "the-bund-night-stroll",
    title: {
      fr: "Promenade nocturne sur le Bund",
      en: "Night stroll along the Bund",
      zh: "外滩夜游漫步",
    },
    summary: {
      fr: "Face à face entre les façades coloniales et la skyline futuriste de Pudong.",
      en: "A face-off between colonial facades and Pudong's futuristic skyline.",
      zh: "殖民时期外墙与浦东未来天际线的对望。",
    },
    longDescription: {
      fr: "Le Bund aligne sur 1,5 km les anciennes banques et compagnies maritimes de la concession internationale. La nuit, leurs façades Art déco s'illuminent face au fleuve, tandis que Pudong déploie ses gratte-ciel scintillants. La promenade surélevée permet de saisir, d'un seul regard, un siècle d'histoire shanghaienne : l'Occident d'hier et la Chine de demain.",
      en: "The Bund lines up 1.5 km of former banks and shipping houses of the international settlement. At night their Art deco facades light up across the river, while Pudong unfolds its glittering skyscrapers. The raised promenade lets you grasp, in a single glance, a century of Shanghai history: yesterday's West and tomorrow's China.",
      zh: "外滩沿1.5公里排列着国际租界时期的旧银行与航运行。夜晚,装饰艺术外墙在江畔点亮,浦东则展开闪烁的摩天楼。临江步道让你一眼看尽上海百年历史:昔日的西方与明日的中国。",
    },
    citySlug: "shanghai",
    district: { fr: "Huangpu", en: "Huangpu", zh: "黄浦区" },
    coordinates: { lat: 31.2397, lng: 121.4903 },
    category: "stroll",
    subCategory: {
      fr: "Promenade au bord du fleuve",
      en: "Riverside promenade",
      zh: "滨江漫步",
    },
    difficulty: "none",
    budget: "free",
    duration: { minMinutes: 45, maxMinutes: 120 },
    bestTime: ["evening", "night"],
    recommendedSeasons: ["printemps", "automne"],
    crowd: "packed",
    touristLevel: "iconic",
    localAuthenticity: 35,
    setting: "outdoor",
    weatherSensitivity: "moderate",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: false,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Rampes d'accès à la promenade surélevée.",
        en: "Ramps lead up to the raised promenade.",
        zh: "临江步道设有坡道。",
      },
    },
    transportTips: {
      fr: "Métro ligne 2 ou 10 station East Nanjing Road, puis 8 min de marche.",
      en: "Metro line 2 or 10 to East Nanjing Road, then an 8-min walk.",
      zh: "地铁2或10号线南京东路站,步行约8分钟。",
    },
    openingHours: {
      fr: "Accès libre ; éclairages des façades 18h-23h.",
      en: "Open access; facade lighting 6pm-11pm.",
      zh: "全天开放;外墙灯光18:00-23:00。",
    },
    pricing: { fr: "Gratuit.", en: "Free.", zh: "免费。" },
    rating: 4.8,
    reviewCount: 4210,
    badges: ["must-see", "great-for-photos", "free-entry", "night-owl"],
    coverWikiTitle: "The Bund",
    galleryWikiTitles: ["Pudong"],
    immersion: {
      whyGo: [
        {
          fr: "La vue urbaine la plus iconique de Chine, gratuite et à ciel ouvert.",
          en: "China's most iconic urban view, free and open-air.",
          zh: "中国最具标志性的城市景观,免费且开放。",
        },
        {
          fr: "Deux époques se font face de part et d'autre du fleuve.",
          en: "Two eras face each other across the river.",
          zh: "两个时代隔江相望。",
        },
      ],
      avoid: [
        {
          fr: "Le week-end vers 20h : la promenade devient un fleuve humain.",
          en: "Weekends around 8pm, when the promenade becomes a river of people.",
          zh: "周末约20点,步道化作人流之河。",
        },
      ],
      localTip: {
        fr: "Montez prendre un verre dans un rooftop du Bund : même vue, sans la foule.",
        en: "Go up for a drink at a Bund rooftop: same view, minus the crowd.",
        zh: "上外滩某处天台小酌:同样的景,没有人潮。",
      },
      idealMoment: {
        fr: "Vers 18h30, à l'instant où les façades s'allument une à une.",
        en: "Around 6:30pm, the moment facades light up one by one.",
        zh: "约18:30,外墙逐一亮起的瞬间。",
      },
      ambiance: {
        fr: "Sirène de barge, néon sur l'eau, brise du fleuve.",
        en: "A barge horn, neon on the water, the river breeze.",
        zh: "驳船汽笛、水面霓虹、江风。",
      },
      perfectFor: [
        { fr: "Première soirée à Shanghai", en: "A first evening in Shanghai", zh: "上海到访首夜" },
        { fr: "Couples", en: "Couples", zh: "情侣" },
      ],
    },
    reviews: [
      {
        id: "bund-r1",
        author: "Sinora",
        rating: 5,
        highlight: {
          fr: "Le cliché shanghaien, et il mérite sa réputation.",
          en: "The Shanghai cliche, and it earns its reputation.",
          zh: "上海的经典画面,名副其实。",
        },
        body: {
          fr: "On y est retournés deux soirs. La première fois pour la photo, la seconde juste pour rester la, accoudés au parapet.",
          en: "We came back twice. First for the photo, then just to stay, leaning on the parapet.",
          zh: "我们去了两晚。第一次为拍照,第二次只为倚栏而立。",
        },
        crowdInsight: {
          fr: "Avant 18h et après 22h, la promenade redevient respirable.",
          en: "Before 6pm and after 10pm, the promenade breathes again.",
          zh: "18点前与22点后,步道重归舒缓。",
        },
        visitedSeason: "automne",
      },
    ],
    relatedActivities: ["huangpu-river-cruise", "shanghai-tower-sky-deck"],
    nearbySpots: ["the-bund"],
    recommendedForNiches: ["photography", "nightlife"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "shanghai-tower-sky-deck",
    title: {
      fr: "Sommet de la Shanghai Tower",
      en: "Shanghai Tower sky deck",
      zh: "上海中心观光厅",
    },
    summary: {
      fr: "L'un des plus hauts belvédères du monde, à 561 m au-dessus de Pudong.",
      en: "One of the world's highest observation decks, 561 m above Pudong.",
      zh: "世界最高观景台之一,浦东之上561米。",
    },
    longDescription: {
      fr: "Deuxième tour la plus haute du monde, la Shanghai Tower propulse les visiteurs au 118e étage en moins d'une minute, via l'ascenseur le plus rapide de la planète. Là-haut, la mer de gratte-ciel se réduit à une maquette, le fleuve devient un ruban et, par temps clair, la courbure de l'horizon se devine. Une expérience verticale brute et saisissante.",
      en: "The second tallest tower on earth, Shanghai Tower lifts visitors to the 118th floor in under a minute, on the planet's fastest elevator. Up there, the sea of skyscrapers shrinks to a model, the river becomes a ribbon and, on a clear day, the curve of the horizon shows. A raw, striking vertical experience.",
      zh: "上海中心是世界第二高塔,以全球最快电梯在一分钟内将访客送至118层。在那里,摩天楼之海缩成模型,江水化作丝带,晴日可见地平线的弧度。这是一次纯粹而震撼的垂直体验。",
    },
    citySlug: "shanghai",
    district: { fr: "Pudong (Lujiazui)", en: "Pudong (Lujiazui)", zh: "浦东(陆家嘴)" },
    coordinates: { lat: 31.2336, lng: 121.5055 },
    category: "viewpoint",
    subCategory: {
      fr: "Belvédère de gratte-ciel",
      en: "Skyscraper observation deck",
      zh: "摩天楼观景台",
    },
    difficulty: "none",
    budget: "high",
    duration: { minMinutes: 60, maxMinutes: 120 },
    bestTime: ["afternoon", "evening"],
    recommendedSeasons: ["printemps", "automne", "hiver"],
    crowd: "busy",
    touristLevel: "touristy",
    localAuthenticity: 25,
    setting: "indoor",
    weatherSensitivity: "high",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Entièrement accessible, ascenseurs larges.",
        en: "Fully accessible, wide elevators.",
        zh: "全程无障碍,电梯宽敞。",
      },
    },
    transportTips: {
      fr: "Métro ligne 2 station Lujiazui, sortie 6.",
      en: "Metro line 2 to Lujiazui, exit 6.",
      zh: "地铁2号线陆家嘴站,6号出口。",
    },
    openingHours: {
      fr: "10h-21h, derniere montée 20h15.",
      en: "10am-9pm, last lift 8:15pm.",
      zh: "10:00-21:00,最后入场20:15。",
    },
    pricing: {
      fr: "180 CNY (étage 118). Réservation conseillée.",
      en: "180 CNY (floor 118). Booking recommended.",
      zh: "180元(118层)。建议预约。",
    },
    rating: 4.5,
    reviewCount: 2360,
    badges: ["great-for-photos", "rainy-day", "sunset-spot"],
    coverWikiTitle: "Shanghai Tower",
    immersion: {
      whyGo: [
        {
          fr: "Comprendre l'échelle démesurée de Shanghai d'un seul regard.",
          en: "Grasp Shanghai's staggering scale in a single glance.",
          zh: "一眼读懂上海惊人的尺度。",
        },
        {
          fr: "L'ascenseur le plus rapide du monde : une attraction en soi.",
          en: "The world's fastest elevator: an attraction in itself.",
          zh: "世界最快电梯,本身即一景。",
        },
      ],
      avoid: [
        {
          fr: "Y monter un jour de brume : la vue se réduit à un mur blanc.",
          en: "Going up on a hazy day, when the view becomes a white wall.",
          zh: "雾霾天登顶,视野只剩白墙。",
        },
      ],
      localTip: {
        fr: "Visez l'heure bleue : montez 45 min avant le coucher pour voir le jour et la nuit.",
        en: "Aim for the blue hour: go up 45 min before sunset to catch both day and night.",
        zh: "瞄准蓝调时刻:日落前45分钟登顶,昼夜兼得。",
      },
      idealMoment: {
        fr: "Après une pluie : l'air lave offre la meilleure visibilité.",
        en: "After rain: the washed air gives the best visibility.",
        zh: "雨后:洗净的空气带来最佳能见度。",
      },
      ambiance: {
        fr: "Silence feutre, vitres immenses, ville réduite à une maquette.",
        en: "Hushed silence, immense glass, the city shrunk to a model.",
        zh: "静谧、巨幅玻璃、城市缩成模型。",
      },
      perfectFor: [
        { fr: "Familles", en: "Families", zh: "家庭" },
        {
          fr: "Voyageurs un jour de pluie",
          en: "Travellers on a rainy day",
          zh: "雨天出行者",
        },
      ],
    },
    warnings: [
      {
        fr: "Vérifiez la qualité de l'air le jour même : un pic de pollution gâche la vue.",
        en: "Check air quality on the day: a pollution spike ruins the view.",
        zh: "当天查看空气质量,污染高峰会毁掉视野。",
      },
    ],
    reviews: [
      {
        id: "tower-r1",
        author: "Sinora",
        rating: 5,
        highlight: {
          fr: "Vertigineux, surtout à l'heure bleue.",
          en: "Dizzying, especially at the blue hour.",
          zh: "令人目眩,蓝调时刻尤甚。",
        },
        body: {
          fr: "Monter en fin de journée permet de voir la ville passer du jour à la nuit en une demi-heure. Magique.",
          en: "Going up late afternoon lets you watch the city shift from day to night in half an hour. Magical.",
          zh: "傍晚登顶,可在半小时内看城市由昼入夜。神奇。",
        },
        crowdInsight: {
          fr: "File d'attente la plus courte juste à l'ouverture.",
          en: "Shortest queue right at opening.",
          zh: "开门即到,排队最短。",
        },
        visitedSeason: "hiver",
      },
    ],
    relatedActivities: ["the-bund-night-stroll"],
    nearbySpots: ["shanghai-tower"],
    recommendedForNiches: ["photography"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "yu-garden-classical-morning",
    title: {
      fr: "Matinée classique au jardin Yu",
      en: "Classical morning in Yu Garden",
      zh: "豫园古典晨游",
    },
    summary: {
      fr: "Rocailles, pavillons et bassins d'un jardin lettre Ming au cœur de la vieille ville.",
      en: "Rockeries, pavilions and ponds of a Ming literati garden in the old town.",
      zh: "老城厢中明代文人园林的假山、亭台与池塘。",
    },
    longDescription: {
      fr: "Aménagé au XVIe siècle par un haut fonctionnaire pour ses parents, le jardin Yu condense l'art paysager du Sud : rocailles de pierre de lac, galeries en zigzag, fenêtres ajourées encadrant chaque scène. Tôt le matin, avant les groupes, le murmure de l'eau et le chant des oiseaux rendent au lieu sa vocation première : un refuge de contemplation au milieu de la ville.",
      en: "Laid out in the 16th century by a senior official for his parents, Yu Garden distils the landscape art of the south: lake-stone rockeries, zigzag galleries, latticed windows framing each scene. Early in the morning, before the groups, the murmur of water and birdsong restore the garden's first purpose: a refuge of contemplation amid the city.",
      zh: "豫园由一位高官于16世纪为父母营建,凝练了江南造园之艺:湖石假山、曲廊、框景漏窗。清晨,在旅行团之前,水声与鸟鸣让此地回归本意:城中静观的居所。",
    },
    citySlug: "shanghai",
    district: { fr: "Huangpu (vieille ville)", en: "Huangpu (old town)", zh: "黄浦区(老城厢)" },
    coordinates: { lat: 31.2271, lng: 121.4922 },
    category: "park",
    subCategory: {
      fr: "Jardin classique",
      en: "Classical garden",
      zh: "古典园林",
    },
    difficulty: "easy",
    budget: "low",
    duration: { minMinutes: 60, maxMinutes: 120 },
    bestTime: ["morning"],
    recommendedSeasons: ["printemps", "automne"],
    crowd: "busy",
    touristLevel: "touristy",
    localAuthenticity: 45,
    setting: "outdoor",
    weatherSensitivity: "moderate",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: false,
      notes: {
        fr: "Seuils de pierre et passages étroits fréquents.",
        en: "Frequent stone sills and narrow passages.",
        zh: "石槛与窄道频繁。",
      },
    },
    transportTips: {
      fr: "Métro ligne 10 station Yuyuan Garden, sortie 1.",
      en: "Metro line 10 to Yuyuan Garden, exit 1.",
      zh: "地铁10号线豫园站,1号出口。",
    },
    openingHours: {
      fr: "9h-16h30 (ferme le lundi).",
      en: "9am-4:30pm (closed Mondays).",
      zh: "9:00-16:30(周一闭园)。",
    },
    pricing: {
      fr: "40 CNY (avril-juin, septembre-novembre), 30 CNY le reste de l'année.",
      en: "40 CNY (Apr-Jun, Sep-Nov), 30 CNY rest of the year.",
      zh: "40元(4-6月、9-11月),其余月份30元。",
    },
    rating: 4.3,
    reviewCount: 1880,
    badges: ["rainy-day", "great-for-photos"],
    coverWikiTitle: "Yu Garden",
    immersion: {
      whyGo: [
        {
          fr: "Un chef-d'œuvre de jardin lettre, rare au cœur d'une mégapole.",
          en: "A masterpiece of literati garden, rare in the heart of a megacity.",
          zh: "巨型都市中心罕见的文人园林杰作。",
        },
        {
          fr: "Le bazar voisin prolonge la visite par ses échoppes traditionnelles.",
          en: "The neighbouring bazaar extends the visit with traditional stalls.",
          zh: "邻近的城隍庙市集以传统店铺延续游览。",
        },
      ],
      avoid: [
        {
          fr: "L'après-midi de week-end : les galeries deviennent un goulot d'étranglement.",
          en: "Weekend afternoons, when the galleries become a bottleneck.",
          zh: "周末下午,曲廊成为瓶颈。",
        },
      ],
      localTip: {
        fr: "Entrez dès l'ouverture ; le mur du dragon, au fond, est presque desert à 9h.",
        en: "Enter at opening; the dragon wall at the back is almost empty at 9am.",
        zh: "开园即入,后部龙墙9点几乎无人。",
      },
      idealMoment: {
        fr: "Un matin de pluie fine, quand la pierre brille et que la foule s'éclaircit.",
        en: "A drizzly morning, when stone glistens and the crowd thins.",
        zh: "细雨的清晨,石面发亮,人潮稀疏。",
      },
      ambiance: {
        fr: "Eau qui ruisselle, toit retroussé, parfum de bois ancien.",
        en: "Trickling water, upturned eaves, the scent of old wood.",
        zh: "流水、翘檐、旧木清香。",
      },
      perfectFor: [
        {
          fr: "Amateurs d'architecture",
          en: "Architecture lovers",
          zh: "建筑爱好者",
        },
        { fr: "Visiteurs un jour de pluie", en: "Rainy-day visitors", zh: "雨天访客" },
      ],
    },
    reviews: [
      {
        id: "yu-r1",
        author: "Sinora",
        rating: 4,
        highlight: {
          fr: "Splendide tôt, éprouvant tard.",
          en: "Splendid early, exhausting late.",
          zh: "早到惊艳,晚到疲惫。",
        },
        body: {
          fr: "À 9h, le jardin tient toutes ses promesses. À midi, on avance au pas dans les galeries. Venez tôt, c'est non négociable.",
          en: "At 9am the garden delivers everything. By noon you shuffle through the galleries. Come early, non-negotiable.",
          zh: "9点,园林兑现一切承诺。中午,只能在曲廊里挪步。务必早到。",
        },
        crowdInsight: {
          fr: "Les groupes arrivent en masse vers 10h30.",
          en: "Tour groups pour in around 10:30am.",
          zh: "旅行团约10:30大批涌入。",
        },
        visitedSeason: "printemps",
      },
    ],
    relatedActivities: ["the-bund-night-stroll"],
    nearbySpots: ["yu-garden"],
    recommendedForNiches: ["calm", "photography"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "tianzifang-art-lanes",
    title: {
      fr: "Ruelles créatives de Tianzifang",
      en: "Creative lanes of Tianzifang",
      zh: "田子坊创意里弄",
    },
    summary: {
      fr: "Un dédale de shikumen reconvertis en ateliers, boutiques et cafés minuscules.",
      en: "A maze of shikumen turned into studios, boutiques and tiny cafes.",
      zh: "石库门改建成的工作室、小店与微型咖啡馆迷宫。",
    },
    longDescription: {
      fr: "Tianzifang occupe un îlot de shikumen, ces maisons de brique à portail de pierre typiques du vieux Shanghai. Les ruelles, larges de deux mètres, regorgent d'ateliers d'artistes, de boutiques de créateurs, de cafés grands comme un mouchoir. On s'y perd volontiers une heure ou deux, le nez en l'air, entre une échoppe de thé et une galerie de photo.",
      en: "Tianzifang occupies a block of shikumen, the stone-gated brick houses typical of old Shanghai. The two-metre-wide lanes brim with artists' studios, designer shops and cafes the size of a handkerchief. You happily get lost for an hour or two, looking up, between a tea stall and a photo gallery.",
      zh: "田子坊占据一片石库门街区,那是老上海典型的石门砖房。两米宽的里弄挤满艺术家工作室、设计师小店与巴掌大的咖啡馆。你乐于在此迷失一两个钟头,仰头穿行于茶摊与影廊之间。",
    },
    citySlug: "shanghai",
    district: { fr: "Huangpu (Tianzifang)", en: "Huangpu (Tianzifang)", zh: "黄浦区(田子坊)" },
    coordinates: { lat: 31.2106, lng: 121.4675 },
    category: "historic-quarter",
    subCategory: {
      fr: "Îlot d'artistes",
      en: "Artists' block",
      zh: "艺术里弄",
    },
    difficulty: "easy",
    budget: "free",
    duration: { minMinutes: 60, maxMinutes: 150 },
    bestTime: ["afternoon"],
    recommendedSeasons: ["printemps", "automne", "hiver"],
    crowd: "busy",
    touristLevel: "touristy",
    localAuthenticity: 40,
    setting: "outdoor",
    weatherSensitivity: "moderate",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: false,
    accessibility: {
      wheelchairAccessible: false,
      notes: {
        fr: "Ruelles très étroites et fréquentées, difficiles en fauteuil.",
        en: "Very narrow, busy lanes, hard for wheelchairs.",
        zh: "里弄极窄且拥挤,轮椅通行困难。",
      },
    },
    transportTips: {
      fr: "Métro ligne 9 station Dapuqiao, sortie 1.",
      en: "Metro line 9 to Dapuqiao, exit 1.",
      zh: "地铁9号线打浦桥站,1号出口。",
    },
    openingHours: {
      fr: "Ruelles accessibles en permanence ; boutiques 10h-22h.",
      en: "Lanes open at all times; shops 10am-10pm.",
      zh: "里弄全天可入;店铺10:00-22:00。",
    },
    pricing: { fr: "Gratuit.", en: "Free.", zh: "免费。" },
    rating: 4.2,
    reviewCount: 1450,
    badges: ["great-for-photos"],
    coverWikiTitle: "Tianzifang",
    immersion: {
      whyGo: [
        {
          fr: "Voir les shikumen vivre encore, sauvés de la démolition par l'art.",
          en: "See the shikumen still alive, saved from demolition by art.",
          zh: "看见石库门仍在生活,因艺术而免于拆除。",
        },
        {
          fr: "Une concentration unique de petites boutiques de créateurs.",
          en: "A unique concentration of small designer shops.",
          zh: "罕见密集的设计师小店。",
        },
      ],
      avoid: [
        {
          fr: "Y aller pour acheter du souvenir : beaucoup d'échoppes sont devenues génériques.",
          en: "Going to buy souvenirs: many stalls have turned generic.",
          zh: "为买纪念品而去:不少店铺已趋同质化。",
        },
      ],
      localTip: {
        fr: "Levez les yeux : les étages supérieurs cachent les ateliers les plus authentiques.",
        en: "Look up: the upper floors hide the most authentic studios.",
        zh: "抬头看:楼上藏着最地道的工作室。",
      },
      idealMoment: {
        fr: "En semaine, milieu d'après-midi, quand les ruelles respirent.",
        en: "On a weekday mid-afternoon, when the lanes breathe.",
        zh: "工作日午后,里弄得以喘息。",
      },
      ambiance: {
        fr: "Brique humide, musique de café, linge aux fenêtres.",
        en: "Damp brick, cafe music, laundry at the windows.",
        zh: "湿砖、咖啡馆音乐、窗前晾衣。",
      },
      perfectFor: [
        { fr: "Curieux de design", en: "Design-curious travellers", zh: "对设计好奇者" },
        { fr: "Photographes de rue", en: "Street photographers", zh: "街头摄影师" },
      ],
    },
    reviews: [
      {
        id: "tianzifang-r1",
        author: "Sinora",
        rating: 4,
        highlight: {
          fr: "Charmant si l'on prend les ruelles à contre-courant.",
          en: "Charming if you take the lanes against the flow.",
          zh: "若逆人流而行,别有韵味。",
        },
        body: {
          fr: "Les boutiques se ressemblent un peu, mais l'architecture et les ateliers d'étage rattrapent tout.",
          en: "The shops look a bit alike, but the architecture and upper-floor studios redeem it all.",
          zh: "店铺略显雷同,但建筑与楼上工作室挽回一切。",
        },
        visitedSeason: "automne",
      },
    ],
    relatedActivities: ["french-concession-cafe-walk"],
    nearbySpots: ["tianzifang"],
    recommendedForNiches: ["photography"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "french-concession-cafe-walk",
    title: {
      fr: "Balade café dans l'ancienne concession française",
      en: "Cafe walk through the French Concession",
      zh: "法租界咖啡漫步",
    },
    summary: {
      fr: "Platanes, villas Art déco et torréfacteurs pointus dans le Shanghai le plus élégant.",
      en: "Plane trees, Art deco villas and sharp roasters in Shanghai's most elegant quarter.",
      zh: "梧桐、装饰艺术洋房与精品咖啡,漫步上海最优雅的街区。",
    },
    longDescription: {
      fr: "L'ancienne concession française à garde ses avenues ombragees de platanes et ses villas des années 1920. Le quartier est aujourd'hui celui des torréfacteurs indépendants, des librairies et des boutiques discrètes. La balade n'a pas de programme : on suit une rue pour ses façades, on s'arrête pour un café, on repart au gré des terrasses. Le Shanghai que l'on adopté.",
      en: "The former French Concession has kept its plane-shaded avenues and 1920s villas. The quarter is now the home of independent roasters, bookshops and quiet boutiques. The walk has no programme: you follow a street for its facades, stop for a coffee, set off again as terraces appear. The Shanghai you adopt.",
      zh: "旧法租界保留了梧桐成荫的大道与1920年代洋房。如今这一带是独立咖啡烘焙、书店与低调小店之地。漫步无需计划:为某条街的外墙而走,为一杯咖啡停下,随露天座位再出发。这是会让你想留下的上海。",
    },
    citySlug: "shanghai",
    district: { fr: "Xuhui / Huangpu", en: "Xuhui / Huangpu", zh: "徐汇 / 黄浦" },
    coordinates: { lat: 31.2123, lng: 121.4546 },
    category: "cafe",
    subCategory: {
      fr: "Balade de quartier",
      en: "Neighbourhood walk",
      zh: "街区漫步",
    },
    difficulty: "easy",
    budget: "moderate",
    duration: { minMinutes: 90, maxMinutes: 210 },
    bestTime: ["morning", "afternoon"],
    recommendedSeasons: ["printemps", "automne"],
    crowd: "moderate",
    touristLevel: "mixed",
    localAuthenticity: 68,
    setting: "outdoor",
    weatherSensitivity: "moderate",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: false,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Trottoirs larges ; quelques racines de platanes soulevent le pavé.",
        en: "Wide pavements; some plane-tree roots lift the paving.",
        zh: "人行道宽阔;部分梧桐树根拱起路面。",
      },
    },
    transportTips: {
      fr: "Métro ligne 1, 10 ou 12 station South Shaanxi Road, point de départ idéal.",
      en: "Metro line 1, 10 or 12 to South Shaanxi Road, an ideal starting point.",
      zh: "地铁1、10或12号线陕西南路站,理想起点。",
    },
    openingHours: {
      fr: "Rues accessibles en permanence ; cafés 8h-20h en moyenne.",
      en: "Streets open at all times; cafes typically 8am-8pm.",
      zh: "街道全天可入;咖啡馆通常8:00-20:00。",
    },
    pricing: {
      fr: "Balade gratuite ; comptez 30-50 CNY par café de spécialité.",
      en: "Free walk; budget 30-50 CNY per specialty coffee.",
      zh: "漫步免费;每杯精品咖啡约30-50元。",
    },
    rating: 4.7,
    reviewCount: 1130,
    badges: ["local-favorite", "hidden-gem"],
    coverImageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Wukang_Road,_Shanghai,_May_2016.JPG",
    coverImageAttribution:
      "https://commons.wikimedia.org/wiki/File:Wukang_Road,_Shanghai,_May_2016.JPG",
    coverWikiTitle: "Wukang Mansion",
    immersion: {
      whyGo: [
        {
          fr: "Le quartier le plus agréable de Shanghai pour marcher sans but.",
          en: "Shanghai's most pleasant quarter for aimless walking.",
          zh: "上海最适合无目的漫步的街区。",
        },
        {
          fr: "Une scène café parmi les plus pointues d'Asie.",
          en: "One of Asia's sharpest specialty coffee scenes.",
          zh: "亚洲最讲究的咖啡场景之一。",
        },
      ],
      localTip: {
        fr: "Wukang Road et ses villas valent un détour ; arrivez avant 10h pour la photo sans foule.",
        en: "Wukang Road and its villas are worth a detour; arrive before 10am for a crowd-free photo.",
        zh: "武康路及其洋房值得绕行;10点前到可避开人群拍照。",
      },
      idealMoment: {
        fr: "Un matin d'automne, quand les platanes virent au cuivre.",
        en: "An autumn morning, when the plane trees turn copper.",
        zh: "秋日清晨,梧桐转为铜色。",
      },
      ambiance: {
        fr: "Ombre mouvante des platanes, machine à expresso, cloche de vélo.",
        en: "The shifting shade of plane trees, an espresso machine, a bicycle bell.",
        zh: "梧桐移动的树影、意式咖啡机、自行车铃。",
      },
      perfectFor: [
        { fr: "Amateurs de café", en: "Coffee lovers", zh: "咖啡爱好者" },
        { fr: "Flâneurs", en: "Aimless wanderers", zh: "漫游者" },
      ],
    },
    reviews: [
      {
        id: "concession-r1",
        author: "Sinora",
        rating: 5,
        highlight: {
          fr: "Notre quartier préféré de tout le voyage.",
          en: "Our favourite quarter of the whole trip.",
          zh: "整趟旅程中我们最爱的街区。",
        },
        body: {
          fr: "Aucun monument, aucune file. Juste des rues parfaites à arpenter, un café à la main.",
          en: "No monument, no queue. Just perfect streets to pace, coffee in hand.",
          zh: "没有景点,没有排队。只有适合手握咖啡踱步的完美街道。",
        },
        visitedSeason: "automne",
      },
    ],
    relatedActivities: ["tianzifang-art-lanes"],
    nearbySpots: ["french-concession"],
    recommendedForNiches: ["calm", "food-hunter"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "huangpu-river-cruise",
    title: {
      fr: "Croisière sur la rivière Huangpu",
      en: "Huangpu River cruise",
      zh: "黄浦江游船",
    },
    summary: {
      fr: "Le Bund et Pudong défilent de l'eau, dans le ballet des cargos illuminés.",
      en: "The Bund and Pudong drift past from the water, amid a ballet of lit-up freighters.",
      zh: "从水上看外滩与浦东掠过,穿行于灯火货轮之间。",
    },
    longDescription: {
      fr: "La croisière de 45 minutes descend la Huangpu entre les deux rives mythiques de Shanghai. Depuis le pont, le Bund déroule ses façades éclairées tandis que Pudong dresse sa forêt de tours. Cargos, barges et bateaux-mouches se croisent dans un trafic fluvial dense : on saisit ici que Shanghai reste, avant tout, un grand port.",
      en: "The 45-minute cruise runs down the Huangpu between Shanghai's two mythical banks. From the deck, the Bund unrolls its lit facades while Pudong raises its forest of towers. Freighters, barges and tour boats cross in dense river traffic: here you grasp that Shanghai remains, above all, a great port.",
      zh: "45分钟的游船沿黄浦江而下,穿行于上海两岸传奇之间。从甲板上看,外滩展开点亮的外墙,浦东竖起塔楼之林。货轮、驳船与游船在繁忙水道中交错:在此你会明白,上海首先是一座大港。",
    },
    citySlug: "shanghai",
    district: { fr: "Huangpu (embarcadère)", en: "Huangpu (pier)", zh: "黄浦区(码头)" },
    coordinates: { lat: 31.2433, lng: 121.4936 },
    category: "cruise",
    subCategory: {
      fr: "Croisière urbaine",
      en: "Urban cruise",
      zh: "城市游船",
    },
    difficulty: "none",
    budget: "moderate",
    duration: { minMinutes: 45, maxMinutes: 60 },
    bestTime: ["evening", "night"],
    recommendedSeasons: ["printemps", "ete", "automne"],
    crowd: "busy",
    touristLevel: "touristy",
    localAuthenticity: 30,
    setting: "outdoor",
    weatherSensitivity: "moderate",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Ponts accessibles sur la plupart des bateaux ; embarcadère de plain-pied.",
        en: "Accessible decks on most boats; step-free pier.",
        zh: "多数游船甲板无障碍;码头平进。",
      },
    },
    transportTips: {
      fr: "Embarcadères le long du Bund ; métro ligne 2 station East Nanjing Road.",
      en: "Piers along the Bund; metro line 2 to East Nanjing Road.",
      zh: "外滩沿线码头;地铁2号线南京东路站。",
    },
    openingHours: {
      fr: "Départs 16h-21h30 environ, toutes les 30-45 min.",
      en: "Departures roughly 4pm-9:30pm, every 30-45 min.",
      zh: "约16:00-21:30发船,每30-45分钟一班。",
    },
    pricing: {
      fr: "120-150 CNY selon l'horaire ; tarif de nuit plus élève.",
      en: "120-150 CNY depending on time; night fare higher.",
      zh: "120-150元视时段而定;夜航更贵。",
    },
    rating: 4.0,
    reviewCount: 1980,
    badges: ["night-owl", "great-for-photos"],
    coverImageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Huangpu_River_Boat_(38852714630).jpg",
    coverImageAttribution:
      "https://commons.wikimedia.org/wiki/File:Huangpu_River_Boat_(38852714630).jpg",
    coverWikiTitle: "Huangpu River",
    immersion: {
      whyGo: [
        {
          fr: "Voir les deux rives de Shanghai dans le même cadre, depuis l'eau.",
          en: "See both Shanghai banks in the same frame, from the water.",
          zh: "从水上将上海两岸纳入同一画面。",
        },
        {
          fr: "Sentir l'intensité portuaire que la rive caché.",
          en: "Feel the port intensity that the bank hides.",
          zh: "感受岸上看不见的港口强度。",
        },
      ],
      avoid: [
        {
          fr: "Les bateaux à karaoke embarque : choisissez une compagnie sobre.",
          en: "Boats with onboard karaoke: pick a low-key operator.",
          zh: "船上设卡拉OK的游船:选择安静的运营商。",
        },
      ],
      localTip: {
        fr: "Le premier départ après la tombée de la nuit offre le meilleur compromis lumière / foule.",
        en: "The first departure after nightfall offers the best light-to-crowd balance.",
        zh: "天黑后首班船,在光线与人流间最为平衡。",
      },
      idealMoment: {
        fr: "Juste après le coucher du soleil, quand les façades viennent de s'allumer.",
        en: "Just after sunset, when the facades have just lit up.",
        zh: "日落后不久,外墙刚刚点亮。",
      },
      ambiance: {
        fr: "Vibration du moteur, reflets brises, klaxon des cargos.",
        en: "Engine hum, broken reflections, freighter horns.",
        zh: "引擎震动、破碎倒影、货轮鸣笛。",
      },
      perfectFor: [
        { fr: "Familles", en: "Families", zh: "家庭" },
        { fr: "Première visite", en: "First-time visitors", zh: "首次到访者" },
      ],
    },
    reviews: [
      {
        id: "huangpu-r1",
        author: "Sinora",
        rating: 4,
        highlight: {
          fr: "Touristique, mais la vue depuis l'eau vaut le billet.",
          en: "Touristy, but the view from the water is worth the ticket.",
          zh: "略显游客化,但水上视角值回票价。",
        },
        body: {
          fr: "On a pris le premier départ de nuit : moins de monde sur le pont, et les façades fraîchement illuminées.",
          en: "We took the first night departure: fewer people on deck, facades freshly lit.",
          zh: "我们乘了首班夜航:甲板上人少,外墙灯光初上。",
        },
        crowdInsight: {
          fr: "Les départs de 20h-21h sont les plus chargés.",
          en: "The 8pm-9pm departures are the most crowded.",
          zh: "20:00-21:00的班次最为拥挤。",
        },
        visitedSeason: "ete",
      },
    ],
    relatedActivities: ["the-bund-night-stroll", "shanghai-tower-sky-deck"],
    recommendedForNiches: ["photography"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },
];
