import type { Activity } from "../types";

// ============================================================================
// Activites - Sensations et loisirs (plusieurs villes)
// ----------------------------------------------------------------------------
// Luges sur rail, ponts de verre, glissades de glace, escalade, jeux
// d'enquete : les loisirs que les familles et les jeunes Chinois adorent et
// que les guides classiques oublient souvent.
// ============================================================================

const SUB = {
  toboggan: { fr: "Luge sur rail", en: "Alpine slide", zh: "滑道" },
  glass: { fr: "Pont de verre", en: "Glass bridge", zh: "玻璃桥" },
  skywalk: {
    fr: "Passerelle de verre",
    en: "Glass skywalk",
    zh: "玻璃栈道",
  },
  ice: { fr: "Glissade de glace", en: "Ice slide", zh: "冰滑梯" },
  climbing: { fr: "Escalade", en: "Rock climbing", zh: "攀岩" },
  mystery: {
    fr: "Jeu d'enquête et salle d'évasion",
    en: "Murder mystery and escape room",
    zh: "剧本杀与密室逃脱",
  },
};

const ALL_YEAR = ["printemps", "ete", "automne", "hiver"] as const;

/** Fiche « jeu d'enquête » d'une grande ville : même texte, ville différente. */
function mysteryGames(
  slug: string,
  citySlug: string,
  city: { fr: string; en: string; zh: string },
  coordinates: { lat: number; lng: number },
): Activity {
  return {
    slug,
    title: {
      fr: `Jeux d'enquête et salles d'évasion à ${city.fr}`,
      en: `Murder mystery games and escape rooms in ${city.en}`,
      zh: `${city.zh}剧本杀与密室逃脱`,
    },
    summary: {
      fr: "Le 剧本杀 (« script murder ») : on endosse un rôle, on interroge les autres joueurs et on démasque le coupable. La sortie entre amis préférée des jeunes Chinois.",
      en: "Jubensha, or script murder: you play a character, question the others and unmask the killer. The favourite night out of young urban Chinese.",
      zh: "剧本杀:扮演角色、互相盘问、找出凶手,是年轻人最爱的聚会方式之一。",
    },
    longDescription: {
      fr: `Né d'un jeu de société anglais traduit en 2013, le 剧本杀 est devenu en quelques années un loisir de masse, popularisé par des émissions de télévision. Chaque joueur reçoit un livret avec son personnage et ses secrets, un meneur de jeu (le « DM ») anime la partie, et il faut fouiller, discuter et voter pour trouver le coupable. Les salles vont du simple salon avec une table aux décors grandeur nature avec costumes et comédiens. Le 密室逃脱, la salle d'évasion, se joue dans les mêmes quartiers et souvent dans les mêmes enseignes. Il y a des salles dans tous les quartiers de ${city.fr} : la fiche est placée au centre-ville à titre indicatif.`,
      en: `Born from an English party game translated in 2013 and made famous by TV shows, jubensha became a mass hobby within a few years. Each player gets a booklet with a character and secrets, a game master runs the session, and the group searches for clues, argues and votes for the culprit. Venues range from a plain room with a table to full sets with costumes and actors. Escape rooms are found in the same areas, often under the same brands. There are venues all over ${city.en}: this card sits in the city centre only as a marker.`,
      zh: `剧本杀源自2013年引进的英国推理桌游,随综艺节目走红。每位玩家拿到角色本和秘密,由主持人(DM)带本,大家搜证、讨论、投票找出凶手。门店从普通包间到实景换装、真人NPC演绎都有,密室逃脱也多在同一片区甚至同一家店。${city.zh}各区都有门店,本条目定位在市中心仅作示意。`,
    },
    citySlug,
    district: {
      fr: "Dans toute la ville",
      en: "All over the city",
      zh: "全市各区",
    },
    coordinates,
    category: "thrill",
    subCategory: SUB.mystery,
    difficulty: "none",
    budget: "moderate",
    duration: { minMinutes: 120, maxMinutes: 360 },
    bestTime: ["afternoon", "evening"],
    recommendedSeasons: [...ALL_YEAR],
    crowd: "moderate",
    touristLevel: "local",
    localAuthenticity: 95,
    setting: "indoor",
    weatherSensitivity: "none",
    familyFriendly: false,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: true,
    pricing: {
      fr: "Environ 130 à 160 CNY par personne pour une partie classique de 2 à 3 heures, 350 CNY et plus pour les grandes parties avec comédiens (5 à 7 heures).",
      en: "About 130 to 160 CNY per person for a standard 2 to 3 hour game, 350 CNY and up for big sessions with actors (5 to 7 hours).",
      zh: "常规盒装本约每人130至160元,2至3小时;大型演绎本350元起,5至7小时。",
    },
    rating: 0,
    reviewCount: 0,
    badges: ["rainy-day", "local-favorite", "night-owl"],
    immersion: {
      whyGo: [
        {
          fr: "Voir comment les jeunes Chinois sortent vraiment le soir.",
          en: "See how young Chinese people actually spend their evenings.",
          zh: "看看中国年轻人晚上真正怎么玩。",
        },
        {
          fr: "Un plan parfait pour un soir de pluie.",
          en: "A perfect plan for a rainy evening.",
          zh: "下雨天的完美去处。",
        },
      ],
      localTip: {
        fr: "Sur Dianping ou Meituan, cherchez « 剧本杀 » ou « 密室逃脱 ». Seul ou à deux, choisissez une partie « 拼场 » : la salle complète le groupe avec d'autres joueurs.",
        en: "On Dianping or Meituan, search for 剧本杀 or 密室逃脱. Alone or as a couple, pick a 拼场 session: the venue fills the table with other players.",
        zh: "在大众点评或美团搜索“剧本杀”或“密室逃脱”。一两个人可以选“拼场”,店家帮你凑齐人数。",
      },
      perfectFor: [
        {
          fr: "Les groupes d'amis",
          en: "Groups of friends",
          zh: "朋友聚会",
        },
        {
          fr: "Ceux qui apprennent le chinois",
          en: "Chinese learners",
          zh: "学中文的人",
        },
      ],
    },
    travelTips: [
      {
        fr: "Réservez la veille ou l'avant-veille pour les salles connues, surtout le week-end.",
        en: "Book a day or two ahead for popular venues, especially at weekends.",
        zh: "热门门店建议提前一两天预约,周末尤其如此。",
      },
      {
        fr: "Demandez un scénario pour débutants et sans épouvante (非恐) pour une première fois.",
        en: "For a first game, ask for a beginner script without horror (非恐).",
        zh: "第一次玩可以请店员推荐新手本、非恐本。",
      },
    ],
    warnings: [
      {
        fr: "Presque toutes les parties se jouent en mandarin, avec beaucoup de lecture : sans un bon niveau, préférez la salle d'évasion, plus visuelle.",
        en: "Almost every game is in Mandarin with a lot of reading: without good Chinese, an escape room is the more visual choice.",
        zh: "绝大多数剧本为中文且阅读量大,中文不够好的话密室逃脱更直观。",
      },
    ],
    isVerified: true,
    lastUpdated: "2026-12-30",
  };
}

export const leisureActivities: Activity[] = [
  {
    slug: "mutianyu-toboggan",
    title: {
      fr: "Descendre la Grande Muraille en luge à Mutianyu",
      en: "Toboggan down the Great Wall at Mutianyu",
      zh: "慕田峪长城滑道",
    },
    summary: {
      fr: "Une luge sur rail de plus de 1,5 km qui serpente dans la forêt, du pied des tours de guet jusqu'au parking. La fin de visite la plus joyeuse de Pékin.",
      en: "A wheeled toboggan run of over 1.5 km winding through the forest from the watchtowers down to the car park. The most cheerful way to end a Great Wall visit.",
      zh: "全长约1580米的滑道,从敌楼附近穿林而下直到山脚,是游长城最欢乐的收尾方式。",
    },
    longDescription: {
      fr: "La piste part entre les tours de guet 5 et 6 et descend sur environ 1 580 mètres jusqu'à la billetterie sud. On s'assoit sur un petit chariot, un levier entre les jambes : on le pousse pour accélérer, on le tire pour freiner. Comptez 5 à 10 minutes selon votre audace et celle du conducteur devant vous. On monte à pied, en télésiège ou en téléphérique, on marche sur la muraille, puis on redescend en glissant.",
      en: "The run starts between watchtowers 5 and 6 and drops about 1,580 metres to the south ticket gate. You sit on a small sled with a lever between your legs: push to speed up, pull to brake. Allow 5 to 10 minutes depending on your nerve and that of the rider ahead. Go up on foot, by chairlift or cable car, walk the wall, then slide back down.",
      zh: "滑道起点位于5号与6号敌楼之间,全长约1580米,终点在南检票口附近。坐上小滑车,前推加速、后拉刹车,约5至10分钟到底。可步行、坐吊椅或缆车上山,逛完长城再滑下来。",
    },
    citySlug: "pekin",
    district: {
      fr: "Huairou, Mutianyu",
      en: "Huairou, Mutianyu",
      zh: "怀柔慕田峪",
    },
    coordinates: { lat: 40.4319, lng: 116.5704 },
    category: "thrill",
    subCategory: SUB.toboggan,
    difficulty: "easy",
    budget: "moderate",
    duration: { minMinutes: 20, maxMinutes: 60 },
    bestTime: ["morning", "afternoon"],
    recommendedSeasons: ["printemps", "ete", "automne"],
    crowd: "busy",
    touristLevel: "touristy",
    localAuthenticity: 35,
    setting: "outdoor",
    weatherSensitivity: "high",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: false,
    openingHours: {
      fr: "8h à 17h de mi-mars à mi-novembre, 8h30 à 16h30 le reste de l'année. Fermée par mauvais temps.",
      en: "8am to 5pm from mid-March to mid-November, 8:30am to 4:30pm the rest of the year. Closed in bad weather.",
      zh: "3月中旬至11月中旬8:00至17:00,其余时间8:30至16:30,恶劣天气停运。",
    },
    pricing: {
      fr: "Environ 100 CNY la descente, en plus de l'entrée de la muraille. Gratuit pour les enfants de moins de 1,20 m, qui descendent avec un adulte.",
      en: "About 100 CNY one way, on top of the Great Wall entry. Free for children under 1.2 m, who ride with an adult.",
      zh: "单程约100元,另需长城门票;1.2米以下儿童免费,须由成人陪同。",
    },
    rating: 0,
    reviewCount: 0,
    badges: ["family-pick", "must-see"],
    coverWikiTitle: "Mutianyu",
    immersion: {
      whyGo: [
        {
          fr: "La muraille vue depuis la forêt, à toute vitesse.",
          en: "The wall seen from the forest, at full speed.",
          zh: "穿林飞驰,换个角度看长城。",
        },
        {
          fr: "Les enfants en parlent encore des années après.",
          en: "Children talk about it for years.",
          zh: "孩子们多年后还念念不忘。",
        },
      ],
      localTip: {
        fr: "Laissez de l'espace avec le chariot devant vous : les ralentissements font bouchon dans les virages.",
        en: "Leave a gap with the sled ahead: slow riders cause jams in the bends.",
        zh: "和前车保持距离,弯道慢车容易堵。",
      },
    },
    warnings: [
      {
        fr: "Depuis juin 2026, la luge peut être refusée aux plus de 60 ans : le personnel vérifie le passeport.",
        en: "Since June 2026, riders over 60 may be turned away: staff check passports.",
        zh: "自2026年6月起,60岁以上游客可能无法乘坐滑道,工作人员会查验证件。",
      },
    ],
    relatedActivities: ["mutianyu-great-wall-hike"],
    nearbySpots: ["great-wall-mutianyu"],
    isVerified: true,
    lastUpdated: "2026-12-30",
  },

  {
    slug: "zhangjiajie-grand-canyon-glass-bridge",
    title: {
      fr: "Marcher sur le pont de verre du Grand Canyon de Zhangjiajie",
      en: "Walk the Zhangjiajie Grand Canyon glass bridge",
      zh: "张家界大峡谷玻璃桥",
    },
    summary: {
      fr: "430 mètres de verre suspendus à près de 300 mètres au-dessus du canyon, avec un saut à l'élastique au milieu pour les plus courageux.",
      en: "430 metres of glass hanging nearly 300 metres above the canyon, with a bungee jump in the middle for the bravest.",
      zh: "全长430米、离谷底近300米的全透明玻璃桥,桥中央还有蹦极台。",
    },
    longDescription: {
      fr: "Ouvert en 2016, le pont relie les deux falaises du Grand Canyon de Zhangjiajie, à Cili. Il mesure 430 mètres de long et 6 de large, et son tablier est fait de panneaux de verre transparents. Au centre, une plateforme permet un saut à l'élastique d'environ 260 mètres, longtemps présenté comme le plus haut du monde. Après le pont, le parcours descend dans le canyon entre cascades et parois, ce qui prend encore deux bonnes heures de marche.",
      en: "Opened in 2016, the bridge links the two cliffs of the Zhangjiajie Grand Canyon in Cili county. It is 430 metres long and 6 metres wide, with a deck of clear glass panels. A platform in the middle offers a bungee jump of about 260 metres, long billed as the highest in the world. After the bridge, the trail drops into the canyon past waterfalls and cliffs, a good two more hours of walking.",
      zh: "大峡谷玻璃桥2016年开放,横跨慈利县张家界大峡谷两侧悬崖,长430米、宽6米,桥面为透明玻璃。桥中央设蹦极台,落差约260米。过桥后可下到峡谷,沿瀑布和崖壁步行约两小时。",
    },
    citySlug: "zhangjiajie",
    district: {
      fr: "Cili, Grand Canyon",
      en: "Cili, Grand Canyon",
      zh: "慈利大峡谷",
    },
    coordinates: { lat: 29.43117, lng: 110.68867 },
    category: "thrill",
    subCategory: SUB.glass,
    difficulty: "moderate",
    budget: "high",
    duration: { minMinutes: 180, maxMinutes: 240 },
    bestTime: ["morning"],
    recommendedSeasons: ["printemps", "automne"],
    crowd: "packed",
    touristLevel: "iconic",
    localAuthenticity: 40,
    setting: "outdoor",
    weatherSensitivity: "high",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: false,
    pricing: {
      fr: "Autour de 250 CNY pour le canyon et le pont (le canyon seul coûte moins cher). Le saut à l'élastique se paie à part.",
      en: "Around 250 CNY for the canyon and the bridge (the canyon alone costs less). The bungee jump is extra.",
      zh: "大峡谷加玻璃桥约250元(只游峡谷更便宜),蹦极另付。",
    },
    rating: 0,
    reviewCount: 0,
    badges: ["must-see", "great-for-photos"],
    coverWikiTitle: "Zhangjiajie Glass Bridge",
    immersion: {
      whyGo: [
        {
          fr: "Le vide sous les pieds, sur toute la longueur.",
          en: "Nothing but air under your feet, the whole way across.",
          zh: "全程脚下悬空。",
        },
        {
          fr: "Un des sauts à l'élastique les plus hauts au monde.",
          en: "One of the highest bungee jumps in the world.",
          zh: "世界上最高的蹦极之一。",
        },
      ],
      localTip: {
        fr: "Choisissez l'itinéraire qui inclut le pont (souvent appelé « B ») et arrivez à l'ouverture, avant les groupes.",
        en: "Pick the route that includes the bridge (often called route B) and arrive at opening, before the tour groups.",
        zh: "选择含玻璃桥的线路(常称B线),开门就到,避开旅行团。",
      },
    },
    warnings: [
      {
        fr: "Le pont ferme par fort vent, pluie ou orage : gardez une journée de marge.",
        en: "The bridge closes in high wind, rain or storms: keep a spare day.",
        zh: "大风、雨天或雷暴时玻璃桥会关闭,行程宜留余地。",
      },
    ],
    isVerified: true,
    lastUpdated: "2026-12-30",
  },

  {
    slug: "tianmen-mountain-glass-skywalk",
    title: {
      fr: "Les passerelles de verre du mont Tianmen",
      en: "The glass skywalks of Tianmen Mountain",
      zh: "天门山玻璃栈道",
    },
    summary: {
      fr: "Des passerelles transparentes accrochées à la falaise à plus de 1 400 mètres d'altitude, après l'un des plus longs téléphériques du monde.",
      en: "Clear walkways clinging to the cliff over 1,400 metres up, reached by one of the world's longest cable cars.",
      zh: "海拔1400多米、挂在绝壁上的透明栈道,乘坐世界最长的高山客运索道之一上山。",
    },
    longDescription: {
      fr: "Le sommet du Tianmen compte trois passerelles de verre. La plus connue, sur la ligne ouest, fait 60 mètres de long pour 1,6 mètre de large, à 1 430 mètres d'altitude. Elle se prolonge par la route des falaises de Guigu, un chemin suspendu à flanc de paroi. La passerelle de Panlongya, plus récente, surplombe la route aux 99 virages. On monte depuis le centre de Zhangjiajie par un téléphérique de plus de 7 km.",
      en: "The summit of Tianmen has three glass walkways. The best known, on the west loop, is 60 metres long and 1.6 metres wide at 1,430 metres. It continues into the Guigu plank road, a path bolted to the cliff face. The newer Panlongya walkway looks down on the 99-bend road. You ride up from central Zhangjiajie on a cable car more than 7 km long.",
      zh: "天门山顶有三段玻璃栈道。最有名的西线玻璃栈道长60米、宽1.6米,海拔1430米,与鬼谷栈道相连;较新的盘龙崖玻璃栈道可俯瞰通天大道99道弯。从张家界市区乘坐全长7公里多的索道上山。",
    },
    citySlug: "zhangjiajie",
    district: { fr: "Mont Tianmen", en: "Tianmen Mountain", zh: "天门山" },
    coordinates: { lat: 29.0498814, lng: 110.4788895 },
    category: "thrill",
    subCategory: SUB.skywalk,
    difficulty: "easy",
    budget: "high",
    duration: { minMinutes: 240, maxMinutes: 420 },
    bestTime: ["morning"],
    recommendedSeasons: ["printemps", "automne"],
    crowd: "packed",
    touristLevel: "iconic",
    localAuthenticity: 40,
    setting: "outdoor",
    weatherSensitivity: "high",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: false,
    pricing: {
      fr: "Compris dans le billet du parc ; quelques yuans pour les surchaussures obligatoires.",
      en: "Included in the park ticket; a few yuan for the compulsory shoe covers.",
      zh: "含在景区门票内,需另购几元鞋套。",
    },
    rating: 0,
    reviewCount: 0,
    badges: ["must-see", "great-for-photos"],
    coverWikiTitle: "Tianmen Mountain",
    immersion: {
      whyGo: [
        {
          fr: "Marcher dans les nuages quand la brume monte.",
          en: "Walking through the clouds when the mist rolls in.",
          zh: "云雾升起时如在云端漫步。",
        },
      ],
      localTip: {
        fr: "Faites la boucle ouest d'abord : c'est là que se trouvent la passerelle principale et la route de Guigu.",
        en: "Do the west loop first: it holds the main walkway and the Guigu plank road.",
        zh: "先走西线,主玻璃栈道和鬼谷栈道都在这边。",
      },
    },
    warnings: [
      {
        fr: "Les passerelles ferment souvent par pluie, neige ou verglas.",
        en: "The walkways often close in rain, snow or ice.",
        zh: "雨雪结冰天气玻璃栈道常会关闭。",
      },
    ],
    relatedActivities: ["zhangjiajie-grand-canyon-glass-bridge"],
    isVerified: true,
    lastUpdated: "2026-12-30",
  },

  {
    slug: "yaoshan-alpine-slide",
    title: {
      fr: "La luge du mont Yao",
      en: "The Yaoshan alpine slide",
      zh: "尧山滑道",
    },
    summary: {
      fr: "Montée en télésiège au plus haut sommet de Guilin, puis descente en luge sur rail dans la forêt et les plantations de thé.",
      en: "Chairlift up Guilin's highest peak, then a wheeled toboggan ride back down through forest and tea fields.",
      zh: "乘索道登上桂林最高峰,再坐滑道穿过山林茶园滑下山。",
    },
    longDescription: {
      fr: "Le mont Yao, à une douzaine de kilomètres à l'est du centre de Guilin, culmine à un peu plus de 900 mètres. Contrairement aux pitons karstiques de la ville, c'est une montagne de terre, couverte de forêt. Un télésiège monte au sommet, d'où l'on voit toute la plaine de Guilin, et une piste de luge d'environ 1 000 mètres et 18 virages permet de redescendre une bonne partie de la pente.",
      en: "Mount Yao, about twelve kilometres east of central Guilin, rises to just over 900 metres. Unlike the city's karst towers, it is an earth mountain covered in forest. A chairlift climbs to the summit, with a view over the whole Guilin plain, and a toboggan run of about 1,000 metres with 18 bends takes you back down much of the slope.",
      zh: "尧山位于桂林市区以东约12公里,海拔900余米,是桂林少见的土山,满山森林。索道直达山顶,可俯瞰桂林平原;滑道长约1000米、18道弯,可滑下大半段山坡。",
    },
    citySlug: "guilin",
    district: {
      fr: "Qixing, mont Yao",
      en: "Qixing, Mount Yao",
      zh: "七星区尧山",
    },
    coordinates: { lat: 25.30134, lng: 110.37717 },
    category: "thrill",
    subCategory: SUB.toboggan,
    difficulty: "easy",
    budget: "low",
    duration: { minMinutes: 120, maxMinutes: 240 },
    bestTime: ["morning", "afternoon"],
    recommendedSeasons: ["printemps", "ete", "automne"],
    crowd: "moderate",
    touristLevel: "local",
    localAuthenticity: 70,
    setting: "outdoor",
    weatherSensitivity: "high",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: false,
    pricing: {
      fr: "Entrée du site gratuite ; télésiège et luge payants séparément, quelques dizaines de yuans chacun.",
      en: "Free entry to the site; the chairlift and the slide are paid separately, a few dozen yuan each.",
      zh: "景区免费入园,索道和滑道分别收费,各几十元。",
    },
    rating: 0,
    reviewCount: 0,
    badges: ["family-pick", "off-the-beaten-path"],
    immersion: {
      whyGo: [
        {
          fr: "La vue sur tous les pitons de Guilin, loin de la foule de la rivière Li.",
          en: "A view over all of Guilin's peaks, far from the Li River crowds.",
          zh: "远离漓江人潮,俯瞰桂林群峰。",
        },
      ],
      localTip: {
        fr: "La luge ferme par temps de pluie : vérifiez la météo du jour avant d'y aller.",
        en: "The slide closes when it rains: check the day's weather before going.",
        zh: "下雨天滑道停运,出发前先看天气。",
      },
    },
    isVerified: true,
    lastUpdated: "2026-12-30",
  },

  {
    slug: "yangshuo-rock-climbing",
    title: {
      fr: "S'initier à l'escalade dans les karsts de Yangshuo",
      en: "Try rock climbing on the Yangshuo karsts",
      zh: "阳朔喀斯特攀岩",
    },
    summary: {
      fr: "La capitale chinoise de l'escalade : plus de mille voies équipées sur les pitons calcaires, des écoles en ville et des sorties d'une demi-journée pour débutants.",
      en: "China's climbing capital: over a thousand bolted routes on the limestone towers, schools in town and half-day outings for beginners.",
      zh: "中国攀岩之都:石灰岩山峰上有上千条开发好的线路,县城里有攀岩店,提供半日新手体验。",
    },
    longDescription: {
      fr: "Des grimpeurs américains ont équipé les premières voies de Moon Hill au début des années 1990. Depuis, plus d'un millier de lignes ont été ouvertes sur une vingtaine de falaises autour de Yangshuo, du niveau débutant au très difficile. Les clubs de la ville louent le matériel et encadrent des séances d'initiation sur les falaises faciles, souvent à vélo ou en scooter depuis le centre. Le calcaire est franc et propre, et on grimpe une bonne partie de l'année.",
      en: "American climbers bolted the first routes on Moon Hill in the early 1990s. Since then, over a thousand lines have been set on some twenty crags around Yangshuo, from beginner grades to very hard. Clubs in town rent gear and run introductory sessions on the easy crags, often reached by bike or scooter from the centre. The limestone is solid and clean, and you can climb much of the year.",
      zh: "上世纪90年代初,美国攀岩者在月亮山开辟了第一批线路。如今阳朔周边二十多处岩场已有上千条线路,难度从入门到顶级都有。县城的攀岩店出租装备,并在简单岩场带新手体验,通常骑车或电动车前往。岩质坚硬干净,一年中大部分时间都能攀。",
    },
    citySlug: "yangshuo",
    district: {
      fr: "Route de Moon Hill",
      en: "Moon Hill road",
      zh: "月亮山一带",
    },
    coordinates: { lat: 24.7281021, lng: 110.4677281 },
    category: "thrill",
    subCategory: SUB.climbing,
    difficulty: "challenging",
    budget: "moderate",
    duration: { minMinutes: 180, maxMinutes: 300 },
    bestTime: ["morning", "afternoon"],
    recommendedSeasons: ["printemps", "automne", "hiver"],
    crowd: "quiet",
    touristLevel: "mixed",
    localAuthenticity: 60,
    setting: "outdoor",
    weatherSensitivity: "high",
    familyFriendly: false,
    soloFriendly: true,
    nightActivity: false,
    rainCompatible: false,
    rating: 0,
    reviewCount: 0,
    badges: ["off-the-beaten-path"],
    immersion: {
      whyGo: [
        {
          fr: "Grimper au milieu des paysages des billets de 20 yuans.",
          en: "Climbing inside the scenery printed on the 20 yuan note.",
          zh: "在二十元人民币背面的风景里攀岩。",
        },
      ],
      localTip: {
        fr: "Les bars et clubs d'escalade du centre sont le meilleur endroit pour trouver un encadrant et les falaises ouvertes du moment.",
        en: "The climbing bars and clubs in town are the best place to find a guide and learn which crags are open.",
        zh: "县城的攀岩酒吧和俱乐部最适合找教练、打听哪些岩场开放。",
      },
    },
    warnings: [
      {
        fr: "L'escalade a déjà été interdite à Moon Hill pendant plusieurs années : renseignez-vous sur place avant d'y grimper.",
        en: "Climbing on Moon Hill has been banned for years at a time: check locally before climbing there.",
        zh: "月亮山曾多年禁止攀岩,前往前请先向当地确认。",
      },
      {
        fr: "Évitez l'été, très chaud et humide, et grimpez toujours avec un encadrant si vous débutez.",
        en: "Avoid summer, which is hot and humid, and always climb with a guide as a beginner.",
        zh: "夏季闷热不宜攀岩,新手务必有教练陪同。",
      },
    ],
    isVerified: true,
    lastUpdated: "2026-12-30",
  },

  {
    slug: "harbin-super-ice-slide",
    title: {
      fr: "Les grandes glissades de glace de Harbin",
      en: "Harbin's giant ice slides",
      zh: "哈尔滨冰雪大世界超级冰滑梯",
    },
    summary: {
      fr: "Au cœur du parc de glace de Harbin, des toboggans géants taillés dans la glace, dont une piste de plus de 500 mètres sur une vingtaine de couloirs.",
      en: "In the middle of Harbin's ice park, giant slides cut from ice, including a run of over 500 metres across some twenty lanes.",
      zh: "冰雪大世界里用冰砌成的超级滑梯,最长滑道超过500米,二十多条赛道并排。",
    },
    longDescription: {
      fr: "Chaque hiver, le parc de glace et de neige de Harbin est reconstruit à partir de blocs taillés dans la rivière Songhua. Sa grande glissade est devenue l'attraction la plus courue : on s'assoit sur un petit tapis et on dévale des couloirs de glace parallèles. Ces dernières éditions, la plus longue piste mesurait 521 mètres. On fait souvent plus d'une heure de queue, mais la descente se refait autant de fois qu'on veut avec le billet du parc.",
      en: "Every winter, Harbin's ice and snow park is rebuilt from blocks cut out of the Songhua River. Its giant slide has become the most popular ride: you sit on a small mat and race down parallel ice lanes. In recent editions the longest run was 521 metres. The queue often runs past an hour, but the park ticket lets you ride as many times as you like.",
      zh: "哈尔滨冰雪大世界每年冬天用松花江的冰块重新建造。超级冰滑梯是最火的项目:坐在小垫子上沿并排的冰道滑下,近几届最长滑道达521米。排队常超过一小时,但凭门票可以反复滑。",
    },
    citySlug: "harbin",
    district: { fr: "Songbei", en: "Songbei", zh: "松北区" },
    coordinates: { lat: 45.7755457, lng: 126.5573769 },
    category: "thrill",
    subCategory: SUB.ice,
    difficulty: "none",
    budget: "high",
    duration: { minMinutes: 60, maxMinutes: 180 },
    bestTime: ["afternoon", "evening"],
    recommendedSeasons: ["hiver"],
    crowd: "packed",
    touristLevel: "iconic",
    localAuthenticity: 50,
    setting: "outdoor",
    weatherSensitivity: "moderate",
    familyFriendly: true,
    soloFriendly: true,
    nightActivity: true,
    rainCompatible: false,
    openingHours: {
      fr: "Uniquement en hiver, de mi-décembre à fin février environ.",
      en: "Winter only, roughly mid-December to late February.",
      zh: "仅冬季开放,约12月中旬至次年2月底。",
    },
    pricing: {
      fr: "Comprise dans le billet du parc, entre 200 et 350 CNY selon la date.",
      en: "Included in the park ticket, 200 to 350 CNY depending on the date.",
      zh: "包含在冰雪大世界门票内,约200至350元,视日期而定。",
    },
    rating: 0,
    reviewCount: 0,
    badges: ["family-pick", "night-owl"],
    coverWikiTitle: "Harbin International Ice and Snow Sculpture Festival",
    immersion: {
      whyGo: [
        {
          fr: "Le rire de toute une file de Chinois emmitouflés qui redeviennent enfants.",
          en: "A whole line of bundled-up adults turning back into children.",
          zh: "裹得严严实实的大人们排队变回孩子。",
        },
      ],
      localTip: {
        fr: "Faites la glissade dès l'ouverture, avant que les queues s'allongent, puis gardez le soir pour les sculptures illuminées.",
        en: "Ride the slide right at opening, before the queues grow, then keep the evening for the lit-up sculptures.",
        zh: "开园就先去滑梯,趁排队还短;晚上再看灯光冰雕。",
      },
    },
    warnings: [
      {
        fr: "On attend dehors par -20 °C ou moins : chaufferettes, gants et chaussures fourrées indispensables.",
        en: "You queue outside at -20 °C or colder: hand warmers, gloves and lined boots are essential.",
        zh: "室外排队气温常在零下20度以下,暖宝宝、手套和棉鞋必不可少。",
      },
    ],
    isVerified: true,
    lastUpdated: "2026-12-30",
  },

  mysteryGames(
    "shanghai-murder-mystery-games",
    "shanghai",
    { fr: "Shanghai", en: "Shanghai", zh: "上海" },
    { lat: 31.2304, lng: 121.4737 },
  ),
  mysteryGames(
    "pekin-murder-mystery-games",
    "pekin",
    { fr: "Pékin", en: "Beijing", zh: "北京" },
    { lat: 39.9042, lng: 116.4074 },
  ),
  mysteryGames(
    "chengdu-murder-mystery-games",
    "chengdu",
    { fr: "Chengdu", en: "Chengdu", zh: "成都" },
    { lat: 30.5728, lng: 104.0668 },
  ),
];
