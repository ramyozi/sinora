import { cities } from "@/data/cities";
import type { EventOccurrence, SinoraEvent } from "./types";

// Quatrième vague : chaque ville passe à au moins quatre événements à elle.
// Fêtes lunaires : dates calculées sur le calendrier lunaire. Rendez-vous
// annuels : dates 2026 publiées par les organisateurs quand on les a (Wuhan,
// Qingdao, Lijiang, Dali, Pingyao, Macao, Xinzheng), sinon `estimated`.

type T = [fr: string, en: string, zh: string];
type Extra = Partial<
  Omit<
    SinoraEvent,
    "slug" | "citySlug" | "category" | "title" | "summary" | "occurrences"
  >
>;

const txt = ([fr, en, zh]: T) => ({ fr, en, zh });

function ev(
  slug: string,
  citySlug: string,
  category: SinoraEvent["category"],
  title: T,
  summary: T,
  occurrences: EventOccurrence[],
  venue: T,
  extra: Extra = {},
): SinoraEvent {
  // Sans article propre, la carte prend la photo de la ville hôte.
  const host = cities.find((c) => c.slug === citySlug);
  if (!host) throw new Error(`ville inconnue : ${citySlug}`);
  const image: Extra = extra.wikiTitle
    ? {}
    : { wikiTitle: host.wikiTitle, wikiImage: false };
  return {
    slug,
    citySlug,
    category,
    title: txt(title),
    summary: txt(summary),
    occurrences,
    venue: txt(venue),
    crowd: "modere",
    eventPriority: "low",
    travelImpact: "none",
    recommendedStayExtensionDays: 0,
    niche: ["culture"],
    isVerified: true,
    popularityScore: 35,
    source: "static",
    lastUpdated: "2027-11-02",
    ...image,
    ...extra,
  };
}

const est = (start: string, end: string = start): EventOccurrence => ({
  start,
  end,
  estimated: true,
});
const on = (start: string, end: string = start): EventOccurrence => ({
  start,
  end,
});

const nature: Extra = { niche: ["nature", "photography"] };
const sport: Extra = { niche: ["sport"], crowd: "dense" };
const faith: Extra = { niche: ["spiritual", "culture"] };
const food: Extra = { niche: ["food", "local"] };

export const eventsWave4: SinoraEvent[] = [
  // ===== KUNMING =====
  ev(
    "kunming-black-headed-gulls",
    "kunming",
    "festival",
    [
      "Mouettes rieuses du lac Dian",
      "Black-headed gulls of Dian Lake",
      "滇池红嘴鸥",
    ],
    [
      "De novembre à mars, des dizaines de milliers de mouettes venues de Sibérie hivernent au bord du lac Dian et sur la digue de Haigeng.",
      "From November to March, tens of thousands of gulls from Siberia winter on the shores of Dian Lake and the Haigeng embankment.",
      "每年十一月至次年三月，数万只红嘴鸥从西伯利亚飞来，在滇池与海埂大坝过冬。",
    ],
    [est("2026-11-20", "2027-02-15"), est("2027-11-20", "2028-02-15")],
    ["Digue de Haigeng", "Haigeng embankment", "海埂大坝"],
    {
      ...nature,
      niche: ["nature", "family"],
      wikiTitle: "Dian Lake",
      popularityScore: 50,
      crowd: "dense",
    },
  ),
  ev(
    "kunming-yuantong-blossoms",
    "kunming",
    "festival",
    [
      "Cerisiers du temple Yuantong",
      "Cherry blossoms at Yuantong Temple",
      "圆通寺樱花",
    ],
    [
      "En mars, les cerisiers et les pommiers d'ornement fleurissent autour du plus ancien temple bouddhique de Kunming.",
      "In March, cherry and crabapple trees bloom around Kunming's oldest Buddhist temple.",
      "三月，昆明最古老的佛寺圆通寺周边樱花与海棠盛开。",
    ],
    [est("2026-03-01", "2026-03-25"), est("2027-03-01", "2027-03-25")],
    ["Temple Yuantong", "Yuantong Temple", "圆通寺"],
    {
      ...nature,
      wikiTitle: "Yuantong Temple",
      crowd: "dense",
      popularityScore: 42,
    },
  ),
  ev(
    "kunming-wild-mushroom-season",
    "kunming",
    "food",
    ["Saison des champignons sauvages", "Wild mushroom season", "昆明野生菌季"],
    [
      "Avec les pluies d'été, les marchés de Kunming se remplissent de champignons sauvages du Yunnan, servis en fondue ou sautés.",
      "With the summer rains, Kunming's markets fill with Yunnan wild mushrooms, served in hotpot or stir-fried.",
      "雨季到来，昆明市场摆满云南野生菌，火锅或爆炒皆宜。",
    ],
    [est("2026-06-15", "2026-08-31"), est("2027-06-15", "2027-08-31")],
    ["Marché de Mushuhua", "Mushuhua market", "木水花野生菌交易市场"],
    { ...food, popularityScore: 45 },
  ),

  // ===== KASHGAR =====
  ev(
    "kashgar-corban",
    "kachgar",
    "religious",
    ["Fête du sacrifice (Corban)", "Corban Festival (Eid al-Adha)", "古尔邦节"],
    [
      "Grande prière devant la mosquée Id Kah, puis danses sama sur la place et repas partagés dans les maisons de la vieille ville.",
      "A great prayer in front of Id Kah Mosque, then sama dancing on the square and meals shared in old-town homes.",
      "艾提尕尔清真寺前举行会礼，随后广场上跳萨玛舞，老城人家共享节日餐食。",
    ],
    [est("2026-05-27", "2026-05-29"), est("2027-05-17", "2027-05-19")],
    ["Mosquée Id Kah", "Id Kah Mosque", "艾提尕尔清真寺"],
    {
      ...faith,
      wikiTitle: "Id Kah Mosque",
      crowd: "dense",
      eventPriority: "medium",
      popularityScore: 55,
    },
  ),
  ev(
    "kashgar-nowruz",
    "kachgar",
    "festival",
    ["Norouz, nouvel an du printemps", "Nowruz", "诺鲁孜节"],
    [
      "À l'équinoxe, les Ouïghours fêtent le renouveau avec la soupe de sept céréales, de la musique et des jeux en plein air.",
      "At the equinox, the Uyghurs celebrate renewal with seven-grain soup, music and outdoor games.",
      "春分时节，维吾尔族以七样粮食熬制的诺鲁孜粥、音乐与户外游戏迎接新春。",
    ],
    [on("2026-03-21"), on("2027-03-21")],
    ["Vieille ville de Kashgar", "Kashgar old town", "喀什古城"],
    { wikiTitle: "Nowruz", niche: ["culture", "local"], popularityScore: 40 },
  ),
  ev(
    "kashgar-apricot-blossoms",
    "kachgar",
    "festival",
    ["Abricotiers en fleurs", "Apricot blossom season", "喀什杏花季"],
    [
      "Fin mars, les vergers d'abricotiers des oasis autour de Kashgar se couvrent de fleurs roses au pied des montagnes enneigées.",
      "In late March, the apricot orchards of the oases around Kashgar turn pink below the snowy mountains.",
      "三月下旬，喀什周边绿洲的杏园粉花满枝，远处雪山相映。",
    ],
    [est("2026-03-20", "2026-04-10"), est("2027-03-20", "2027-04-10")],
    ["Oasis autour de Kashgar", "Oases around Kashgar", "喀什周边绿洲"],
    { ...nature, popularityScore: 38 },
  ),

  // ===== DATONG =====
  ev(
    "datong-huayan-buddha-birthday",
    "datong",
    "religious",
    [
      "Anniversaire du Bouddha au temple Huayan",
      "Buddha's Birthday at Huayan Temple",
      "华严寺浴佛节",
    ],
    [
      "Le huitième jour du quatrième mois lunaire, fidèles et moines baignent la statue du Bouddha enfant dans le grand temple liao de Datong.",
      "On the eighth day of the fourth lunar month, worshippers and monks bathe the infant Buddha statue in Datong's great Liao temple.",
      "农历四月初八，信众与僧人在大同辽代华严寺为太子像浴佛。",
    ],
    [on("2026-05-24"), on("2027-05-13")],
    ["Temple Huayan", "Huayan Temple", "华严寺"],
    { ...faith, popularityScore: 35 },
  ),
  ev(
    "datong-yunzhou-daylilies",
    "datong",
    "festival",
    ["Hémérocalles de Yunzhou", "Yunzhou daylily fields", "云州黄花节"],
    [
      "En juillet, les champs de hémérocalles jaunes du district de Yunzhou fleurissent au pied d'anciens volcans éteints.",
      "In July, the yellow daylily fields of Yunzhou district bloom at the foot of long-extinct volcanoes.",
      "七月，云州区火山群下的黄花田成片盛开。",
    ],
    [est("2026-07-10", "2026-08-10"), est("2027-07-10", "2027-08-10")],
    ["District de Yunzhou", "Yunzhou District", "云州区"],
    { ...nature, popularityScore: 35 },
  ),
  ev(
    "datong-shehuo",
    "datong",
    "festival",
    ["Shehuo du Nouvel An", "New Year shehuo parades", "大同社火"],
    [
      "Pendant la quinzaine du Nouvel An, échassiers, danseurs de yangge et lions défilent dans la vieille ville restaurée.",
      "During the New Year fortnight, stilt walkers, yangge dancers and lions parade through the restored old town.",
      "春节至元宵期间，高跷、秧歌与舞狮在大同古城巡游。",
    ],
    [est("2026-02-24", "2026-03-03"), est("2027-02-13", "2027-02-20")],
    ["Vieille ville de Datong", "Datong old town", "大同古城"],
    { niche: ["culture", "photography"], crowd: "dense", popularityScore: 42 },
  ),

  // ===== PINGYAO =====
  ev(
    "pingyao-film-festival",
    "pingyao",
    "art",
    [
      "Festival international du film de Pingyao",
      "Pingyao International Film Festival",
      "平遥国际电影展",
    ],
    [
      "Fondé par Jia Zhangke, le festival projette films d'auteur chinois et étrangers dans une ancienne usine et en plein air sur les remparts.",
      "Founded by Jia Zhangke, the festival screens Chinese and international art-house films in a former factory and outdoors by the walls.",
      "贾樟柯创办，在旧厂房改建的电影宫与城墙下露天影院放映中外作者电影。",
    ],
    [on("2026-09-24", "2026-09-29"), est("2027-09-24", "2027-09-30")],
    ["Palais du cinéma de Pingyao", "Pingyao Film Palace", "平遥电影宫"],
    {
      niche: ["culture"],
      crowd: "dense",
      eventPriority: "medium",
      popularityScore: 55,
    },
  ),
  ev(
    "pingyao-shehuo",
    "pingyao",
    "festival",
    ["Shehuo de la vieille ville", "Old town shehuo", "平遥古城社火"],
    [
      "Autour de la fête des Lanternes, tambours, échasses et danses du lion animent les rues des Ming de la ville fortifiée.",
      "Around the Lantern Festival, drums, stilts and lion dances fill the Ming streets of the walled town.",
      "元宵前后，锣鼓、高跷与舞狮走遍平遥古城明清街巷。",
    ],
    [est("2026-02-24", "2026-03-04"), est("2027-02-13", "2027-02-21")],
    ["Rue Mingqing", "Mingqing Street", "明清街"],
    { niche: ["culture", "photography"], crowd: "dense", popularityScore: 45 },
  ),
  ev(
    "pingyao-hanshi-mianshan",
    "pingyao",
    "festival",
    [
      "Fête des aliments froids au mont Mian",
      "Cold Food Festival at Mount Mian",
      "绵山寒食节",
    ],
    [
      "La veille de Qingming, Jiexiu, berceau de la fête, honore Jie Zitui au mont Mian : repas froids, cérémonies et branches de saule.",
      "On the eve of Qingming, Jiexiu, where the festival began, honours Jie Zitui on Mount Mian: cold meals, ceremonies and willow sprigs.",
      "清明前一日，寒食节发源地介休在绵山祭祀介子推，吃冷食、插柳枝。",
    ],
    [est("2026-04-04"), est("2027-04-04")],
    ["Mont Mian, Jiexiu", "Mount Mian, Jiexiu", "介休绵山"],
    { niche: ["culture", "spiritual"], popularityScore: 32 },
  ),

  // ===== LIJIANG =====
  ev(
    "lijiang-sanduo-festival",
    "lijiang",
    "festival",
    ["Fête de Sanduo", "Sanduo Festival", "三朵节"],
    [
      "Grande fête des Naxi en l'honneur de leur dieu protecteur Sanduo, avec offrandes au temple de Baisha, musique et repas collectifs.",
      "The great Naxi festival honouring their protector god Sanduo, with offerings at Baisha temple, music and shared meals.",
      "纳西族最隆重的节日，在白沙北岳庙祭祀保护神三朵，奏古乐、聚餐。",
    ],
    [on("2026-03-26"), on("2027-03-15")],
    ["Temple de Beiyue, Baisha", "Beiyue Temple, Baisha", "白沙北岳庙"],
    { niche: ["culture", "local"], popularityScore: 38 },
  ),
  ev(
    "lijiang-torch-festival",
    "lijiang",
    "festival",
    ["Fête des torches de Lijiang", "Lijiang Torch Festival", "丽江火把节"],
    [
      "Les villages naxi et yi allument de grandes torches à la nuit tombée et dansent autour des feux.",
      "Naxi and Yi villages light great torches at nightfall and dance round the fires.",
      "夜幕降临，纳西与彝族村寨点起大火把，围火起舞。",
    ],
    [on("2026-08-06"), on("2027-07-27")],
    ["Villages autour de Lijiang", "Villages around Lijiang", "丽江周边村寨"],
    {
      niche: ["culture", "photography"],
      crowd: "dense",
      popularityScore: 45,
      wikiTitle: "Torch Festival",
    },
  ),
  ev(
    "lijiang-snow-mountain-marathon",
    "lijiang",
    "sport",
    [
      "Marathon de la Montagne de neige",
      "Lijiang Snow Mountain Marathon",
      "丽江雪山马拉松",
    ],
    [
      "Course en altitude au pied de la montagne de neige du Dragon de jade.",
      "A high-altitude race at the foot of Jade Dragon Snow Mountain.",
      "在玉龙雪山脚下的高原赛道奔跑。",
    ],
    [on("2026-10-18"), est("2027-10-17")],
    [
      "Montagne de neige du Dragon de jade",
      "Jade Dragon Snow Mountain",
      "玉龙雪山",
    ],
    { ...sport, wikiTitle: "Jade Dragon Snow Mountain", popularityScore: 35 },
  ),

  // ===== DALI =====
  ev(
    "dali-third-month-fair",
    "dali",
    "festival",
    ["Foire du troisième mois", "Third Month Fair", "大理三月街"],
    [
      "Sept jours de foire au pied du Cangshan depuis l'époque Tang : marché, courses de chevaux, chants et danses des Bai.",
      "A seven-day fair below Cangshan dating back to the Tang: market, horse races, Bai songs and dances.",
      "始于唐代、为期七天的盛会：苍山脚下赶街、赛马、白族歌舞。",
    ],
    [on("2026-05-01", "2026-05-07"), on("2027-04-21", "2027-04-27")],
    [
      "Esplanade du Troisième mois, vieille ville",
      "Third Month Fair grounds, old town",
      "大理古城三月街",
    ],
    {
      niche: ["culture", "local"],
      crowd: "extreme",
      eventPriority: "medium",
      travelImpact: "detour",
      recommendedStayExtensionDays: 1,
      popularityScore: 60,
    },
  ),
  ev(
    "dali-raosanling",
    "dali",
    "festival",
    [
      "Raosanling, tournée des trois temples",
      "Raosanling procession",
      "绕三灵",
    ],
    [
      "Trois jours de procession des villages bai autour de l'Erhai, de temple en temple, avec chants, tambours et danses du bâton.",
      "Three days of Bai village processions round Erhai Lake, from temple to temple, with songs, drums and stick dances.",
      "白族村民环洱海巡游三天，一路唱调子、打霸王鞭，逐庙朝拜。",
    ],
    [on("2026-06-08", "2026-06-10"), on("2027-05-28", "2027-05-30")],
    ["Villages bai de l'Erhai", "Bai villages of Erhai", "洱海周边白族村寨"],
    {
      niche: ["culture", "spiritual"],
      wikiTitle: "Erhai Lake",
      popularityScore: 40,
    },
  ),
  ev(
    "dali-bai-torch-festival",
    "dali",
    "festival",
    ["Fête des torches des Bai", "Bai Torch Festival", "白族火把节"],
    [
      "Chaque village dresse une torche géante ornée de fruits et de drapeaux, l'allume au crépuscule et danse jusque tard autour du feu.",
      "Each village raises a giant torch decked with fruit and flags, lights it at dusk and dances late round the fire.",
      "各村竖起挂满水果与彩旗的大火把，黄昏点燃，围火打跳至深夜。",
    ],
    [on("2026-08-07"), on("2027-07-28")],
    ["Zhoucheng et Xizhou", "Zhoucheng and Xizhou", "周城与喜洲"],
    {
      niche: ["culture", "photography"],
      crowd: "dense",
      eventPriority: "medium",
      popularityScore: 52,
    },
  ),

  // ===== HUANGSHAN =====
  ev(
    "huangshan-winter-rime",
    "huangshan",
    "festival",
    [
      "Givre et neige sur le Huangshan",
      "Rime and snow on Huangshan",
      "黄山雾凇雪景",
    ],
    [
      "En hiver, givre et neige couvrent les pins et les pics, souvent au-dessus d'une mer de nuages.",
      "In winter, rime and snow coat the pines and peaks, often above a sea of clouds.",
      "冬季雾凇与积雪覆盖奇松怪石，常伴云海。",
    ],
    [est("2026-12-15", "2027-02-20"), est("2027-12-15", "2028-02-20")],
    ["Monts Huangshan", "Huangshan mountains", "黄山风景区"],
    { ...nature, wikiTitle: "Huangshan", popularityScore: 45 },
  ),
  ev(
    "huangshan-azaleas",
    "huangshan",
    "festival",
    ["Azalées du Huangshan", "Huangshan azaleas", "黄山杜鹃"],
    [
      "En mai, les azalées sauvages fleurissent sur les crêtes, entre les pins et les rochers.",
      "In May, wild azaleas bloom on the ridges between pines and rocks.",
      "五月，山脊上的野生杜鹃在松石间绽放。",
    ],
    [est("2026-04-25", "2026-05-25"), est("2027-04-25", "2027-05-25")],
    ["Monts Huangshan", "Huangshan mountains", "黄山风景区"],
    { ...nature, popularityScore: 35 },
  ),
  ev(
    "huangshan-tachuan-autumn",
    "huangshan",
    "festival",
    ["Automne à Tachuan", "Autumn colours at Tachuan", "塔川秋色"],
    [
      "Fin octobre, les arbres à suif rougissent autour du village huizhou de Tachuan, près de Hongcun.",
      "In late October, tallow trees turn red around the Huizhou village of Tachuan, near Hongcun.",
      "十月下旬，宏村附近的徽派村落塔川乌桕转红。",
    ],
    [est("2026-10-25", "2026-11-20"), est("2027-10-25", "2027-11-20")],
    ["Tachuan, district de Yi", "Tachuan, Yi County", "黟县塔川"],
    { ...nature, crowd: "dense", popularityScore: 48 },
  ),

  // ===== DUNHUANG =====
  ev(
    "dunhuang-marathon",
    "dunhuang",
    "sport",
    ["Marathon de Dunhuang", "Dunhuang Marathon", "敦煌马拉松"],
    [
      "Premier marathon chinois dans le désert, qui passe par les dunes de Mingsha et le lac du Croissant de lune.",
      "China's first desert marathon, passing the Mingsha dunes and Crescent Lake.",
      "中国首个沙漠马拉松，途经鸣沙山与月牙泉。",
    ],
    [est("2026-10-18"), est("2027-10-17")],
    [
      "Mingsha Shan et lac du Croissant",
      "Mingsha Shan and Crescent Lake",
      "鸣沙山月牙泉",
    ],
    { ...sport, popularityScore: 35 },
  ),
  ev(
    "dunhuang-mogao-temple-fair",
    "dunhuang",
    "religious",
    [
      "Fête du quatrième mois aux grottes de Mogao",
      "Fourth Month fair at the Mogao Caves",
      "莫高窟四月八庙会",
    ],
    [
      "Pour l'anniversaire du Bouddha, une foire traditionnelle anime les abords des grottes de Mogao, comme le décrivent les manuscrits de Dunhuang.",
      "For the Buddha's birthday, a traditional fair livens up the area round the Mogao Caves, as described in the Dunhuang manuscripts.",
      "佛诞日，莫高窟前举行传统庙会，敦煌文书中早有记载。",
    ],
    [est("2026-05-24"), est("2027-05-13")],
    ["Grottes de Mogao", "Mogao Caves", "莫高窟"],
    { ...faith, wikiTitle: "Mogao Caves", popularityScore: 40 },
  ),
  ev(
    "dunhuang-li-guang-apricots",
    "dunhuang",
    "food",
    [
      "Saison des abricots de Li Guang",
      "Li Guang apricot season",
      "李广杏成熟季",
    ],
    [
      "Début d'été, les vergers de l'oasis récoltent l'abricot Li Guang, petit fruit doré très sucré vendu partout en ville.",
      "In early summer, the oasis orchards harvest the Li Guang apricot, a small, very sweet golden fruit sold all over town.",
      "初夏，绿洲果园收获李广杏，金黄香甜，满城可见。",
    ],
    [est("2026-06-20", "2026-07-15"), est("2027-06-20", "2027-07-15")],
    ["Marché de nuit de Shazhou", "Shazhou night market", "沙州夜市"],
    { ...food, popularityScore: 32 },
  ),

  // ===== ZHANGJIAJIE =====
  ev(
    "zhangjiajie-baishou-dance",
    "zhangjiajie",
    "festival",
    [
      "Fête du baishou des Tujia",
      "Tujia Baishou dance festival",
      "土家族摆手节",
    ],
    [
      "Au début de l'année lunaire, les Tujia se réunissent devant les halls du baishou pour danser en balançant les bras, au son des tambours.",
      "At the start of the lunar year, the Tujia gather in front of baishou halls to dance with swinging arms to the drums.",
      "农历新年伊始，土家人聚在摆手堂前，随鼓点甩臂起舞。",
    ],
    [est("2026-02-19", "2026-03-03"), est("2027-02-08", "2027-02-20")],
    ["Villages tujia", "Tujia villages", "土家村寨"],
    { niche: ["culture", "local"], popularityScore: 32 },
  ),
  ev(
    "zhangjiajie-winter-snow",
    "zhangjiajie",
    "festival",
    [
      "Neige sur Tianmen et Wulingyuan",
      "Snow on Tianmen and Wulingyuan",
      "天门山与武陵源雪景",
    ],
    [
      "Quand il neige, les piliers de grès et la falaise de Tianmen se couvrent de blanc, avec beaucoup moins de monde qu'en été.",
      "When it snows, the sandstone pillars and Tianmen cliff turn white, with far fewer visitors than in summer.",
      "下雪时，石英砂岩峰林与天门山银装素裹，游客远少于夏季。",
    ],
    [est("2026-12-20", "2027-02-10"), est("2027-12-20", "2028-02-10")],
    ["Mont Tianmen", "Tianmen Mountain", "天门山"],
    {
      ...nature,
      crowd: "calme",
      wikiTitle: "Tianmen Mountain",
      popularityScore: 38,
    },
  ),

  // ===== FENGHUANG =====
  ev(
    "fenghuang-miao-april-eighth",
    "fenghuang",
    "festival",
    [
      "Fête miao du 8e jour du 4e mois",
      "Miao April Eighth Festival",
      "苗族四月八",
    ],
    [
      "Les Miao commémorent leurs héros avec chants en dialogue, joutes, lutte de buffles et costumes d'argent.",
      "The Miao honour their heroes with sung dialogues, contests, bull fighting and silver costumes.",
      "苗族纪念先祖英雄：对歌、比武、斗牛，盛装银饰。",
    ],
    [on("2026-05-24"), on("2027-05-13")],
    ["Villages miao de Fenghuang", "Miao villages of Fenghuang", "凤凰苗寨"],
    { niche: ["culture", "photography"], popularityScore: 40 },
  ),
  ev(
    "fenghuang-tuojiang-dragon-boats",
    "fenghuang",
    "festival",
    [
      "Bateaux-dragons sur la Tuo",
      "Dragon boats on the Tuo River",
      "沱江龙舟赛",
    ],
    [
      "Pour la fête des Bateaux-dragons, les équipes de quartier courent sur la Tuo, sous les maisons sur pilotis de la vieille ville.",
      "For the Dragon Boat Festival, neighbourhood crews race on the Tuo, below the old town's stilt houses.",
      "端午节，各街坊龙舟队在古城吊脚楼下的沱江上竞渡。",
    ],
    [est("2026-06-19"), est("2027-06-09")],
    ["Rivière Tuo", "Tuo River", "沱江"],
    { niche: ["culture", "photography"], crowd: "dense", popularityScore: 45 },
  ),
  ev(
    "fenghuang-ganqiu",
    "fenghuang",
    "festival",
    [
      "Ganqiu, la fête miao de l'automne",
      "Miao Ganqiu autumn festival",
      "苗族赶秋节",
    ],
    [
      "Au début de l'automne, les Miao de l'ouest du Hunan fêtent les récoltes : grandes balançoires à huit places, tambours et chants.",
      "At the start of autumn, the Miao of western Hunan celebrate the harvest: eight-seat swings, drums and songs.",
      "立秋时节，湘西苗族庆祝丰收：打八人秋、击鼓、对歌。",
    ],
    [est("2026-08-07"), est("2027-08-08")],
    ["Villages miao du Xiangxi", "Miao villages of Xiangxi", "湘西苗寨"],
    { niche: ["culture", "local"], popularityScore: 32 },
  ),

  // ===== ZHANGZHOU =====
  ev(
    "zhangzhou-kaizhang-shengwang",
    "zhangzhou",
    "religious",
    ["Anniversaire du Roi fondateur", "Founding King's Birthday", "开漳圣王诞"],
    [
      "Les temples de Zhangzhou honorent Chen Yuanguang, fondateur de la ville sous les Tang, avec processions et opéra.",
      "Zhangzhou's temples honour Chen Yuanguang, who founded the city under the Tang, with processions and opera.",
      "漳州各庙纪念唐代开漳的陈元光，举行巡安与戏剧演出。",
    ],
    [est("2026-04-03"), est("2027-03-23")],
    ["Temple Weihui", "Weihui Temple", "威惠庙"],
    { ...faith, popularityScore: 30 },
  ),
  ev(
    "zhangzhou-pinghe-pomelos",
    "zhangzhou",
    "food",
    [
      "Récolte des pomelos de Pinghe",
      "Pinghe pomelo harvest",
      "平和蜜柚采摘季",
    ],
    [
      "À l'automne, les collines de Pinghe se couvrent de pomelos à chair miel, l'une des grandes productions du sud du Fujian.",
      "In autumn, the Pinghe hills are heavy with honey pomelos, one of southern Fujian's great crops.",
      "秋季，平和山间琯溪蜜柚挂满枝头，是闽南重要特产。",
    ],
    [est("2026-09-01", "2026-10-31"), est("2027-09-01", "2027-10-31")],
    ["District de Pinghe", "Pinghe County", "平和县"],
    { ...food, popularityScore: 28 },
  ),
  ev(
    "zhangzhou-tulou-autumn",
    "zhangzhou",
    "festival",
    [
      "Automne aux tulou de Nanjing",
      "Autumn at the Nanjing tulou",
      "南靖土楼秋色",
    ],
    [
      "Rizières dorées et kakis autour des maisons fortes rondes de Tianluokeng et Yunshuiyao, inscrites au patrimoine mondial.",
      "Golden rice terraces and persimmons round the round earthen houses of Tianluokeng and Yunshuiyao, World Heritage sites.",
      "田螺坑与云水谣的圆形土楼周边稻田金黄、柿子挂枝，均为世界遗产。",
    ],
    [est("2026-10-01", "2026-11-15"), est("2027-10-01", "2027-11-15")],
    [
      "Tianluokeng, district de Nanjing",
      "Tianluokeng, Nanjing County",
      "南靖田螺坑",
    ],
    { ...nature, wikiTitle: "Fujian tulou", popularityScore: 42 },
  ),

  // ===== WUZHOU =====
  ev(
    "wuzhou-liubao-tea",
    "wuzhou",
    "food",
    ["Cueillette du thé Liubao", "Liubao tea harvest", "六堡茶春茶季"],
    [
      "Au printemps, les villages de Liubao cueillent le thé sombre vieilli qui fait la réputation de Wuzhou jusqu'en Malaisie.",
      "In spring, Liubao villages pick the aged dark tea that has made Wuzhou famous as far as Malaysia.",
      "春天，六堡镇采制黑茶，梧州六堡茶远销南洋。",
    ],
    [est("2026-03-20", "2026-04-30"), est("2027-03-20", "2027-04-30")],
    ["Bourg de Liubao, Cangwu", "Liubao town, Cangwu", "苍梧六堡镇"],
    { ...food, popularityScore: 28 },
  ),
  ev(
    "wuzhou-sanyuesan",
    "wuzhou",
    "festival",
    ["Sanyuesan à Wuzhou", "Sanyuesan in Wuzhou", "梧州三月三"],
    [
      "Jour férié du Guangxi : riz gluant de cinq couleurs, chants et foires dans les parcs le long de la Xi.",
      "A Guangxi holiday: five-colour sticky rice, songs and fairs in the parks along the Xi River.",
      "广西法定假日：五色糯米饭、山歌与西江沿岸公园里的游园会。",
    ],
    [on("2026-04-18", "2026-04-20"), on("2027-04-08", "2027-04-10")],
    ["Bords de la Xi", "Xi River banks", "西江沿岸"],
    {
      niche: ["culture", "local"],
      wikiTitle: "Zhuang people",
      popularityScore: 30,
    },
  ),
  ev(
    "wuzhou-qilou-night-market",
    "wuzhou",
    "food",
    [
      "Nuits d'été sous les qilou",
      "Summer nights under the qilou",
      "骑楼城夏夜",
    ],
    [
      "Les soirs d'été, la plus longue rue à arcades de Chine s'anime de stands de gelée de tortue et de musique cantonaise.",
      "On summer evenings, China's longest arcaded street fills with turtle-jelly stalls and Cantonese music.",
      "夏夜，全国最长的骑楼街摆满龟苓膏摊位，粤曲声声。",
    ],
    [est("2026-06-20", "2026-09-15"), est("2027-06-20", "2027-09-15")],
    ["Cité des qilou", "Qilou City", "梧州骑楼城"],
    { ...food, popularityScore: 30 },
  ),

  // ===== FOSHAN =====
  ev(
    "foshan-spring-flower-fair",
    "foshan",
    "festival",
    [
      "Foire aux fleurs du Nouvel An",
      "Lunar New Year flower fair",
      "佛山迎春花市",
    ],
    [
      "Les derniers jours avant le Nouvel An, les Cantonais « se promènent au marché aux fleurs » pour acheter kumquats, pêchers et orchidées.",
      "In the last days before New Year, the Cantonese stroll the flower fair to buy kumquats, peach branches and orchids.",
      "春节前几天，广府人“行花街”，买年桔、桃花与兰花。",
    ],
    [est("2026-02-12", "2026-02-16"), est("2027-02-01", "2027-02-05")],
    ["Chancheng", "Chancheng District", "禅城区"],
    { niche: ["culture", "local"], crowd: "dense", popularityScore: 40 },
  ),

  // ===== ZHUHAI =====
  ev(
    "zhuhai-marathon",
    "zhuhai",
    "sport",
    ["Marathon de Zhuhai", "Zhuhai Marathon", "珠海马拉松"],
    [
      "Course d'hiver sur la route des Amoureux, le long de la mer face à Macao.",
      "A winter race on Lovers' Road, along the sea facing Macao.",
      "冬季沿情侣路滨海奔跑，对望澳门。",
    ],
    [est("2027-12-12")],
    ["Route des Amoureux", "Lovers' Road", "情侣路"],
    { ...sport, popularityScore: 30 },
  ),
  ev(
    "zhuhai-spring-flower-fair",
    "zhuhai",
    "festival",
    [
      "Foire aux fleurs du Nouvel An",
      "Lunar New Year flower fair",
      "珠海迎春花市",
    ],
    [
      "Avant le Nouvel An, allées de kumquats, de mandariniers et de chrysanthèmes à acheter pour décorer la maison.",
      "Before New Year, rows of kumquats, mandarin trees and chrysanthemums to buy for decorating the home.",
      "春节前，年桔、桔树与菊花摆满花街，供市民选购装点新居。",
    ],
    [est("2026-02-12", "2026-02-16"), est("2027-02-01", "2027-02-05")],
    ["Xiangzhou", "Xiangzhou District", "香洲区"],
    { niche: ["culture", "local"], popularityScore: 30 },
  ),

  // ===== MACAO =====
  ev(
    "macao-fireworks-contest",
    "macao",
    "festival",
    [
      "Concours international de feux d'artifice",
      "Macao International Fireworks Display Contest",
      "澳门国际烟花比赛汇演",
    ],
    [
      "Depuis 1989, des équipes du monde entier tirent leurs feux au-dessus de la mer face à la tour de Macao, plusieurs soirs de septembre à début octobre.",
      "Since 1989, teams from around the world have fired their shows over the sea facing Macau Tower on several nights from September to early October.",
      "自1989年起，各国烟花队于九月至十月初多个晚上在澳门旅游塔前海面竞演。",
    ],
    [on("2026-09-12", "2026-10-04"), est("2027-09-11", "2027-10-03")],
    [
      "Front de mer de la tour de Macao",
      "Macau Tower waterfront",
      "澳门旅游塔对开海面",
    ],
    {
      niche: ["family", "photography"],
      crowd: "dense",
      eventPriority: "medium",
      popularityScore: 58,
    },
  ),
  ev(
    "macao-food-festival",
    "macao",
    "food",
    ["Festival gastronomique de Macao", "Macao Food Festival", "澳门美食节"],
    [
      "Plus de cent stands de cuisine macanaise, portugaise et asiatique, avec concerts, sur le terrain du port extérieur.",
      "Over a hundred stalls of Macanese, Portuguese and Asian food, with concerts, on the Outer Harbour grounds.",
      "外港填海区百余个摊位，汇集土生葡人、葡式与亚洲美食，另有音乐演出。",
    ],
    [est("2026-11-13", "2026-11-29"), est("2027-11-12", "2027-11-28")],
    ["Port extérieur", "Outer Harbour", "外港填海区"],
    { ...food, crowd: "dense", popularityScore: 45 },
  ),
  ev(
    "macao-a-ma-festival",
    "macao",
    "religious",
    ["Fête de la déesse A-Ma", "A-Ma Festival", "澳门天后诞"],
    [
      "Le 23e jour du 3e mois lunaire, pêcheurs et fidèles célèbrent la déesse de la mer qui a donné son nom à Macao, au temple A-Ma.",
      "On the 23rd day of the 3rd lunar month, fishermen and worshippers celebrate the sea goddess who gave Macao its name, at A-Ma Temple.",
      "农历三月二十三，渔民与信众在妈阁庙庆祝天后诞，澳门之名亦源于此。",
    ],
    [on("2026-05-09"), on("2027-04-29")],
    ["Temple A-Ma", "A-Ma Temple", "妈阁庙"],
    { ...faith, wikiTitle: "A-Ma Temple", crowd: "dense", popularityScore: 45 },
  ),

  // ===== QINGDAO =====
  ev(
    "qingdao-marathon",
    "qingdao",
    "sport",
    ["Marathon de Qingdao", "Qingdao Marathon", "青岛马拉松"],
    [
      "Vingt-cinq mille coureurs sur la côte, entre la baie de Fushan et le quartier olympique de la voile.",
      "Twenty-five thousand runners on the coast, between Fushan Bay and the Olympic sailing district.",
      "两万五千名跑者沿海岸奔跑，串联浮山湾与奥帆中心。",
    ],
    [on("2026-04-19"), est("2027-04-18")],
    ["Baie de Fushan", "Fushan Bay", "浮山湾"],
    { ...sport, popularityScore: 38 },
  ),
  ev(
    "qingdao-zhongshan-park-blossoms",
    "qingdao",
    "festival",
    [
      "Cerisiers du parc Zhongshan",
      "Cherry blossoms in Zhongshan Park",
      "中山公园樱花会",
    ],
    [
      "Mi-avril, la longue allée de cerisiers du parc Zhongshan attire tout Qingdao, de jour comme de nuit.",
      "In mid-April, Zhongshan Park's long cherry avenue draws all of Qingdao, day and night.",
      "四月中旬，中山公园的樱花长廊吸引全城市民日夜赏花。",
    ],
    [est("2026-04-08", "2026-04-25"), est("2027-04-08", "2027-04-25")],
    ["Parc Zhongshan", "Zhongshan Park", "中山公园"],
    { ...nature, crowd: "dense", popularityScore: 40 },
  ),

  // ===== WUHAN =====
  ev(
    "wuhan-marathon",
    "wuhan",
    "sport",
    ["Marathon de Wuhan", "Wuhan Marathon", "武汉马拉松"],
    [
      "Trente mille coureurs, départ sur la rive nord du Yangzi et arrivée sur la rive sud, en pleine saison des cerisiers.",
      "Thirty thousand runners, starting on the Yangtze's north bank and finishing on the south, in the middle of cherry season.",
      "三万名跑者长江北岸起跑、南岸冲刺，正值樱花季。",
    ],
    [on("2026-03-22"), est("2027-03-21")],
    ["Avenue Yanjiang", "Yanjiang Avenue", "沿江大道"],
    { ...sport, popularityScore: 42 },
  ),
  ev(
    "wuhan-yangtze-crossing",
    "wuhan",
    "sport",
    ["Traversée du Yangzi à la nage", "Yangtze crossing swim", "武汉渡江节"],
    [
      "Chaque été, des milliers de nageurs traversent le Yangzi entre Hankou et Wuchang, sous le pont de 1957.",
      "Each summer, thousands of swimmers cross the Yangtze between Hankou and Wuchang, below the 1957 bridge.",
      "每年夏天，数千人在1957年长江大桥下横渡长江，往返汉口与武昌。",
    ],
    [est("2026-07-16"), est("2027-07-16")],
    ["Pont du Yangzi de Wuhan", "Wuhan Yangtze River Bridge", "武汉长江大桥"],
    { ...sport, wikiTitle: "Wuhan Yangtze River Bridge", popularityScore: 40 },
  ),
  ev(
    "wuhan-east-lake-lotus",
    "wuhan",
    "festival",
    ["Lotus du lac de l'Est", "Lotus at East Lake", "东湖荷花"],
    [
      "En juillet, les étangs de lotus du lac de l'Est fleurissent ; les promeneurs viennent tôt le matin, avant la chaleur.",
      "In July, East Lake's lotus ponds bloom; walkers come early in the morning, before the heat.",
      "七月，东湖荷塘盛开，游人多在清晨避暑观荷。",
    ],
    [est("2026-06-25", "2026-08-15"), est("2027-06-25", "2027-08-15")],
    ["Lac de l'Est", "East Lake", "东湖"],
    { ...nature, popularityScore: 35 },
  ),

  // ===== CHANGSHA =====
  ev(
    "changsha-cherry-blossoms",
    "changsha",
    "festival",
    [
      "Cerisiers du jardin botanique forestier",
      "Cherry blossoms at the Forest Botanical Garden",
      "湖南省森林植物园樱花节",
    ],
    [
      "En mars, des milliers de cerisiers fleurissent autour du lac du jardin botanique forestier du Hunan.",
      "In March, thousands of cherry trees bloom round the lake of the Hunan Forest Botanical Garden.",
      "三月，湖南省森林植物园湖畔数千株樱花盛开。",
    ],
    [est("2026-03-08", "2026-04-05"), est("2027-03-08", "2027-04-05")],
    [
      "Jardin botanique forestier du Hunan",
      "Hunan Forest Botanical Garden",
      "湖南省森林植物园",
    ],
    { ...nature, crowd: "dense", popularityScore: 40 },
  ),
  ev(
    "changsha-liuyang-fireworks",
    "changsha",
    "festival",
    [
      "Festival des feux d'artifice de Liuyang",
      "Liuyang Fireworks Festival",
      "浏阳国际花炮节",
    ],
    [
      "Liuyang, capitale mondiale du feu d'artifice, à une heure de Changsha, organise de grands spectacles pyrotechniques au bord de sa rivière.",
      "Liuyang, the world's fireworks capital, an hour from Changsha, stages big pyrotechnic shows by its river.",
      "距长沙一小时车程的“烟花之乡”浏阳在河畔举办大型焰火表演。",
    ],
    [est("2026-10-30", "2026-11-01"), est("2027-10-29", "2027-10-31")],
    ["Liuyang", "Liuyang", "浏阳"],
    { niche: ["family", "photography"], crowd: "extreme", popularityScore: 50 },
  ),

  // ===== XIANGYANG =====
  ev(
    "xiangyang-zhuge-liang-festival",
    "xiangyang",
    "festival",
    [
      "Fête de Zhuge Liang à Gulongzhong",
      "Zhuge Liang festival at Gulongzhong",
      "古隆中诸葛亮文化节",
    ],
    [
      "À Gulongzhong, où le stratège des Trois Royaumes vécut retiré, spectacles, cérémonies et reconstitutions célèbrent Zhuge Liang.",
      "At Gulongzhong, where the Three Kingdoms strategist lived in retreat, shows, ceremonies and re-enactments celebrate Zhuge Liang.",
      "三国谋士诸葛亮隐居的古隆中，以演出、祭典与情景再现纪念诸葛亮。",
    ],
    [est("2026-04-18", "2026-04-25"), est("2027-04-17", "2027-04-24")],
    ["Gulongzhong", "Gulongzhong", "古隆中"],
    { niche: ["culture"], popularityScore: 32 },
  ),
  ev(
    "xiangyang-wall-lanterns",
    "xiangyang",
    "lantern",
    [
      "Lanternes des remparts de Xiangyang",
      "Xiangyang wall lanterns",
      "襄阳古城灯会",
    ],
    [
      "Pour le Nouvel An, les remparts de la vieille ville et leurs douves s'illuminent de lanternes jusqu'à la fête des Lanternes.",
      "For New Year, the old city walls and moat are lit with lanterns up to the Lantern Festival.",
      "春节至元宵，襄阳古城墙与护城河灯火璀璨。",
    ],
    [est("2026-02-10", "2026-03-05"), est("2027-01-30", "2027-02-22")],
    ["Remparts de Xiangyang", "Xiangyang city walls", "襄阳古城墙"],
    { niche: ["culture", "photography"], popularityScore: 35 },
  ),
  ev(
    "xiangyang-han-river-autumn",
    "xiangyang",
    "festival",
    ["Automne sur la Han", "Autumn on the Han River", "汉江秋色"],
    [
      "En automne, les bords de la Han et l'île Yuliang offrent les plus belles promenades de la ville, au coucher du soleil.",
      "In autumn, the Han River banks and Yuliang Island offer the city's finest walks at sunset.",
      "秋日黄昏，汉江两岸与鱼梁洲是襄阳最美的散步去处。",
    ],
    [est("2026-10-15", "2026-11-30"), est("2027-10-15", "2027-11-30")],
    ["Île Yuliang", "Yuliang Island", "鱼梁洲"],
    { ...nature, crowd: "calme", popularityScore: 25 },
  ),

  // ===== ZHENGZHOU =====
  ev(
    "zhengzhou-huangdi-ceremony",
    "zhengzhou",
    "festival",
    [
      "Hommage à l'Empereur jaune à Xinzheng",
      "Yellow Emperor ceremony at Xinzheng",
      "黄帝故里拜祖大典",
    ],
    [
      "Le troisième jour du troisième mois lunaire, des milliers de Chinois du monde entier rendent hommage à l'Empereur jaune sur sa terre natale supposée.",
      "On the third day of the third lunar month, thousands of Chinese from around the world honour the Yellow Emperor at his reputed birthplace.",
      "农历三月初三，海内外数千华人齐聚黄帝故里，共拜人文始祖。",
    ],
    [on("2026-04-19"), est("2027-04-09")],
    [
      "Terre natale de l'Empereur jaune, Xinzheng",
      "Yellow Emperor's hometown, Xinzheng",
      "新郑黄帝故里",
    ],
    {
      niche: ["culture", "spiritual"],
      crowd: "dense",
      wikiTitle: "Yellow Emperor",
      popularityScore: 45,
    },
  ),
  ev(
    "zhengzhou-marathon",
    "zhengzhou",
    "sport",
    ["Marathon de Zhengzhou", "Zhengzhou Marathon", "郑州马拉松"],
    [
      "Le « marathon des patronymes » : médailles à son nom de famille, opéra du Henan et kung-fu le long du parcours.",
      'The "surname marathon": medals engraved with your family name, Henan opera and kung fu along the route.',
      "“姓氏马拉松”：姓氏奖牌，沿途豫剧与功夫表演。",
    ],
    [est("2026-04-12"), est("2027-04-11")],
    ["Zhengdong", "Zhengdong New District", "郑东新区"],
    { ...sport, popularityScore: 32 },
  ),

  // ===== CHENGDE =====
  ev(
    "chengde-puning-cham",
    "chengde",
    "religious",
    [
      "Danses cham du temple Puning",
      "Cham dances at Puning Temple",
      "普宁寺跳布扎",
    ],
    [
      "Pendant la quinzaine du Nouvel An, les lamas du temple Puning dansent masqués pour chasser les démons, une tradition des temples impériaux.",
      "During the New Year fortnight, the lamas of Puning Temple dance in masks to drive out demons, a tradition of the imperial temples.",
      "正月期间，普宁寺喇嘛戴面具跳布扎驱邪，延续外八庙传统。",
    ],
    [est("2026-03-01", "2026-03-03"), est("2027-02-18", "2027-02-20")],
    ["Temple Puning", "Puning Temple", "普宁寺"],
    { ...faith, wikiTitle: "Puning Temple", popularityScore: 38 },
  ),
  ev(
    "chengde-mountain-resort-lotus",
    "chengde",
    "festival",
    [
      "Lotus de la résidence de montagne",
      "Lotus at the Mountain Resort",
      "避暑山庄荷花",
    ],
    [
      "En été, saison où les empereurs Qing fuyaient Pékin, les lotus fleurissent sur les lacs de la résidence de montagne.",
      "In summer, the season when Qing emperors fled Beijing, lotuses bloom on the Mountain Resort's lakes.",
      "盛夏正是清帝避暑时节，山庄湖区荷花盛开。",
    ],
    [est("2026-07-05", "2026-08-20"), est("2027-07-05", "2027-08-20")],
    ["Résidence de montagne", "Mountain Resort", "避暑山庄"],
    { ...nature, wikiTitle: "Chengde Mountain Resort", popularityScore: 42 },
  ),
  ev(
    "chengde-autumn-colors",
    "chengde",
    "festival",
    [
      "Automne aux temples extérieurs",
      "Autumn at the Outlying Temples",
      "外八庙秋色",
    ],
    [
      "Début octobre, érables et peupliers jaunissent autour des temples tibétains construits par les Qing face à la résidence.",
      "In early October, maples and poplars turn gold round the Tibetan-style temples the Qing built facing the resort.",
      "十月初，清代藏式外八庙周边枫杨转黄。",
    ],
    [est("2026-09-28", "2026-10-25"), est("2027-09-28", "2027-10-25")],
    ["Temples extérieurs", "Outlying Temples", "外八庙"],
    { ...nature, popularityScore: 35 },
  ),

  // ===== DALIAN =====
  ev(
    "dalian-acacia-festival",
    "dalian",
    "festival",
    ["Fleurs d'acacia de Dalian", "Dalian acacia blossoms", "大连槐花节"],
    [
      "Fin mai, les robiniers blancs embaument les rues et les collines de Dalian ; on cuisine même les fleurs en beignets.",
      "In late May, white locust trees scent Dalian's streets and hills; the flowers are even cooked into fritters.",
      "五月下旬，洋槐花香飘满大连街巷山坡，槐花还能做成饼。",
    ],
    [est("2026-05-15", "2026-06-05"), est("2027-05-15", "2027-06-05")],
    ["Parc Binhai", "Binhai Park", "滨海路"],
    { ...nature, popularityScore: 32 },
  ),
  ev(
    "dalian-fashion-festival",
    "dalian",
    "art",
    [
      "Festival international de la mode",
      "Dalian International Fashion Festival",
      "大连国际服装节",
    ],
    [
      "Défilés, salon et grande parade d'ouverture : Dalian célèbre la mode chaque fin d'été depuis 1988.",
      "Catwalks, a trade fair and a big opening parade: Dalian has celebrated fashion every late summer since 1988.",
      "自1988年起，大连每年夏末以时装秀、博览会与开幕巡游庆祝服装节。",
    ],
    [est("2026-08-28", "2026-09-05"), est("2027-08-27", "2027-09-04")],
    ["Place Xinghai", "Xinghai Square", "星海广场"],
    { niche: ["culture"], popularityScore: 30 },
  ),

  // ===== HOHHOT =====
  ev(
    "hohhot-dazhao-cham",
    "hohhot",
    "religious",
    [
      "Danses cham du temple Dazhao",
      "Cham dances at Dazhao Temple",
      "大召寺查玛舞",
    ],
    [
      "Au premier mois lunaire, les lamas du plus ancien temple de Hohhot dansent masqués devant les fidèles.",
      "In the first lunar month, the lamas of Hohhot's oldest temple dance in masks before the faithful.",
      "正月里，呼和浩特最古老的大召寺喇嘛戴面具跳查玛。",
    ],
    [est("2026-03-02", "2026-03-03"), est("2027-02-19", "2027-02-20")],
    ["Temple Dazhao", "Dazhao Temple", "大召寺"],
    { ...faith, popularityScore: 35 },
  ),
  ev(
    "hohhot-xilamuren-summer",
    "hohhot",
    "festival",
    [
      "Été dans la prairie de Xilamuren",
      "Summer on the Xilamuren grassland",
      "希拉穆仁草原夏季",
    ],
    [
      "En juillet et août, la prairie au nord de Hohhot verdit : yourtes, chevaux, lutte et chants mongols.",
      "In July and August, the grassland north of Hohhot turns green: yurts, horses, wrestling and Mongolian songs.",
      "七八月，呼和浩特以北的草原一片碧绿：蒙古包、骏马、搏克与长调。",
    ],
    [est("2026-07-01", "2026-08-31"), est("2027-07-01", "2027-08-31")],
    ["Prairie de Xilamuren", "Xilamuren grassland", "希拉穆仁草原"],
    { ...nature, niche: ["nature", "culture"], popularityScore: 45 },
  ),
  ev(
    "hohhot-marathon",
    "hohhot",
    "sport",
    ["Marathon de Hohhot", "Hohhot Marathon", "呼和浩特马拉松"],
    [
      "Course de fin d'été dans la capitale de la Mongolie intérieure, au frais des plateaux.",
      "A late-summer race in Inner Mongolia's capital, in the cool of the plateau.",
      "夏末在内蒙古首府高原凉爽中奔跑。",
    ],
    [est("2026-08-23"), est("2027-08-22")],
    ["Centre de Hohhot", "Central Hohhot", "呼和浩特市区"],
    { ...sport, popularityScore: 28 },
  ),

  // ===== URUMQI =====
  ev(
    "urumqi-corban",
    "urumqi",
    "religious",
    ["Fête du sacrifice (Corban)", "Corban Festival (Eid al-Adha)", "古尔邦节"],
    [
      "Prières, visites familiales et danses autour du Grand Bazar international d'Erdaoqiao.",
      "Prayers, family visits and dancing round the Erdaoqiao International Grand Bazaar.",
      "二道桥国际大巴扎一带礼拜、走亲访友、载歌载舞。",
    ],
    [est("2026-05-27", "2026-05-29"), est("2027-05-17", "2027-05-19")],
    ["Erdaoqiao", "Erdaoqiao", "二道桥"],
    { ...faith, crowd: "dense", popularityScore: 40 },
  ),
  ev(
    "urumqi-nowruz",
    "urumqi",
    "festival",
    ["Norouz à Urumqi", "Nowruz in Urumqi", "乌鲁木齐诺鲁孜节"],
    [
      "Ouïghours, Kazakhs et Kirghizes fêtent l'équinoxe avec la soupe de Norouz, chants et jeux équestres en banlieue.",
      "Uyghurs, Kazakhs and Kyrgyz mark the equinox with Nowruz soup, songs and horseback games on the outskirts.",
      "维吾尔、哈萨克、柯尔克孜等民族在春分喝诺鲁孜粥、唱歌，郊外举行马上游戏。",
    ],
    [on("2026-03-21"), on("2027-03-21")],
    ["Urumqi et environs", "Urumqi and outskirts", "乌鲁木齐及周边"],
    { wikiTitle: "Nowruz", niche: ["culture", "local"], popularityScore: 35 },
  ),
  ev(
    "urumqi-ski-season",
    "urumqi",
    "sport",
    ["Saison de ski du Tianshan", "Tianshan ski season", "天山滑雪季"],
    [
      "À une heure de la ville, les stations de la vallée de Nanshan ouvrent de novembre à mars sur une neige poudreuse et sèche.",
      "An hour from the city, the Nanshan valley resorts open from November to March on dry powder snow.",
      "距市区一小时的南山滑雪场，十一月至次年三月粉雪干爽。",
    ],
    [est("2026-12-01", "2027-02-28"), est("2027-12-01", "2028-02-27")],
    ["Vallée de Nanshan", "Nanshan valley", "南山"],
    { niche: ["sport", "nature"], popularityScore: 40 },
  ),

  // ===== YINCHUAN =====
  ev(
    "yinchuan-helan-wine-harvest",
    "yinchuan",
    "food",
    [
      "Vendanges au pied du Helan",
      "Grape harvest below the Helan Mountains",
      "贺兰山东麓葡萄采收季",
    ],
    [
      "Septembre et octobre, les domaines viticoles du Ningxia vendangent ; beaucoup ouvrent leurs caves aux visiteurs.",
      "In September and October, Ningxia's wine estates harvest; many open their cellars to visitors.",
      "九十月，宁夏酒庄采收葡萄，许多酒庄向游客开放。",
    ],
    [est("2026-09-05", "2026-10-20"), est("2027-09-05", "2027-10-20")],
    ["Contreforts du Helan", "Helan Mountains foothills", "贺兰山东麓"],
    { ...food, popularityScore: 40 },
  ),
  ev(
    "yinchuan-sand-lake-birds",
    "yinchuan",
    "festival",
    [
      "Oiseaux migrateurs du lac de Sable",
      "Migratory birds at Sand Lake",
      "沙湖候鸟季",
    ],
    [
      "Au printemps, hérons, cygnes et oies font halte au lac de Sable, entre dunes et roseaux.",
      "In spring, herons, swans and geese stop over at Sand Lake, between dunes and reeds.",
      "春季，白鹭、天鹅与大雁在沙湖的沙丘与芦苇间停歇。",
    ],
    [est("2026-04-01", "2026-05-31"), est("2027-04-01", "2027-05-31")],
    ["Lac de Sable", "Sand Lake", "沙湖"],
    { ...nature, niche: ["nature", "family"], popularityScore: 35 },
  ),

  // ===== LANZHOU =====
  ev(
    "lanzhou-eid-al-fitr",
    "lanzhou",
    "religious",
    ["Fête de la rupture du jeûne", "Eid al-Fitr", "兰州开斋节"],
    [
      "Fin du ramadan chez les Hui de Lanzhou : prière dans les mosquées, visites familiales et pâtisseries frites.",
      "The end of Ramadan for Lanzhou's Hui: prayers in the mosques, family visits and fried pastries.",
      "兰州回族开斋节：清真寺会礼、走亲访友、炸油香。",
    ],
    [est("2026-03-20"), est("2027-03-10")],
    ["Mosquées de Lanzhou", "Lanzhou mosques", "兰州各清真寺"],
    { ...faith, popularityScore: 30 },
  ),
  ev(
    "lanzhou-eid-al-adha",
    "lanzhou",
    "religious",
    ["Fête du sacrifice (Corban)", "Eid al-Adha (Corban)", "兰州古尔邦节"],
    [
      "Prière collective, sacrifice du mouton et repas partagé dans les quartiers hui le long du fleuve Jaune.",
      "Collective prayer, the sacrifice of a sheep and a shared meal in the Hui neighbourhoods along the Yellow River.",
      "黄河沿岸回族社区集体礼拜、宰牲、共享节日饭菜。",
    ],
    [est("2026-05-27"), est("2027-05-17")],
    ["Quartiers hui de Lanzhou", "Hui quarters of Lanzhou", "兰州回族社区"],
    { ...faith, popularityScore: 28 },
  ),

  // ===== SHANGRI-LA =====
  ev(
    "shangrila-saga-dawa",
    "shangri-la",
    "religious",
    ["Saga Dawa à Songzanlin", "Saga Dawa at Songzanlin", "松赞林寺萨嘎达瓦节"],
    [
      "Pendant le mois saint, les pèlerins font la kora autour du monastère et de la colline aux drapeaux de prière.",
      "During the holy month, pilgrims walk the kora round the monastery and the prayer-flag hill.",
      "圣月期间，信众绕松赞林寺与经幡山转经。",
    ],
    [on("2026-05-17", "2026-05-31"), est("2027-05-06", "2027-05-20")],
    [
      "Monastère Ganden Sumtseling",
      "Ganden Sumtseling Monastery",
      "噶丹·松赞林寺",
    ],
    { ...faith, wikiTitle: "Ganden Sumtseling Monastery", popularityScore: 38 },
  ),

  // ===== JINAN =====
  ev(
    "jinan-qianfoshan-fair",
    "jinan",
    "festival",
    [
      "Foire de la colline aux Mille Bouddhas",
      "Thousand Buddha Mountain fair",
      "千佛山重阳庙会",
    ],
    [
      "Autour du Double Neuf, une semaine de foire au pied de la colline aux Mille Bouddhas : artisanat, en-cas et ascension en famille.",
      "Around Double Ninth, a week-long fair at the foot of Thousand Buddha Mountain: crafts, snacks and family climbs.",
      "重阳节前后，千佛山下举行为期一周的庙会：手工艺、小吃与登高。",
    ],
    [est("2026-10-15", "2026-10-21"), est("2027-10-05", "2027-10-11")],
    ["Colline aux Mille Bouddhas", "Thousand Buddha Mountain", "千佛山"],
    { niche: ["culture", "local"], crowd: "dense", popularityScore: 40 },
  ),
  ev(
    "jinan-daming-lake-lotus",
    "jinan",
    "festival",
    ["Lotus du lac Daming", "Lotus on Daming Lake", "大明湖荷花"],
    [
      "En juillet, les lotus couvrent le lac Daming, fleur emblème de Jinan ; promenades en barque au milieu des feuilles.",
      "In July, lotuses cover Daming Lake, Jinan's emblem flower; boat rides through the leaves.",
      "七月，济南市花荷花铺满大明湖，可乘船穿行荷叶间。",
    ],
    [est("2026-06-25", "2026-08-15"), est("2027-06-25", "2027-08-15")],
    ["Lac Daming", "Daming Lake", "大明湖"],
    { ...nature, wikiTitle: "Daming Lake", popularityScore: 38 },
  ),
  ev(
    "jinan-baotu-lanterns",
    "jinan",
    "lantern",
    [
      "Lanternes de la source Baotu",
      "Baotu Spring lantern show",
      "趵突泉花灯会",
    ],
    [
      "Pour le Nouvel An, la plus célèbre des sources de Jinan s'entoure de lanternes géantes reflétées dans l'eau.",
      "For New Year, Jinan's most famous spring is ringed with giant lanterns reflected in the water.",
      "春节期间，济南最著名的趵突泉被巨型花灯环绕，倒映水中。",
    ],
    [est("2026-02-10", "2026-03-10"), est("2027-01-30", "2027-02-28")],
    ["Source Baotu", "Baotu Spring", "趵突泉"],
    {
      niche: ["culture", "family"],
      crowd: "dense",
      wikiTitle: "Baotu Spring",
      popularityScore: 45,
    },
  ),

  // ===== NANCHANG =====
  ev(
    "nanchang-poyang-birds",
    "nanchang",
    "festival",
    [
      "Grues et oies du lac Poyang",
      "Cranes and geese of Poyang Lake",
      "鄱阳湖候鸟季",
    ],
    [
      "L'hiver, le plus grand lac d'eau douce de Chine accueille grues blanches et oies par centaines de milliers, aux portes de Nanchang.",
      "In winter, China's largest freshwater lake hosts Siberian cranes and geese by the hundred thousand, on Nanchang's doorstep.",
      "冬季，南昌近郊的中国最大淡水湖鄱阳湖迎来数十万只白鹤与雁鸭。",
    ],
    [est("2026-11-20", "2027-02-15"), est("2027-11-20", "2028-02-15")],
    ["Wuxing, lac Poyang", "Wuxing, Poyang Lake", "鄱阳湖五星白鹤保护小区"],
    { ...nature, wikiTitle: "Poyang Lake", popularityScore: 42 },
  ),
  ev(
    "nanchang-wanshou-temple-fair",
    "nanchang",
    "religious",
    [
      "Foire du palais Wanshou de Xishan",
      "Xishan Wanshou Palace fair",
      "西山万寿宫庙会",
    ],
    [
      "Au huitième mois lunaire, des pèlerins de tout le Jiangxi viennent honorer Xu Xun, le taoïste qui dompta les crues.",
      "In the eighth lunar month, pilgrims from all over Jiangxi come to honour Xu Xun, the Taoist who tamed the floods.",
      "农历八月，江西各地信众前来朝拜治水的道教真君许逊。",
    ],
    [est("2026-09-12", "2026-10-10"), est("2027-09-01", "2027-09-30")],
    ["Palais Wanshou, Xishan", "Wanshou Palace, Xishan", "西山万寿宫"],
    { ...faith, crowd: "dense", popularityScore: 35 },
  ),
  ev(
    "nanchang-tengwang-lanterns",
    "nanchang",
    "lantern",
    [
      "Lanternes du pavillon du Prince Teng",
      "Lanterns at the Pavilion of Prince Teng",
      "滕王阁灯会",
    ],
    [
      "Au Nouvel An, le pavillon chanté par Wang Bo et les quais de la Gan s'illuminent de lanternes et de spectacles de lumière.",
      "At New Year, the pavilion sung by Wang Bo and the Gan River quays light up with lanterns and light shows.",
      "春节期间，王勃笔下的滕王阁与赣江沿岸花灯璀璨、灯光秀上演。",
    ],
    [est("2026-02-14", "2026-03-05"), est("2027-02-03", "2027-02-22")],
    ["Pavillon du Prince Teng", "Pavilion of Prince Teng", "滕王阁"],
    {
      niche: ["culture", "photography"],
      wikiTitle: "Pavilion of Prince Teng",
      popularityScore: 40,
    },
  ),

  // ===== FUZHOU =====
  ev(
    "fuzhou-jasmine-season",
    "fuzhou",
    "food",
    ["Saison du jasmin de Fuzhou", "Fuzhou jasmine season", "福州茉莉花季"],
    [
      "L'été, les champs de jasmin fleurissent le long de la Min ; on mêle les fleurs au thé vert pour faire le célèbre thé au jasmin.",
      "In summer, jasmine fields bloom along the Min; the flowers are layered with green tea to make the famous jasmine tea.",
      "夏季，闽江沿岸茉莉花田盛开，花朵与绿茶窨制成著名的茉莉花茶。",
    ],
    [est("2026-06-15", "2026-09-10"), est("2027-06-15", "2027-09-10")],
    [
      "Fermes de jasmin de Cangshan",
      "Cangshan jasmine farms",
      "仓山茉莉花茶园",
    ],
    { ...food, popularityScore: 30 },
  ),
  ev(
    "fuzhou-lychee-season",
    "fuzhou",
    "food",
    ["Saison des litchis", "Lychee season", "福州荔枝季"],
    [
      "En juillet, les vieux litchis de Fuzhou, ville surnommée aussi la cité des banians, donnent leurs fruits sur les marchés.",
      "In July, Fuzhou's old lychee trees fill the markets with fruit.",
      "七月，福州古荔枝树结果，市场上荔枝飘香。",
    ],
    [est("2026-07-01", "2026-08-05"), est("2027-07-01", "2027-08-05")],
    ["Marchés de Fuzhou", "Fuzhou markets", "福州各市场"],
    { ...food, popularityScore: 28 },
  ),

  // ===== NANNING =====
  ev(
    "nanning-folk-song-festival",
    "nanning",
    "music",
    [
      "Festival international des chants populaires",
      "Nanning International Folk Song Festival",
      "南宁国际民歌艺术节",
    ],
    [
      "Chanteurs zhuang et d'Asie du Sud-Est se succèdent sur scène lors d'une grande soirée et de concerts en ville.",
      "Zhuang and Southeast Asian singers take the stage in a big gala and concerts around town.",
      "壮族与东南亚歌手同台，举办大型晚会与城市音乐会。",
    ],
    [est("2026-09-16", "2026-09-20"), est("2027-09-15", "2027-09-19")],
    [
      "Grand théâtre du Guangxi",
      "Guangxi Culture and Art Center",
      "广西文化艺术中心",
    ],
    { niche: ["culture"], popularityScore: 35 },
  ),
  ev(
    "nanning-marathon",
    "nanning",
    "sport",
    ["Marathon de Nanning", "Nanning Marathon", "南宁马拉松"],
    [
      "Course d'hiver dans la « ville verte », le long de la rivière Yong.",
      'A winter race through the "green city", along the Yong River.',
      "冬日在“绿城”南宁沿邕江奔跑。",
    ],
    [est("2026-12-13"), est("2027-12-12")],
    ["Bords de la Yong", "Yong River banks", "邕江两岸"],
    { ...sport, popularityScore: 28 },
  ),

  // ===== TAIYUAN =====
  ev(
    "taiyuan-jinci-temple-fair",
    "taiyuan",
    "religious",
    ["Foire du temple Jinci", "Jinci Temple fair", "晋祠庙会"],
    [
      "En été, le temple Jinci, aux salles des Song et aux sources millénaires, accueille opéra du Shanxi, marchés et offrandes.",
      "In summer, Jinci Temple, with its Song halls and ancient springs, hosts Shanxi opera, markets and offerings.",
      "夏季，拥有宋代殿宇与千年古泉的晋祠举行庙会，演晋剧、摆集市、供奉祭祀。",
    ],
    [est("2026-08-14", "2026-08-16"), est("2027-08-03", "2027-08-05")],
    ["Temple Jinci", "Jinci Temple", "晋祠"],
    { ...faith, wikiTitle: "Jinci Temple", popularityScore: 35 },
  ),
  ev(
    "taiyuan-lantern-show",
    "taiyuan",
    "lantern",
    [
      "Lanternes de la place Yingze",
      "Yingze Park lanterns",
      "太原迎泽公园灯会",
    ],
    [
      "Au Nouvel An, le grand parc du centre se remplit de lanternes, de shehuo et de stands de pâtes du Shanxi.",
      "At New Year, the big central park fills with lanterns, shehuo parades and Shanxi noodle stalls.",
      "春节期间，迎泽公园花灯满园，社火表演与山西面食摊位云集。",
    ],
    [est("2026-02-14", "2026-03-05"), est("2027-02-03", "2027-02-22")],
    ["Parc Yingze", "Yingze Park", "迎泽公园"],
    { niche: ["culture", "family"], crowd: "dense", popularityScore: 35 },
  ),
  ev(
    "taiyuan-chongshan-buddha-birthday",
    "taiyuan",
    "religious",
    [
      "Anniversaire du Bouddha au temple Chongshan",
      "Buddha's Birthday at Chongshan Temple",
      "崇善寺浴佛节",
    ],
    [
      "Les fidèles baignent la statue du Bouddha enfant dans le temple Ming au cœur de la vieille ville.",
      "Worshippers bathe the infant Buddha statue in the Ming temple at the heart of the old town.",
      "信众在老城中心的明代崇善寺为太子像浴佛。",
    ],
    [on("2026-05-24"), on("2027-05-13")],
    ["Temple Chongshan", "Chongshan Temple", "崇善寺"],
    { ...faith, popularityScore: 25 },
  ),

  // ===== HEFEI =====
  ev(
    "hefei-cherry-blossoms",
    "hefei",
    "festival",
    [
      "Cerisiers du mont Dashu",
      "Cherry blossoms at Dashu Mountain",
      "大蜀山樱花",
    ],
    [
      "En mars, les cerisiers fleurissent sur les pentes du mont Dashu et au jardin botanique de Hefei.",
      "In March, cherry trees bloom on the slopes of Dashu Mountain and in Hefei Botanical Garden.",
      "三月，大蜀山与合肥植物园樱花盛开。",
    ],
    [est("2026-03-10", "2026-04-05"), est("2027-03-10", "2027-04-05")],
    ["Mont Dashu", "Dashu Mountain", "大蜀山"],
    { ...nature, popularityScore: 32 },
  ),
  ev(
    "hefei-sanhe-new-year",
    "hefei",
    "festival",
    [
      "Nouvel An au bourg ancien de Sanhe",
      "New Year in Sanhe ancient town",
      "三河古镇年俗",
    ],
    [
      "Dans le bourg d'eau de Sanhe, ruelles décorées, danses du dragon et spécialités au riz gluant pendant le Nouvel An.",
      "In the water town of Sanhe, decorated lanes, dragon dances and sticky-rice treats over New Year.",
      "春节期间，三河古镇街巷张灯结彩，舞龙表演，米饺等小吃飘香。",
    ],
    [est("2026-02-17", "2026-03-03"), est("2027-02-06", "2027-02-20")],
    ["Bourg ancien de Sanhe", "Sanhe ancient town", "三河古镇"],
    { niche: ["culture", "local"], popularityScore: 32 },
  ),
  ev(
    "hefei-lotus-season",
    "hefei",
    "festival",
    ["Lotus du parc Baohe", "Lotus in Baohe Park", "包河荷花"],
    [
      "En été, les lotus fleurissent dans les douves du parc Baohe, autour du temple dédié au juge Bao.",
      "In summer, lotuses bloom in the moats of Baohe Park, round the temple dedicated to Judge Bao.",
      "夏季，包公祠所在的包河公园荷花满塘。",
    ],
    [est("2026-06-25", "2026-08-15"), est("2027-06-25", "2027-08-15")],
    ["Parc Baohe", "Baohe Park", "包河公园"],
    { ...nature, popularityScore: 28 },
  ),

  // ===== JIUZHAIGOU =====
  ev(
    "jiuzhaigou-losar",
    "jiuzhaigou",
    "religious",
    [
      "Losar dans les villages tibétains",
      "Losar in the Tibetan villages",
      "九寨沟藏历新年",
    ],
    [
      "Les villages tibétains de la vallée fêtent le Nouvel An : drapeaux de prière neufs, danses et repas en famille.",
      "The valley's Tibetan villages celebrate New Year: new prayer flags, dances and family meals.",
      "沟内藏寨欢度藏历新年：换新经幡、跳锅庄、阖家团聚。",
    ],
    [on("2026-02-18", "2026-02-20"), est("2027-02-07", "2027-02-09")],
    [
      "Villages tibétains de Jiuzhaigou",
      "Jiuzhaigou Tibetan villages",
      "九寨沟藏寨",
    ],
    { ...faith, wikiTitle: "Losar", popularityScore: 35 },
  ),
  ev(
    "jiuzhaigou-winter-ice",
    "jiuzhaigou",
    "festival",
    ["Cascades gelées de l'hiver", "Frozen waterfalls in winter", "九寨沟冰瀑"],
    [
      "En hiver, les cascades gèlent en colonnes de glace bleutée et les lacs restent clairs, avec peu de visiteurs.",
      "In winter, the waterfalls freeze into bluish ice columns and the lakes stay clear, with few visitors.",
      "冬季瀑布结成蓝色冰柱，海子依旧清澈，游客稀少。",
    ],
    [est("2026-12-15", "2027-02-28"), est("2027-12-15", "2028-02-28")],
    ["Vallée de Jiuzhaigou", "Jiuzhaigou Valley", "九寨沟景区"],
    { ...nature, crowd: "calme", popularityScore: 40 },
  ),
  ev(
    "jiuzhaigou-summer-lakes",
    "jiuzhaigou",
    "festival",
    ["Lacs turquoise de l'été", "Turquoise lakes in summer", "九寨沟夏季海子"],
    [
      "Avec la fonte des neiges, les cascades sont à leur plus fort et les lacs prennent leurs teintes les plus vives.",
      "With the snowmelt, the waterfalls run at their fullest and the lakes take on their brightest colours.",
      "冰雪消融，瀑布水量最大，海子色彩最为浓艳。",
    ],
    [est("2026-06-15", "2026-08-31"), est("2027-06-15", "2027-08-31")],
    ["Vallée de Jiuzhaigou", "Jiuzhaigou Valley", "九寨沟景区"],
    { ...nature, crowd: "dense", popularityScore: 45 },
  ),

  // ===== LUOYANG =====
  ev(
    "luoyang-white-horse-buddha-birthday",
    "luoyang",
    "religious",
    [
      "Anniversaire du Bouddha au temple du Cheval blanc",
      "Buddha's Birthday at White Horse Temple",
      "白马寺浴佛节",
    ],
    [
      "Le premier temple bouddhique de Chine célèbre la naissance du Bouddha : bain de la statue, récitations et foule de fidèles.",
      "China's first Buddhist temple celebrates the Buddha's birth: bathing the statue, chanting and crowds of worshippers.",
      "中国第一古刹白马寺庆祝佛诞：浴佛、诵经，信众云集。",
    ],
    [on("2026-05-24"), on("2027-05-13")],
    ["Temple du Cheval blanc", "White Horse Temple", "白马寺"],
    {
      ...faith,
      wikiTitle: "White Horse Temple",
      crowd: "dense",
      popularityScore: 42,
    },
  ),
  ev(
    "luoyang-guanlin-ceremony",
    "luoyang",
    "religious",
    [
      "Hommage à Guan Yu au Guanlin",
      "Guan Yu ceremony at Guanlin",
      "关林关公祭典",
    ],
    [
      "Au Guanlin, où repose la tête du général Guan Yu, une cérémonie traditionnelle honore le héros des Trois Royaumes au cinquième mois lunaire.",
      "At Guanlin, where General Guan Yu's head is buried, a traditional ceremony honours the Three Kingdoms hero in the fifth lunar month.",
      "关林葬有关羽首级，农历五月举行传统祭典，纪念这位三国英雄。",
    ],
    [est("2026-06-27"), est("2027-06-17")],
    ["Guanlin", "Guanlin Temple", "关林"],
    { ...faith, popularityScore: 32 },
  ),
  ev(
    "luoyang-wangcheng-lanterns",
    "luoyang",
    "lantern",
    ["Lanternes du parc Wangcheng", "Wangcheng Park lanterns", "王城公园灯会"],
    [
      "Pour le Nouvel An, le parc bâti sur la cité royale des Zhou accueille la grande fête des lanternes du Heluo.",
      "For New Year, the park built over the Zhou royal city hosts the great Heluo lantern show.",
      "春节期间，建于东周王城遗址上的王城公园举办河洛灯会。",
    ],
    [est("2026-02-14", "2026-03-05"), est("2027-02-03", "2027-02-22")],
    ["Parc Wangcheng", "Wangcheng Park", "王城公园"],
    { niche: ["culture", "family"], crowd: "dense", popularityScore: 40 },
  ),

  // ===== YANGSHUO =====
  ev(
    "yangshuo-osmanthus",
    "yangshuo",
    "festival",
    ["Floraison des osmanthes", "Osmanthus blossom", "桂花飘香"],
    [
      "En septembre, Guilin et Yangshuo, dont le nom vient de l'osmanthe, embaument le parfum de ces petites fleurs dorées.",
      "In September, Guilin and Yangshuo, named after the osmanthus, are fragrant with its small golden flowers.",
      "九月，以桂花得名的桂林与阳朔满城桂香。",
    ],
    [est("2026-09-10", "2026-10-10"), est("2027-09-10", "2027-10-10")],
    [
      "Rue de l'Ouest et vieux bourgs",
      "West Street and old towns",
      "西街与古镇",
    ],
    { ...nature, popularityScore: 35 },
  ),
  ev(
    "yangshuo-yulong-rice-fields",
    "yangshuo",
    "festival",
    [
      "Rizières dorées du Yulong",
      "Golden rice fields of the Yulong",
      "遇龙河金色稻田",
    ],
    [
      "Fin septembre et octobre, les rizières mûres entre les pitons karstiques du Yulong se parcourent à vélo ou en radeau de bambou.",
      "In late September and October, ripe rice fields between the Yulong's karst peaks can be explored by bike or bamboo raft.",
      "九月下旬至十月，遇龙河喀斯特峰丛间稻田金黄，可骑行或乘竹筏游览。",
    ],
    [est("2026-09-20", "2026-10-25"), est("2027-09-20", "2027-10-25")],
    ["Rivière Yulong", "Yulong River", "遇龙河"],
    { ...nature, popularityScore: 42 },
  ),
  ev(
    "yangshuo-li-river-dragon-boats",
    "yangshuo",
    "festival",
    ["Bateaux-dragons sur le Li", "Dragon boats on the Li River", "漓江龙舟赛"],
    [
      "Pour la fête des Bateaux-dragons, les villages du Li font courir leurs embarcations devant les pitons de Xingping et Yangshuo.",
      "For the Dragon Boat Festival, Li River villages race their boats below the peaks of Xingping and Yangshuo.",
      "端午节，漓江沿岸村寨在兴坪、阳朔的群峰下赛龙舟。",
    ],
    [est("2026-06-19"), est("2027-06-09")],
    ["Rivière Li", "Li River", "漓江"],
    {
      niche: ["culture", "photography"],
      crowd: "dense",
      wikiTitle: "Li River",
      popularityScore: 40,
    },
  ),
];
