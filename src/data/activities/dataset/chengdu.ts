import type { Activity } from "../types";

// ============================================================================
// Activites - Chengdu (citySlug: "chengdu")
// ============================================================================

export const chengduActivities: Activity[] = [
  {
    slug: "panda-base-morning",
    title: {
      fr: "Matinée avec les pandas géants",
      en: "Morning with the giant pandas",
      zh: "大熊猫基地晨访",
    },
    summary: {
      fr: "L'heure du petit-déjeuner des pandas, quand la base est la plus animée.",
      en: "The pandas' breakfast hour, when the base is at its liveliest.",
      zh: "大熊猫的早餐时刻,基地最热闹之时。",
    },
    longDescription: {
      fr: "La base de recherche de Chengdu élève plus de cent pandas géants dans un parc de bambous et de brume. Tôt le matin, avant la chaleur, les animaux sortent manger : c'est le seul créneau où ils sont réellement actifs, grimpant, roulant, croquant leurs pousses. Des enclos de pandas roux complètent la visite. Une expérience tendre, emblématique du Sichuan.",
      en: "Chengdu's research base raises over a hundred giant pandas in a park of bamboo and mist. Early in the morning, before the heat, the animals come out to eat: the only window when they are truly active, climbing, rolling, crunching their shoots. Red panda enclosures round out the visit. A tender experience, emblematic of Sichuan.",
      zh: "成都大熊猫繁育研究基地在竹林与薄雾的园区中养育上百只大熊猫。清晨,趁天未热,熊猫外出进食:这是它们真正活跃的唯一时段,攀爬、打滚、啃食竹笋。小熊猫园区为游览补全。这是温柔而具四川代表性的体验。",
    },
    citySlug: "chengdu",
    district: { fr: "District de Chenghua", en: "Chenghua District", zh: "成华区" },
    coordinates: { lat: 30.7333, lng: 104.1471 },
    category: "iconic",
    subCategory: {
      fr: "Faune emblématique",
      en: "Iconic wildlife",
      zh: "标志性野生动物",
    },
    difficulty: "easy",
    budget: "low",
    duration: { minMinutes: 150, maxMinutes: 240 },
    bestTime: ["morning"],
    recommendedSeasons: ["printemps", "automne"],
    crowd: "packed",
    touristLevel: "iconic",
    localAuthenticity: 35,
    setting: "outdoor",
    weatherSensitivity: "moderate",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Allées pavées accessibles ; navettes électriques entre les enclos.",
        en: "Accessible paved paths; electric shuttles between enclosures.",
        zh: "铺装步道无障碍;园区电瓶车往返各馆。",
      },
    },
    transportTips: {
      fr: "Métro ligne 3 station Panda Avenue, puis navette dédiée.",
      en: "Metro line 3 to Panda Avenue, then the dedicated shuttle.",
      zh: "地铁3号线熊猫大道站,转乘专线接驳车。",
    },
    openingHours: {
      fr: "7h30-18h ; les pandas mangent surtout entre 8h30 et 10h.",
      en: "7:30am-6pm; pandas mostly eat between 8:30am and 10am.",
      zh: "7:30-18:00;熊猫主要在8:30至10:00进食。",
    },
    pricing: { fr: "55 CNY.", en: "55 CNY.", zh: "55元。" },
    rating: 4.6,
    reviewCount: 3120,
    badges: ["must-see", "family-pick", "great-for-photos"],
    coverWikiTitle: "Giant panda",
    immersion: {
      whyGo: [
        {
          fr: "Voir des pandas réellement actifs, ce qui n'arrive qu'au petit matin.",
          en: "See pandas genuinely active, which only happens early.",
          zh: "看见真正活跃的熊猫,只发生在清晨。",
        },
        {
          fr: "Un programme de conservation sérieux, pas un simple zoo.",
          en: "A serious conservation programme, not just a zoo.",
          zh: "严肃的保育项目,而非普通动物园。",
        },
      ],
      avoid: [
        {
          fr: "Arriver l'après-midi : les pandas dorment alors à l'abri de la chaleur.",
          en: "Arriving in the afternoon, when pandas sleep away the heat.",
          zh: "下午抵达:熊猫此时避暑而眠。",
        },
      ],
      localTip: {
        fr: "Filez d'abord aux enclos des bébés pandas, les plus prises ; le reste se visite ensuite au calme.",
        en: "Head first to the cub enclosures, the most sought-after; the rest follows calmly.",
        zh: "先去最抢手的幼仔馆,其余可从容游览。",
      },
      idealMoment: {
        fr: "À l'ouverture, dans la brume matinale typique du bassin du Sichuan.",
        en: "At opening, in the morning mist typical of the Sichuan basin.",
        zh: "开园时分,四川盆地特有的晨雾中。",
      },
      ambiance: {
        fr: "Bambou humide, craquement des pousses, rires des enfants.",
        en: "Damp bamboo, the crunch of shoots, children laughing.",
        zh: "湿润竹林、竹笋脆响、孩童笑声。",
      },
      perfectFor: [
        { fr: "Familles", en: "Families", zh: "家庭" },
        {
          fr: "Amoureux des animaux",
          en: "Animal lovers",
          zh: "动物爱好者",
        },
      ],
    },
    warnings: [
      {
        fr: "Réservez en ligne : la billetterie sur place ferme une fois le quota atteint.",
        en: "Book online: on-site ticketing closes once the quota is reached.",
        zh: "在线预约:现场售票在额满后关闭。",
      },
    ],
    reviews: [
      {
        id: "panda-r1",
        author: "Sinora",
        rating: 5,
        highlight: {
          fr: "Allez-y tôt, ou n'y allez pas.",
          en: "Go early, or do not go.",
          zh: "要么早到,要么别去。",
        },
        body: {
          fr: "À 8h30 les pandas grimpaient et jouaient. Le groupe arrive à 11h n'a vu que des boules de poils endormies.",
          en: "At 8:30am the pandas were climbing and playing. The group arriving at 11am saw only sleeping fluff balls.",
          zh: "8:30,熊猫在攀爬玩耍。11点才到的旅行团只看见睡成一团的毛球。",
        },
        crowdInsight: {
          fr: "L'allée centrale saturé des 9h30 ; les enclos périphériques restent calmes.",
          en: "The central path is jammed by 9:30am; peripheral enclosures stay calm.",
          zh: "中央步道9:30即拥堵;外围馆区仍清静。",
        },
        visitedSeason: "printemps",
      },
    ],
    relatedActivities: ["jinli-ancient-street"],
    nearbySpots: ["dujiangyan-pandas"],
    recommendedForNiches: ["nature", "photography"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "peoples-park-tea-house",
    title: {
      fr: "Après-midi à la maison de thé du parc du Peuple",
      en: "Tea house afternoon in People's Park",
      zh: "人民公园茶馆午后",
    },
    summary: {
      fr: "Fauteuils en bambou, thé qui infuse et nettoyage d'oreilles : le Chengdu éternel.",
      en: "Bamboo chairs, steeping tea and ear-cleaning: timeless Chengdu.",
      zh: "竹椅、慢泡的茶与采耳:不变的成都。",
    },
    longDescription: {
      fr: "La maison de thé Heming, au bord du lac du parc du Peuple, incarne l'art de vivre du Sichuan. On s'y installe dans un fauteuil de bambou, on commande un verre de thé au jasmin sans cesse rerempli d'eau bouillante, et on regarde Chengdu passer : joueurs de mahjong, diseurs de bonne aventure, spécialistes du nettoyage d'oreilles au diapason. Le temps ralentit pour de bon.",
      en: "The Heming tea house, by the lake in People's Park, embodies the Sichuan art of living. You settle into a bamboo chair, order a glass of jasmine tea endlessly refilled with boiling water, and watch Chengdu drift by: mahjong players, fortune tellers, ear-cleaning specialists with their tuning forks. Time slows down for real.",
      zh: "人民公园湖畔的鹤鸣茶社体现了四川的生活之道。坐进竹椅,点一杯不断续上沸水的茉莉花茶,看成都缓缓流过:打麻将的人、算命先生、手持音叉的采耳师。时间真正慢了下来。",
    },
    citySlug: "chengdu",
    district: { fr: "Qingyang", en: "Qingyang", zh: "青羊区" },
    coordinates: { lat: 30.6663, lng: 104.0586 },
    category: "tea-house",
    subCategory: {
      fr: "Maison de thé traditionnelle",
      en: "Traditional tea house",
      zh: "传统茶馆",
    },
    difficulty: "none",
    budget: "low",
    duration: { minMinutes: 60, maxMinutes: 180 },
    bestTime: ["afternoon"],
    recommendedSeasons: ["printemps", "ete", "automne"],
    crowd: "moderate",
    touristLevel: "mixed",
    localAuthenticity: 88,
    setting: "outdoor",
    weatherSensitivity: "low",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Allées de parc planes ; terrasse de thé de plain-pied.",
        en: "Flat park paths; step-free tea terrace.",
        zh: "公园步道平整;茶座平地相连。",
      },
    },
    transportTips: {
      fr: "Métro ligne 2 station People's Park, sortie C.",
      en: "Metro line 2 to People's Park, exit C.",
      zh: "地铁2号线人民公园站,C出口。",
    },
    openingHours: {
      fr: "Maison de thé 8h-21h ; ambiance la plus douce l'après-midi.",
      en: "Tea house 8am-9pm; mellowest in the afternoon.",
      zh: "茶馆8:00-21:00;午后氛围最为悠然。",
    },
    pricing: {
      fr: "Thé 15-30 CNY le verre, eau chaude à volonté ; nettoyage d'oreilles 30-50 CNY.",
      en: "Tea 15-30 CNY a glass, free hot water refills; ear cleaning 30-50 CNY.",
      zh: "茶15-30元一杯,热水免费续;采耳30-50元。",
    },
    rating: 4.7,
    reviewCount: 1240,
    badges: ["local-favorite", "hidden-gem", "rainy-day"],
    coverImageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Teahouse_in_Peoples_Park_-_Chengdu,_China_-_DSC05371.jpg",
    coverImageAttribution:
      "https://commons.wikimedia.org/wiki/File:Teahouse_in_Peoples_Park_-_Chengdu,_China_-_DSC05371.jpg",
    coverWikiTitle: "People's Park, Chengdu",
    immersion: {
      whyGo: [
        {
          fr: "L'expérience la plus authentiquement chengduane qui soit.",
          en: "The most authentically Chengdu experience there is.",
          zh: "最地道的成都体验。",
        },
        {
          fr: "Une leçon de lenteur, rare et précieuse en voyage.",
          en: "A lesson in slowness, rare and precious while travelling.",
          zh: "一堂关于慢的课,旅途中难得而珍贵。",
        },
      ],
      localTip: {
        fr: "Levez la main pour rappeler le porteur d'eau chaude : votre verre se rerempli à l'infini.",
        en: "Raise a hand to call the hot-water carrier: your glass refills endlessly.",
        zh: "举手招呼掺茶师傅:茶杯可无限续水。",
      },
      idealMoment: {
        fr: "Un après-midi de semaine, quand les habitants prennent leurs aises.",
        en: "A weekday afternoon, when locals settle in at ease.",
        zh: "工作日午后,本地人悠然落座之时。",
      },
      ambiance: {
        fr: "Claquement des tuiles de mahjong, vapeur du thé, ombre des arbres.",
        en: "The clack of mahjong tiles, tea steam, the shade of trees.",
        zh: "麻将牌声、茶香蒸腾、树影。",
      },
      perfectFor: [
        {
          fr: "Voyageurs en quête de lenteur",
          en: "Travellers seeking slowness",
          zh: "寻求慢节奏的旅人",
        },
        { fr: "Voyageurs en solo", en: "Solo travellers", zh: "独自旅行者" },
      ],
    },
    reviews: [
      {
        id: "tea-r1",
        author: "Sinora",
        rating: 5,
        highlight: {
          fr: "Trois heures passées sans voir le temps filer.",
          en: "Three hours gone without noticing.",
          zh: "三小时不知不觉流逝。",
        },
        body: {
          fr: "On était venus pour une demi-heure. On est restes tout l'après-midi, à regarder Chengdu vivre autour du verre de thé.",
          en: "We came for half an hour. We stayed all afternoon, watching Chengdu live around the tea glass.",
          zh: "本想坐半小时。结果坐了整个下午,看成都围着茶杯生活。",
        },
        localTip: {
          fr: "Le nettoyage d'oreilles est étrange et délicieux : tentez-le au moins une fois.",
          en: "Ear cleaning is strange and delightful: try it at least once.",
          zh: "采耳奇妙而舒适:至少试一次。",
        },
        visitedSeason: "automne",
      },
    ],
    relatedActivities: ["wenshu-monastery-incense"],
    nearbySpots: ["peoples-park"],
    recommendedForNiches: ["calm"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "jinli-ancient-street",
    title: {
      fr: "Soirée sur la rue ancienne de Jinli",
      en: "Evening on Jinli Ancient Street",
      zh: "锦里古街夜晚",
    },
    summary: {
      fr: "Lanternes rouges, snacks du Sichuan et théâtre d'ombres près du temple de Wuhou.",
      en: "Red lanterns, Sichuan snacks and shadow puppetry beside the Wuhou Shrine.",
      zh: "武侯祠旁的红灯笼、四川小吃与皮影戏。",
    },
    longDescription: {
      fr: "Reconstituée dans le style des Han et des Song, la rue Jinli longe le temple de Wuhou, dédié aux héros des Trois Royaumes. La nuit, les lanternes rouges s'allument au-dessus des échoppes : tofu piqué, brochettes au poivre du Sichuan, sucre filé. Théâtre d'ombres et marionnettes animent les recoins. Touristique, oui, mais sincèrement festive.",
      en: "Rebuilt in Han and Song style, Jinli Street runs alongside the Wuhou Shrine, dedicated to the heroes of the Three Kingdoms. At night red lanterns glow above the stalls: spiced tofu, Sichuan-pepper skewers, spun sugar. Shadow puppetry and marionettes animate the corners. Touristy, yes, but sincerely festive.",
      zh: "以汉宋风格重建的锦里古街毗邻武侯祠,祠中供奉三国英雄。入夜后,红灯笼在摊位上方亮起:麻辣豆腐、花椒串烧、糖画。皮影与木偶为角落添趣。虽显游客化,却由衷热闹。",
    },
    citySlug: "chengdu",
    district: { fr: "Wuhou", en: "Wuhou", zh: "武侯区" },
    coordinates: { lat: 30.6464, lng: 104.0486 },
    category: "historic-quarter",
    subCategory: {
      fr: "Rue ancienne reconstituée",
      en: "Rebuilt heritage street",
      zh: "重建古街",
    },
    difficulty: "none",
    budget: "low",
    duration: { minMinutes: 60, maxMinutes: 120 },
    bestTime: ["evening", "night"],
    recommendedSeasons: ["printemps", "ete", "automne", "hiver"],
    crowd: "packed",
    touristLevel: "touristy",
    localAuthenticity: 40,
    setting: "outdoor",
    weatherSensitivity: "low",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: false,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Rue pavée plane ; très dense le soir.",
        en: "Flat paved street; very dense in the evening.",
        zh: "石板街平坦;夜间极为拥挤。",
      },
    },
    transportTips: {
      fr: "Métro ligne 3 station Gaoshengqiao, puis 10 min de marche.",
      en: "Metro line 3 to Gaoshengqiao, then a 10-min walk.",
      zh: "地铁3号线高升桥站,步行约10分钟。",
    },
    openingHours: {
      fr: "Rue accessible en permanence ; échoppes 10h-22h.",
      en: "Street open at all times; stalls 10am-10pm.",
      zh: "街道全天可入;摊位10:00-22:00。",
    },
    pricing: {
      fr: "Gratuit ; comptez 30-60 CNY de snacks.",
      en: "Free; budget 30-60 CNY for snacks.",
      zh: "免费;小吃约30-60元。",
    },
    rating: 4.1,
    reviewCount: 1670,
    badges: ["night-owl", "great-for-photos"],
    coverWikiTitle: "Jinli",
    immersion: {
      whyGo: [
        {
          fr: "Goûter une dizaine de snacks du Sichuan en une seule rue.",
          en: "Taste a dozen Sichuan snacks in a single street.",
          zh: "在一条街上尝遍十几样四川小吃。",
        },
        {
          fr: "Le décor de lanternes le soir est franchement photogénique.",
          en: "The lantern setting at night is genuinely photogenic.",
          zh: "夜晚的灯笼布景确实上镜。",
        },
      ],
      avoid: [
        {
          fr: "Y dîner vraiment : les portions sont des bouchées, pas des repas.",
          en: "Treating it as dinner: portions are bites, not meals.",
          zh: "把它当正餐:分量是小食,不是一顿饭。",
        },
      ],
      localTip: {
        fr: "Combinez avec le temple de Wuhou en fin d'après-midi avant que Jinli ne s'illumine.",
        en: "Pair it with the Wuhou Shrine late afternoon before Jinli lights up.",
        zh: "傍晚先游武侯祠,趁锦里尚未点灯。",
      },
      idealMoment: {
        fr: "Au crépuscule, à l'instant où les lanternes prennent le relais du jour.",
        en: "At dusk, the moment lanterns take over from daylight.",
        zh: "黄昏时分,灯笼接替天光的瞬间。",
      },
      ambiance: {
        fr: "Piment grillé, lanterne rouge, gong du théâtre d'ombres.",
        en: "Grilled chilli, red lanterns, the gong of shadow theatre.",
        zh: "烤辣椒、红灯笼、皮影戏锣声。",
      },
      perfectFor: [
        { fr: "Gourmands", en: "Foodies", zh: "美食爱好者" },
        { fr: "Familles", en: "Families", zh: "家庭" },
      ],
    },
    reviews: [
      {
        id: "jinli-r1",
        author: "Sinora",
        rating: 4,
        highlight: {
          fr: "Festif et gourmand, à prendre comme tel.",
          en: "Festive and tasty, taken for what it is.",
          zh: "热闹又美味,以其本色待之。",
        },
        body: {
          fr: "On y a grignoté une dizaine de choses sans jamais s'asseoir. Parfait en début de soirée, avant un vrai dîner.",
          en: "We nibbled a dozen things without ever sitting down. Perfect early evening, before a real dinner.",
          zh: "我们站着尝了十几样。作为正餐前的傍晚开场恰到好处。",
        },
        visitedSeason: "ete",
      },
    ],
    relatedActivities: ["panda-base-morning", "sichuan-hotpot-night"],
    nearbySpots: ["jinli-street"],
    recommendedForNiches: ["food-hunter"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "wenshu-monastery-incense",
    title: {
      fr: "Encens et calme au monastère de Wenshu",
      en: "Incense and calm at Wenshu Monastery",
      zh: "文殊院的香火与静谧",
    },
    summary: {
      fr: "Le plus beau temple bouddhiste de Chengdu, et son restaurant végétarien réputé.",
      en: "Chengdu's finest Buddhist temple, and its renowned vegetarian restaurant.",
      zh: "成都最美的佛寺,及其著名的素斋馆。",
    },
    longDescription: {
      fr: "Fondé sous les Tang, le monastère de Wenshu reste un lieu de culte vivant au cœur de Chengdu. Cours successives, halls de bois sombre, fumée d'encens en volutes : les fidèles s'y pressent sans que la spiritualité ne devienne spectacle. La maison de thé du jardin et le restaurant végétarien, l'un des plus réputés de la ville, prolongent la pause.",
      en: "Founded under the Tang, Wenshu Monastery remains a living place of worship in the heart of Chengdu. Successive courtyards, dark timber halls, curling incense smoke: the faithful gather without spirituality turning into spectacle. The garden tea house and the vegetarian restaurant, one of the city's most renowned, extend the pause.",
      zh: "文殊院始建于唐代,至今仍是成都市中心一处鲜活的礼佛之地。层层庭院、深色木殿、袅袅香烟:信众云集,而灵性未沦为表演。园中茶馆与全城知名的素斋馆延续这份停顿。",
    },
    citySlug: "chengdu",
    district: { fr: "Qingyang", en: "Qingyang", zh: "青羊区" },
    coordinates: { lat: 30.6802, lng: 104.0747 },
    category: "spiritual",
    subCategory: {
      fr: "Monastère bouddhiste",
      en: "Buddhist monastery",
      zh: "佛教寺院",
    },
    difficulty: "none",
    budget: "free",
    duration: { minMinutes: 60, maxMinutes: 120 },
    bestTime: ["morning", "afternoon"],
    recommendedSeasons: ["printemps", "automne", "hiver"],
    crowd: "moderate",
    touristLevel: "local",
    localAuthenticity: 85,
    setting: "mixed",
    weatherSensitivity: "low",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Cours de plain-pied ; quelques seuils de halls à franchir.",
        en: "Step-free courtyards; a few hall sills to cross.",
        zh: "庭院平地;少数殿门门槛需跨越。",
      },
    },
    transportTips: {
      fr: "Métro ligne 1 station Wenshu Monastery, sortie K.",
      en: "Metro line 1 to Wenshu Monastery, exit K.",
      zh: "地铁1号线文殊院站,K出口。",
    },
    openingHours: {
      fr: "8h-17h ; restaurant végétarien 11h-14h.",
      en: "8am-5pm; vegetarian restaurant 11am-2pm.",
      zh: "8:00-17:00;素斋馆11:00-14:00。",
    },
    pricing: {
      fr: "Entrée 5 CNY ; repas végétarien 30-60 CNY.",
      en: "Entry 5 CNY; vegetarian meal 30-60 CNY.",
      zh: "门票5元;素斋30-60元。",
    },
    rating: 4.6,
    reviewCount: 720,
    badges: ["local-favorite", "hidden-gem", "free-entry"],
    coverWikiTitle: "Wenshu Temple (Chengdu)",
    immersion: {
      whyGo: [
        {
          fr: "Un temple authentiquement vivant, pas un décor pour visiteurs.",
          en: "A genuinely living temple, not a backdrop for visitors.",
          zh: "一座真正鲜活的寺院,而非游客布景。",
        },
        {
          fr: "Le restaurant végétarien vaut à lui seul le détour.",
          en: "The vegetarian restaurant alone is worth the detour.",
          zh: "素斋馆本身便值得专程前往。",
        },
      ],
      localTip: {
        fr: "Déjeunez végétarien sur place avant 13h : après, les plats les plus prises manquent.",
        en: "Have the vegetarian lunch before 1pm: after that, the popular dishes run out.",
        zh: "13点前在此用素斋:之后热门菜式售罄。",
      },
      idealMoment: {
        fr: "Le matin de semaine, dans l'odeur d'encens et le silence des cours.",
        en: "A weekday morning, in incense and the silence of the courtyards.",
        zh: "工作日清晨,在香气与庭院的静默中。",
      },
      ambiance: {
        fr: "Volutes d'encens, bois sombre, murmure des prières.",
        en: "Curling incense, dark wood, the murmur of prayers.",
        zh: "缭绕香烟、深色木构、诵经低语。",
      },
      perfectFor: [
        {
          fr: "Voyageurs en quête de calme",
          en: "Travellers seeking calm",
          zh: "寻求宁静的旅人",
        },
        { fr: "Végétariens", en: "Vegetarians", zh: "素食者" },
      ],
    },
    localEtiquette: [
      {
        fr: "Tournez autour des halls dans le sens des aiguilles d'une montre, comme les fidèles.",
        en: "Circle the halls clockwise, as the faithful do.",
        zh: "顺时针绕殿而行,如信众一般。",
      },
    ],
    reviews: [
      {
        id: "wenshu-r1",
        author: "Sinora",
        rating: 5,
        highlight: {
          fr: "Un havre de paix en plein centre.",
          en: "A haven of peace right downtown.",
          zh: "市中心的一方净土。",
        },
        body: {
          fr: "On a enchaîné avec le restaurant végétarien : un repas simple et délicieux, servi par des bénévoles.",
          en: "We followed with the vegetarian restaurant: a simple, delicious meal served by volunteers.",
          zh: "随后在素斋馆用餐:简单而美味,由义工奉上。",
        },
        visitedSeason: "hiver",
      },
    ],
    relatedActivities: ["peoples-park-tea-house"],
    nearbySpots: ["wenshu-monastery"],
    recommendedForNiches: ["spiritual", "calm"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "sichuan-hotpot-night",
    title: {
      fr: "Soirée hotpot du Sichuan",
      en: "Sichuan hotpot night",
      zh: "四川火锅之夜",
    },
    summary: {
      fr: "Le bouillon le plus piquant de Chine, partage autour d'une marmite bouillonnante.",
      en: "China's most fiery broth, shared around a bubbling cauldron.",
      zh: "中国最火辣的锅底,围着翻滚的锅分享。",
    },
    longDescription: {
      fr: "Le hotpot de Chengdu, c'est une marmite de bouillon rouge où flottent piments sèches et grains de poivre du Sichuan, source de l'effet anesthésiant 'ma'. Chacun y plonge viandes, abats, légumes et nouilles, à son rythme. Bruyant, convivial, transpirant : c'est moins un repas qu'un rituel social. Des versions à bouillon clair existent pour les palais prudents.",
      en: "Chengdu hotpot is a cauldron of red broth where dried chillies and Sichuan peppercorns float, the source of the numbing 'ma' effect. Everyone dips meats, offal, vegetables and noodles, at their own pace. Loud, convivial, sweat-inducing: less a meal than a social ritual. Clear-broth versions exist for cautious palates.",
      zh: "成都火锅是一锅红汤,干辣椒与花椒漂浮其上,正是麻味的来源。各人按自己的节奏涮入肉类、内脏、蔬菜与面条。喧闹、亲密、令人冒汗:与其说是一餐,不如说是一场社交仪式。也有清汤锅底供谨慎的味蕾。",
    },
    citySlug: "chengdu",
    district: { fr: "Variable (toute la ville)", en: "Varies (citywide)", zh: "全城各处" },
    coordinates: { lat: 30.6571, lng: 104.0658 },
    category: "food",
    subCategory: {
      fr: "Repas hotpot",
      en: "Hotpot meal",
      zh: "火锅餐",
    },
    difficulty: "none",
    budget: "moderate",
    duration: { minMinutes: 90, maxMinutes: 150 },
    bestTime: ["evening", "night"],
    recommendedSeasons: ["printemps", "automne", "hiver"],
    crowd: "busy",
    touristLevel: "mixed",
    localAuthenticity: 80,
    setting: "indoor",
    weatherSensitivity: "none",
    familyFriendly: true,
    soloFriendly: false,
    nightActivity: true,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Variable selon le restaurant ; les grandes enseignes sont accessibles.",
        en: "Varies by restaurant; large chains are accessible.",
        zh: "因餐厅而异;大型连锁店无障碍。",
      },
    },
    transportTips: {
      fr: "Restaurants partout en ville ; les quartiers de Jinli et Chunxi en concentrent beaucoup.",
      en: "Restaurants everywhere; the Jinli and Chunxi areas concentrate many.",
      zh: "全城皆有;锦里与春熙路一带尤为集中。",
    },
    openingHours: {
      fr: "La plupart des enseignes 11h-minuit ou plus tard.",
      en: "Most venues 11am-midnight or later.",
      zh: "多数店家11:00至午夜或更晚。",
    },
    pricing: {
      fr: "80-150 CNY par personne selon les ingredients.",
      en: "80-150 CNY per person depending on ingredients.",
      zh: "人均80-150元,视食材而定。",
    },
    rating: 4.5,
    reviewCount: 2050,
    badges: ["local-favorite", "night-owl"],
    coverImageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Chengdu_Hot_Pot_Yuanyangguo_style_2019.jpg",
    coverImageAttribution:
      "https://commons.wikimedia.org/wiki/File:Chengdu_Hot_Pot_Yuanyangguo_style_2019.jpg",
    coverWikiTitle: "Sichuan cuisine",
    immersion: {
      whyGo: [
        {
          fr: "Vivre le plat-rituel emblématique du Sichuan, dans sa ville d'origine.",
          en: "Live Sichuan's emblematic ritual dish, in its home city.",
          zh: "在发源之城体验四川的标志性仪式菜肴。",
        },
        {
          fr: "Comprendre le 'ma la', cette danse entre piment et poivre engourdissant.",
          en: "Understand 'ma la', the dance between chilli and numbing pepper.",
          zh: "理解麻辣,即辣椒与花椒之间的舞蹈。",
        },
      ],
      avoid: [
        {
          fr: "Commander le bouillon le plus fort par défi : le poivre du Sichuan surprend.",
          en: "Ordering the strongest broth as a dare: Sichuan pepper surprises.",
          zh: "为逞强点最辣锅底:花椒会让你意外。",
        },
      ],
      localTip: {
        fr: "Demandez une marmite mandarin : moitié piquant, moitié bouillon clair, pour alterner.",
        en: "Ask for a mandarin-duck pot: half spicy, half clear broth, to alternate.",
        zh: "点鸳鸯锅:一半麻辣,一半清汤,可交替享用。",
      },
      idealMoment: {
        fr: "Un soir frais, quand la chaleur du bouillon prend tout son sens.",
        en: "A cool evening, when the broth's heat makes full sense.",
        zh: "微凉的夜晚,锅的热气最显意义。",
      },
      ambiance: {
        fr: "Bouillon qui bout, brouhaha des tablées, vapeur pimentée.",
        en: "Boiling broth, the din of tables, spiced steam.",
        zh: "翻滚的锅、桌间喧闹、辣味蒸汽。",
      },
      perfectFor: [
        { fr: "Groupes et familles", en: "Groups and families", zh: "团体与家庭" },
        { fr: "Aventuriers du goût", en: "Flavour adventurers", zh: "味觉冒险者" },
      ],
    },
    warnings: [
      {
        fr: "Le poivre du Sichuan anesthésie la bouche : c'est normal et passager.",
        en: "Sichuan pepper numbs the mouth: this is normal and temporary.",
        zh: "花椒会麻木口腔:此为正常且短暂。",
      },
    ],
    reviews: [
      {
        id: "hotpot-r1",
        author: "Sinora",
        rating: 5,
        highlight: {
          fr: "Bien plus qu'un repas : une expérience sociale.",
          en: "Far more than a meal: a social experience.",
          zh: "远不止一餐:一场社交体验。",
        },
        body: {
          fr: "La marmite mandarin sauve la mise : on alterne entre le côté feu et le côté doux selon le courage du moment.",
          en: "The mandarin-duck pot saves the day: you alternate fiery and mild depending on your nerve.",
          zh: "鸳鸯锅救场:可依当下勇气在火辣与清淡间切换。",
        },
        visitedSeason: "hiver",
      },
    ],
    relatedActivities: ["jinli-ancient-street"],
    recommendedForNiches: ["food-hunter"],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },

  {
    slug: "sichuan-opera-face-changing",
    title: {
      fr: "Spectacle d'opéra du Sichuan et changement de visage",
      en: "Sichuan opera and face-changing show",
      zh: "川剧变脸表演",
    },
    summary: {
      fr: "Masques qui changent en un clin d'œil, marionnettes et théâtre d'ombres.",
      en: "Masks that change in a blink, puppetry and shadow theatre.",
      zh: "瞬息变换的脸谱、木偶与皮影。",
    },
    longDescription: {
      fr: "L'opéra du Sichuan est célèbre pour le 'bian lian', l'art secret du changement de visage : les acteurs font défiler une dizaine de masques peints en une fraction de seconde, sans geste visible. Le spectacle mélange aussi cracheurs de feu, marionnettes, théâtre d'ombres et musique percutante. Une soirée haute en couleur, brève et spectaculaire, idéale en famille.",
      en: "Sichuan opera is famous for 'bian lian', the secret art of face-changing: actors flip through a dozen painted masks in a fraction of a second, with no visible gesture. The show also blends fire-breathers, puppetry, shadow theatre and percussive music. A colourful, brief and spectacular evening, ideal with family.",
      zh: "川剧以变脸闻名,那是变换脸谱的秘技:演员在瞬息之间翻过十余张彩绘脸谱,毫无可见动作。演出还融合喷火、木偶、皮影与铿锵乐声。这是一场绚丽、简短而精彩的夜晚,适合全家。",
    },
    citySlug: "chengdu",
    district: { fr: "Qingyang (théâtres du centre)", en: "Qingyang (downtown theatres)", zh: "青羊区(市中心剧院)" },
    coordinates: { lat: 30.6695, lng: 104.0606 },
    category: "show",
    subCategory: {
      fr: "Spectacle traditionnel",
      en: "Traditional performance",
      zh: "传统表演",
    },
    difficulty: "none",
    budget: "moderate",
    duration: { minMinutes: 90, maxMinutes: 120 },
    bestTime: ["evening", "night"],
    recommendedSeasons: ["printemps", "ete", "automne", "hiver"],
    crowd: "moderate",
    touristLevel: "touristy",
    localAuthenticity: 55,
    setting: "indoor",
    weatherSensitivity: "none",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: true,
    accessibility: {
      wheelchairAccessible: true,
      notes: {
        fr: "Salles accessibles ; signalez vos besoins à la réservation.",
        en: "Accessible halls; flag your needs when booking.",
        zh: "剧场无障碍;预订时请说明需求。",
      },
    },
    transportTips: {
      fr: "Théâtre Shufeng Yayun près du parc de la Culture, métro ligne 4 station Culture Park.",
      en: "Shufeng Yayun theatre near Culture Park, metro line 4 to Culture Park.",
      zh: "蜀风雅韵剧场近文化公园,地铁4号线文化宫站。",
    },
    openingHours: {
      fr: "Représentations en général 20h-21h30.",
      en: "Performances usually 8pm-9:30pm.",
      zh: "演出通常20:00-21:30。",
    },
    pricing: {
      fr: "Billets 120-300 CNY selon le rang.",
      en: "Tickets 120-300 CNY depending on the row.",
      zh: "票价120-300元,视座位排次而定。",
    },
    rating: 4.3,
    reviewCount: 980,
    badges: ["family-pick", "rainy-day"],
    coverImageUrl:
      "https://commons.wikimedia.org/wiki/Special:FilePath/Sichuan_Opera_Face_Changer_(50427868601).jpg",
    coverImageAttribution:
      "https://commons.wikimedia.org/wiki/File:Sichuan_Opera_Face_Changer_(50427868601).jpg",
    coverWikiTitle: "Sichuan opera",
    immersion: {
      whyGo: [
        {
          fr: "Le changement de visage reste un mystère même vu de près.",
          en: "Face-changing remains a mystery even seen up close.",
          zh: "即便近观,变脸仍是谜。",
        },
        {
          fr: "Un format court et varié qui convient à tous les âges.",
          en: "A short, varied format that suits all ages.",
          zh: "简短多样的形式,适合所有年龄。",
        },
      ],
      localTip: {
        fr: "Réservez les rangs centraux : c'est de face que le 'bian lian' impressionne le plus.",
        en: "Book central rows: face-changing impresses most head-on.",
        zh: "预订中央排:正面观看变脸最为震撼。",
      },
      idealMoment: {
        fr: "En fin de séjour à Chengdu, comme bouquet final.",
        en: "Late in a Chengdu stay, as a grand finale.",
        zh: "成都行程尾声,作为压轴。",
      },
      ambiance: {
        fr: "Gong percutant, masques fulgurants, souffle du cracheur de feu.",
        en: "Striking gongs, lightning masks, the fire-breather's blast.",
        zh: "铿锵锣鼓、闪电般的脸谱、喷火者的气浪。",
      },
      perfectFor: [
        { fr: "Familles avec enfants", en: "Families with children", zh: "带孩子的家庭" },
        {
          fr: "Soirée un jour de pluie",
          en: "A rainy-day evening",
          zh: "雨天的夜晚",
        },
      ],
    },
    reviews: [
      {
        id: "opera-r1",
        author: "Sinora",
        rating: 4,
        highlight: {
          fr: "Le changement de visage, à voir au moins une fois.",
          en: "Face-changing, worth seeing at least once.",
          zh: "变脸,至少值得一看。",
        },
        body: {
          fr: "Format court et rythme, parfait après une journée dense. Les enfants n'ont pas décroche une seconde.",
          en: "Short, well-paced format, perfect after a busy day. The children did not look away once.",
          zh: "形式简短、节奏明快,适合忙碌一天后观看。孩子们目不转睛。",
        },
        visitedSeason: "automne",
      },
    ],
    relatedActivities: ["jinli-ancient-street"],
    recommendedForNiches: [],
    isVerified: true,
    lastUpdated: "2026-05-22",
  },
];
