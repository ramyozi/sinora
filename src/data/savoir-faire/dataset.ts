import type { SavoirFaire } from "./types";

const ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// Un savoir-faire par ville, choisi pour ce qu'on vient voir sur place :
// un geste, une saison, des lieux où le vivre. Les lieux renvoient aux
// fiches activités de l'appli, vérifiées par les tests.
export const savoirFaireDataset: SavoirFaire[] = [
  {
    slug: "the-longjing",
    citySlug: "hangzhou",
    family: "the",
    name: {
      fr: "Le thé vert Longjing",
      en: "Longjing green tea",
      zh: "西湖龙井茶",
    },
    short: { fr: "Thé vert", en: "Green tea", zh: "龙井" },
    hanzi: "西湖龙井",
    pinyin: "Xīhú Lóngjǐng",
    tagline: {
      fr: "Sur les collines au-dessus du lac de l'Ouest, les feuilles sont encore grillées à la main dans des woks en fonte.",
      en: "On the hills above West Lake, the leaves are still roasted by hand in iron woks.",
      zh: "西湖边的山坡上，茶农至今仍用铁锅手工炒茶。",
    },
    gesture: {
      fr: "La cueillette se fait au printemps : un bourgeon et une ou deux feuilles. Le jour même, le torréfacteur presse les feuilles contre la paroi brûlante du wok, à mains nues, pour les aplatir et arrêter l'oxydation. Les feuilles cueillies avant la fête de Qingming, début avril, sont les plus recherchées.",
      en: "Picking happens in spring: one bud and one or two leaves. The same day, the roaster presses the leaves against the hot wall of the wok with bare hands, to flatten them and stop oxidation. Leaves picked before the Qingming festival, in early April, are the most prized.",
      zh: "春天采摘一芽一叶或一芽二叶。当天，炒茶师傅徒手把茶叶压在滚烫的锅壁上，压扁定型，停止氧化。清明节前采的明前茶最为珍贵。",
    },
    months: [3, 4, 5],
    seasonNote: {
      fr: "La cueillette commence en mars. Les premières semaines donnent le thé le plus fin, et les villages sentent le thé grillé.",
      en: "Picking starts in March. The first weeks give the finest tea, and the villages smell of roasted leaves.",
      zh: "三月开采。头几周的茶最细嫩，村子里满是炒茶的香气。",
    },
    places: [
      "wv-hangzhou-longjing-dragon-well-tea-fields",
      "gen-china-national-tea-museum-1455677",
      "gen-west-lake-502371",
    ],
    day: [
      {
        time: "08:00",
        text: {
          fr: "Montée à pied vers le village de Longjing, à travers les plantations.",
          en: "Walk up to Longjing village through the plantations.",
          zh: "穿过茶园，步行上龙井村。",
        },
      },
      {
        time: "10:00",
        text: {
          fr: "Regarder une famille griller la récolte du matin, puis goûter.",
          en: "Watch a family roast the morning harvest, then taste it.",
          zh: "看茶农炒制当天早上采的茶，再品一杯。",
        },
      },
      {
        time: "13:00",
        text: {
          fr: "Déjeuner dans une ferme à thé : crevettes sautées au Longjing.",
          en: "Lunch at a tea farm: shrimp stir-fried with Longjing.",
          zh: "在茶农家吃午饭，尝一道龙井虾仁。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Musée national du thé de Chine, au pied des collines.",
          en: "China National Tea Museum, at the foot of the hills.",
          zh: "山脚下的中国茶叶博物馆。",
        },
      },
      {
        time: "18:00",
        text: {
          fr: "Coucher de soleil sur le lac de l'Ouest.",
          en: "Sunset over West Lake.",
          zh: "西湖看日落。",
        },
      },
    ],
    words: [
      {
        hanzi: "茶",
        pinyin: "chá",
        meaning: { fr: "thé", en: "tea", zh: "茶" },
      },
      {
        hanzi: "炒茶",
        pinyin: "chǎo chá",
        meaning: { fr: "griller le thé", en: "roast the tea", zh: "炒制茶叶" },
      },
      {
        hanzi: "明前茶",
        pinyin: "míngqián chá",
        meaning: {
          fr: "thé d'avant Qingming",
          en: "pre-Qingming tea",
          zh: "清明前采的茶",
        },
      },
    ],
    souvenirs: [
      {
        fr: "Une boîte de thé de la récolte de l'année, achetée chez le producteur.",
        en: "A tin of this year's harvest, bought from the grower.",
        zh: "一罐当年的新茶，直接向茶农买。",
      },
      {
        fr: "Un grand verre à thé : le Longjing se boit souvent ainsi, pour voir les feuilles.",
        en: "A tall tea glass: Longjing is often drunk this way, to watch the leaves.",
        zh: "一只玻璃茶杯：龙井常用玻璃杯泡，看茶叶舒展。",
      },
    ],
    wikiTitles: ["Longjing tea", "West Lake", "China National Tea Museum"],
  },
  {
    slug: "the-maofeng",
    citySlug: "huangshan",
    family: "the",
    name: {
      fr: "Le thé Huangshan Maofeng",
      en: "Huangshan Maofeng tea",
      zh: "黄山毛峰",
    },
    short: { fr: "Thé des monts", en: "Mountain tea", zh: "毛峰" },
    hanzi: "黄山毛峰",
    pinyin: "Huángshān Máofēng",
    tagline: {
      fr: "Dans la brume des monts Huang, un thé vert aux bourgeons duveteux, cueilli sur des pentes raides.",
      en: "In the mist of the Yellow Mountains, a green tea with downy buds, picked on steep slopes.",
      zh: "黄山云雾之中，采自陡坡、芽披白毫的绿茶。",
    },
    gesture: {
      fr: "Maofeng veut dire « pic duveteux » : les jeunes bourgeons sont couverts d'un fin duvet blanc. La brume presque permanente ralentit leur pousse, ce qui donne un thé doux et parfumé. Autour de Tangkou, au pied de la montagne, les producteurs vendent leur récolte directement.",
      en: 'Maofeng means "downy peak": the young buds are covered in fine white down. The near-constant mist slows their growth, which gives a soft, fragrant tea. Around Tangkou, at the foot of the mountain, growers sell their harvest directly.',
      zh: "毛峰的意思是芽尖带毫：嫩芽上覆着一层细细的白毫。常年云雾让茶芽长得慢，滋味清甜、香气高。山脚下的汤口一带，茶农直接卖自家的茶。",
    },
    months: [4, 5],
    seasonNote: {
      fr: "La récolte se fait en avril et mai, avant les foules de l'été.",
      en: "The harvest runs through April and May, before the summer crowds.",
      zh: "四五月采茶，赶在夏季游客高峰之前。",
    },
    places: ["gen-huangshan-2063710"],
    day: [
      {
        time: "06:00",
        text: {
          fr: "Lever de soleil sur la mer de nuages, depuis les sommets.",
          en: "Sunrise over the sea of clouds, from the summits.",
          zh: "在山顶看云海日出。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Descente vers Tangkou, au pied de la montagne.",
          en: "Head down to Tangkou, at the foot of the mountain.",
          zh: "下山到汤口镇。",
        },
      },
      {
        time: "14:00",
        text: {
          fr: "Plantation et dégustation chez un producteur.",
          en: "A plantation and a tasting at a grower's.",
          zh: "去茶园，在茶农家品茶。",
        },
      },
      {
        time: "18:00",
        text: {
          fr: "Dîner de cuisine de l'Anhui : tofu duveteux et poisson mandarin.",
          en: "Anhui dinner: hairy tofu and mandarin fish.",
          zh: "晚饭吃徽菜：毛豆腐、臭鳜鱼。",
        },
      },
    ],
    words: [
      {
        hanzi: "绿茶",
        pinyin: "lǜchá",
        meaning: { fr: "thé vert", en: "green tea", zh: "绿茶" },
      },
      {
        hanzi: "白毫",
        pinyin: "báiháo",
        meaning: {
          fr: "duvet blanc",
          en: "white down",
          zh: "茶芽上的白色茸毛",
        },
      },
      {
        hanzi: "茶园",
        pinyin: "cháyuán",
        meaning: { fr: "plantation de thé", en: "tea garden", zh: "茶园" },
      },
    ],
    souvenirs: [
      {
        fr: "Du Maofeng de l'année, en boîte scellée.",
        en: "This year's Maofeng, in a sealed tin.",
        zh: "一罐密封的当年毛峰。",
      },
      {
        fr: "Un bâton d'encre de Huizhou, la région en fabrique depuis des siècles.",
        en: "A Huizhou ink stick: the region has made them for centuries.",
        zh: "一块徽墨，这里制墨已有几百年。",
      },
    ],
    wikiTitles: ["Huangshan Maofeng", "Huangshan"],
  },
  {
    slug: "broderie-suzhou",
    citySlug: "suzhou",
    family: "artisanat",
    name: {
      fr: "La broderie de Suzhou",
      en: "Suzhou embroidery",
      zh: "苏绣",
    },
    short: { fr: "Broderie", en: "Embroidery", zh: "苏绣" },
    hanzi: "苏绣",
    pinyin: "Sūxiù",
    tagline: {
      fr: "Des fils de soie divisés jusqu'à être plus fins qu'un cheveu, pour des tableaux brodés des deux côtés.",
      en: "Silk threads split finer than a hair, for pictures embroidered on both sides.",
      zh: "丝线劈得比头发还细，绣出两面都能看的画。",
    },
    gesture: {
      fr: "La brodeuse sépare un fil de soie en dizaines de brins, puis pique des points si serrés qu'on croit voir une peinture. Au village de Zhenhu, à l'ouest de la ville, des milliers de brodeuses travaillent dans des ateliers ouverts aux visiteurs. La soie elle-même se découvre au musée de la soie, avec ses métiers à tisser en marche.",
      en: "The embroiderer splits a silk thread into dozens of strands, then stitches so tightly that the work looks painted. In Zhenhu village, west of the city, thousands of embroiderers work in studios open to visitors. The silk itself is explained at the Silk Museum, where the looms still run.",
      zh: "绣娘把一根丝线劈成几十股，针脚密得像一幅画。城西的镇湖有成千上万的绣娘，很多绣坊欢迎参观。丝绸本身可以去苏州丝绸博物馆了解，那里的织机还在运转。",
    },
    months: [3, 4, 5, 9, 10, 11],
    seasonNote: {
      fr: "Les ateliers travaillent toute l'année. Le printemps et l'automne sont plus agréables pour marcher entre les jardins.",
      en: "The studios work all year. Spring and autumn are nicer for walking between the gardens.",
      zh: "绣坊全年开放。春秋两季逛园林最舒服。",
    },
    places: ["gen-suzhou-silk-museum-1249963"],
    day: [
      {
        time: "08:30",
        text: {
          fr: "Un jardin classique, avant l'arrivée des groupes.",
          en: "A classical garden, before the tour groups arrive.",
          zh: "趁旅行团到来之前逛一座园林。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Musée de la soie : vers à soie, cocons et métiers à tisser.",
          en: "Silk Museum: silkworms, cocoons and looms.",
          zh: "丝绸博物馆：蚕、蚕茧和织机。",
        },
      },
      {
        time: "14:00",
        text: {
          fr: "Zhenhu, pour regarder les brodeuses à l'œuvre.",
          en: "Zhenhu, to watch the embroiderers at work.",
          zh: "去镇湖看绣娘刺绣。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Pingjiang Lu le soir, le long des canaux.",
          en: "Pingjiang Road in the evening, along the canals.",
          zh: "晚上沿河走平江路。",
        },
      },
    ],
    words: [
      {
        hanzi: "绣",
        pinyin: "xiù",
        meaning: { fr: "broder", en: "embroider", zh: "刺绣" },
      },
      {
        hanzi: "丝绸",
        pinyin: "sīchóu",
        meaning: { fr: "soie", en: "silk", zh: "丝绸" },
      },
      {
        hanzi: "双面绣",
        pinyin: "shuāngmiàn xiù",
        meaning: {
          fr: "broderie double face",
          en: "double-sided embroidery",
          zh: "两面都有图案的刺绣",
        },
      },
    ],
    souvenirs: [
      {
        fr: "Une petite broderie encadrée, signée par sa brodeuse.",
        en: "A small framed embroidery, signed by its maker.",
        zh: "一幅有绣娘署名的小绣品。",
      },
      {
        fr: "Un foulard en soie de Suzhou.",
        en: "A Suzhou silk scarf.",
        zh: "一条苏州丝巾。",
      },
    ],
    wikiTitles: ["Su embroidery", "Suzhou Silk Museum"],
  },
  {
    slug: "indigo-dali",
    citySlug: "dali",
    family: "artisanat",
    name: {
      fr: "La teinture à l'indigo des Bai",
      en: "Bai indigo tie-dye",
      zh: "白族扎染",
    },
    short: { fr: "Indigo", en: "Indigo", zh: "扎染" },
    hanzi: "扎染",
    pinyin: "zārǎn",
    tagline: {
      fr: "À Zhoucheng, près du lac Erhai, les tissus noués sèchent en longues bandes bleues au soleil.",
      en: "In Zhoucheng, near Erhai Lake, knotted cloth dries in long blue strips in the sun.",
      zh: "洱海边的周城，扎好的布匹在阳光下晾成一片片蓝色。",
    },
    gesture: {
      fr: "Le tissu blanc est cousu et noué à la main selon un dessin, puis plongé plusieurs fois dans des cuves d'indigo tiré de plantes. Une fois les fils retirés, le motif apparaît en blanc sur le bleu. Plusieurs ateliers de Zhoucheng laissent les visiteurs nouer et teindre leur propre pièce.",
      en: "White cloth is stitched and knotted by hand following a pattern, then dipped several times in vats of plant indigo. Once the threads are removed, the pattern shows white on blue. Several studios in Zhoucheng let visitors knot and dye their own piece.",
      zh: "按图样把白布一针针缝扎起来，再反复浸入植物蓝靛染缸。拆掉线后，白色花纹便出现在蓝底上。周城有好几家作坊可以让游客自己扎、自己染。",
    },
    months: [3, 4, 5, 10, 11],
    seasonNote: {
      fr: "Les ateliers ouvrent toute l'année. Au printemps et en automne, le ciel de Dali est le plus dégagé.",
      en: "The studios open all year. In spring and autumn, Dali's sky is at its clearest.",
      zh: "作坊全年开放。春秋两季大理天空最晴朗。",
    },
    places: ["wv-dali-xizhou-town"],
    day: [
      {
        time: "09:00",
        text: {
          fr: "Vélo le long du lac Erhai depuis la vieille ville.",
          en: "Cycle along Erhai Lake from the old town.",
          zh: "从古城出发，沿洱海骑车。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Atelier de teinture à Zhoucheng, pour faire sa propre pièce.",
          en: "Dye workshop in Zhoucheng, to make your own piece.",
          zh: "在周城的扎染作坊亲手做一块。",
        },
      },
      {
        time: "13:00",
        text: {
          fr: "Déjeuner à Xizhou, avec une galette xizhou baba.",
          en: "Lunch in Xizhou, with a xizhou baba flatbread.",
          zh: "在喜洲吃午饭，来一个喜洲粑粑。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Maisons des anciens marchands bai à Xizhou.",
          en: "Old Bai merchant houses in Xizhou.",
          zh: "参观喜洲的白族商人老宅。",
        },
      },
    ],
    words: [
      {
        hanzi: "蓝",
        pinyin: "lán",
        meaning: { fr: "bleu", en: "blue", zh: "蓝色" },
      },
      {
        hanzi: "染",
        pinyin: "rǎn",
        meaning: { fr: "teindre", en: "to dye", zh: "染色" },
      },
      {
        hanzi: "白族",
        pinyin: "Báizú",
        meaning: { fr: "les Bai", en: "the Bai people", zh: "白族" },
      },
    ],
    souvenirs: [
      {
        fr: "La pièce teinte de ses mains à l'atelier.",
        en: "The piece you dyed yourself at the workshop.",
        zh: "自己在作坊染的那块布。",
      },
      {
        fr: "Une nappe ou un foulard teint à la main.",
        en: "A hand-dyed tablecloth or scarf.",
        zh: "一块手工扎染的桌布或围巾。",
      },
    ],
    wikiTitles: ["Erhai Lake", "Xizhou"],
  },
  {
    slug: "laque-pingyao",
    citySlug: "pingyao",
    family: "artisanat",
    name: {
      fr: "La laque polie de Pingyao",
      en: "Pingyao polished lacquer",
      zh: "平遥推光漆器",
    },
    short: { fr: "Laque", en: "Lacquer", zh: "漆器" },
    hanzi: "推光漆器",
    pinyin: "tuīguāng qīqì",
    tagline: {
      fr: "Des dizaines de couches de laque, poncées puis lustrées à la paume jusqu'à briller comme un miroir.",
      en: "Dozens of coats of lacquer, sanded and then polished with the palm until they shine like a mirror.",
      zh: "几十层漆，打磨之后用手掌推光，亮如镜面。",
    },
    gesture: {
      fr: "L'artisan pose la laque couche après couche, laisse sécher chacune, puis la ponce. Le dernier lustre se fait à la main nue, en poussant : d'où le nom de laque poussée. Dans la vieille ville, beaucoup de boutiques ont leur atelier au fond.",
      en: 'The craftsman applies coat after coat of lacquer, lets each one dry, then sands it. The final shine is done with the bare hand, by pushing: hence the name "pushed lacquer". In the old town, many shops have their workshop at the back.',
      zh: "师傅一层层上漆，每层晾干后再打磨。最后用手掌反复推擦出光泽，所以叫推光漆。古城里很多店铺后面就是作坊。",
    },
    months: [4, 5, 9, 10],
    seasonNote: {
      fr: "Toute l'année. Évitez la semaine de la fête nationale, début octobre : la vieille ville est bondée.",
      en: "All year. Avoid National Day week in early October: the old town is packed.",
      zh: "全年都可以去。避开十月初的国庆黄金周，古城人山人海。",
    },
    places: [],
    day: [
      {
        time: "09:00",
        text: {
          fr: "Tour des remparts à pied.",
          en: "Walk around the city walls.",
          zh: "步行绕城墙一圈。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Rishengchang, l'une des premières banques de Chine.",
          en: "Rishengchang, one of China's first banks.",
          zh: "参观日升昌票号，中国最早的票号之一。",
        },
      },
      {
        time: "14:00",
        text: {
          fr: "Ateliers de laque dans la rue Ming-Qing.",
          en: "Lacquer workshops on Ming-Qing Street.",
          zh: "去明清街看漆器作坊。",
        },
      },
      {
        time: "18:00",
        text: {
          fr: "Dîner de nouilles du Shanxi et bœuf de Pingyao.",
          en: "Dinner of Shanxi noodles and Pingyao beef.",
          zh: "晚饭吃山西面食和平遥牛肉。",
        },
      },
    ],
    words: [
      {
        hanzi: "漆",
        pinyin: "qī",
        meaning: { fr: "laque", en: "lacquer", zh: "漆" },
      },
      {
        hanzi: "手工",
        pinyin: "shǒugōng",
        meaning: { fr: "fait main", en: "handmade", zh: "手工" },
      },
      {
        hanzi: "古城",
        pinyin: "gǔchéng",
        meaning: { fr: "vieille ville", en: "old town", zh: "古城" },
      },
    ],
    souvenirs: [
      {
        fr: "Une petite boîte laquée.",
        en: "A small lacquered box.",
        zh: "一只小漆盒。",
      },
      {
        fr: "Une bouteille de vinaigre vieilli du Shanxi.",
        en: "A bottle of Shanxi aged vinegar.",
        zh: "一瓶山西老陈醋。",
      },
    ],
    wikiTitles: ["Pingyao", "Lacquerware"],
  },
  {
    slug: "glace-harbin",
    citySlug: "harbin",
    family: "fete",
    name: {
      fr: "Les sculptures de glace de Harbin",
      en: "Harbin ice sculptures",
      zh: "哈尔滨冰雕",
    },
    short: { fr: "Glace", en: "Ice", zh: "冰雕" },
    hanzi: "冰雪节",
    pinyin: "Bīngxuě Jié",
    tagline: {
      fr: "Chaque hiver, des blocs taillés dans la rivière Songhua deviennent une ville entière de palais illuminés.",
      en: "Each winter, blocks cut from the Songhua River become a whole city of lit-up palaces.",
      zh: "每年冬天，从松花江取出的冰块化作一座灯火通明的冰城。",
    },
    gesture: {
      fr: "En décembre, des ouvriers découpent la rivière gelée en blocs de plusieurs centaines de kilos. Les sculpteurs les assemblent puis les taillent à la scie et au ciseau, avec des lumières placées à l'intérieur. L'île du Soleil accueille les sculptures de neige, et le Monde de glace et de neige ouvre ses palais la nuit.",
      en: "In December, workers cut the frozen river into blocks weighing several hundred kilos. Sculptors stack them and carve them with saws and chisels, with lights set inside. Sun Island hosts the snow sculptures, and Ice and Snow World opens its palaces at night.",
      zh: "十二月，工人把封冻的松花江切成几百公斤重的冰块。雕刻师把冰块垒起来，用锯子和凿子雕刻，里面装上彩灯。太阳岛展出雪雕，冰雪大世界则在夜里点亮冰宫。",
    },
    months: [12, 1, 2],
    seasonNote: {
      fr: "Le Monde de glace et de neige ouvre fin décembre et le festival commence le 5 janvier. Le soir, comptez -20 °C.",
      en: "Ice and Snow World opens in late December and the festival starts on 5 January. Expect -20 °C in the evening.",
      zh: "冰雪大世界十二月下旬开园，冰雪节一月五日开幕。晚上气温常在零下二十度。",
    },
    places: [
      "gen-china-harbin-ice-and-snow-world-0536247",
      "wv-harbin-sun-island-international-snow-sculpture-art-fair",
      "harbin-super-ice-slide",
    ],
    day: [
      {
        time: "10:00",
        text: {
          fr: "L'île du Soleil et ses sculptures de neige.",
          en: "Sun Island and its snow sculptures.",
          zh: "太阳岛看雪雕。",
        },
      },
      {
        time: "13:00",
        text: {
          fr: "Rue Centrale et sa glace Madieer, mangée dehors même en janvier.",
          en: "Central Street and its Madieer ice lolly, eaten outside even in January.",
          zh: "逛中央大街，一月也要在街上吃根马迭尔冰棍。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Parc Zhaolin et ses lanternes de glace.",
          en: "Zhaolin Park and its ice lanterns.",
          zh: "兆麟公园看冰灯。",
        },
      },
      {
        time: "17:00",
        text: {
          fr: "Le Monde de glace et de neige, à la tombée de la nuit.",
          en: "Ice and Snow World, as night falls.",
          zh: "天黑时去冰雪大世界。",
        },
      },
      {
        time: "20:00",
        text: {
          fr: "Dîner au chaud : raviolis et porc croustillant guo bao rou.",
          en: "Dinner in the warm: dumplings and crispy guo bao rou pork.",
          zh: "找个暖和的地方吃饺子和锅包肉。",
        },
      },
    ],
    words: [
      {
        hanzi: "冰",
        pinyin: "bīng",
        meaning: { fr: "glace", en: "ice", zh: "冰" },
      },
      {
        hanzi: "雪",
        pinyin: "xuě",
        meaning: { fr: "neige", en: "snow", zh: "雪" },
      },
      {
        hanzi: "好冷",
        pinyin: "hǎo lěng",
        meaning: { fr: "il fait très froid", en: "it's freezing", zh: "很冷" },
      },
    ],
    souvenirs: [
      {
        fr: "Une matriochka des boutiques russes de la rue Centrale.",
        en: "A matryoshka doll from the Russian shops on Central Street.",
        zh: "中央大街俄式小店里的一套套娃。",
      },
      {
        fr: "Des chaufferettes achetées sur place, utiles tout le séjour.",
        en: "Hand warmers bought on the spot, useful for the whole stay.",
        zh: "当地买的暖宝宝，整个行程都用得上。",
      },
    ],
    wikiTitles: [
      "Harbin International Ice and Snow Sculpture Festival",
      "Harbin Ice and Snow World",
    ],
  },
  {
    slug: "biere-qingdao",
    citySlug: "qingdao",
    family: "cuisine",
    name: {
      fr: "La bière de Qingdao",
      en: "Qingdao beer",
      zh: "青岛啤酒",
    },
    short: { fr: "Bière", en: "Beer", zh: "啤酒" },
    hanzi: "青岛啤酒",
    pinyin: "Qīngdǎo Píjiǔ",
    tagline: {
      fr: "Brassée ici depuis 1903, elle s'achète à la pression dans des sacs en plastique, au coin de la rue.",
      en: "Brewed here since 1903, it's sold on draught in plastic bags on street corners.",
      zh: "1903年起在这里酿造，街角就能用塑料袋打散啤。",
    },
    gesture: {
      fr: "La brasserie a été fondée en 1903, du temps de la concession allemande. Le bâtiment d'origine abrite aujourd'hui un musée où l'on goûte la bière tout juste sortie de la cuve. En ville, de petites échoppes servent la bière du jour au poids, dans un sac qu'on boit à la paille avec des coquillages.",
      en: "The brewery was founded in 1903, during the German concession. The original building is now a museum where you taste beer straight from the tank. In town, small stalls sell the day's beer by weight, in a bag you drink through a straw with shellfish.",
      zh: "啤酒厂建于1903年，当时青岛是德国租借地。老厂房如今是博物馆，可以喝到刚出罐的原浆。城里的小摊按斤卖当天的散啤，装在袋子里插根吸管，配着蛤蜊喝。",
    },
    months: [7, 8],
    seasonNote: {
      fr: "La fête internationale de la bière a lieu en août. L'été est aussi la saison des plages.",
      en: "The International Beer Festival takes place in August. Summer is also beach season.",
      zh: "青岛国际啤酒节在八月举行。夏天也是海水浴场的季节。",
    },
    places: [
      "gen-tsingtao-brewery-museum-4250276",
      "wv-qingdao-beer-mama-s-street-keg-stall",
      "osm-qingdao-tsingtao-beer",
    ],
    day: [
      {
        time: "10:00",
        text: {
          fr: "Musée de la bière, rue Dengzhou.",
          en: "Beer museum, Dengzhou Road.",
          zh: "登州路的青岛啤酒博物馆。",
        },
      },
      {
        time: "13:00",
        text: {
          fr: "Fruits de mer au marché et bière en sac.",
          en: "Seafood at the market and beer in a bag.",
          zh: "在海鲜市场吃海鲜，喝袋装啤酒。",
        },
      },
      {
        time: "16:00",
        text: {
          fr: "Le quartier allemand et la cathédrale Saint-Michel.",
          en: "The German quarter and St. Michael's Cathedral.",
          zh: "逛德式老城区和圣弥厄尔大教堂。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Coucher de soleil sur la plage n°1.",
          en: "Sunset on No. 1 Bathing Beach.",
          zh: "在第一海水浴场看日落。",
        },
      },
    ],
    words: [
      {
        hanzi: "啤酒",
        pinyin: "píjiǔ",
        meaning: { fr: "bière", en: "beer", zh: "啤酒" },
      },
      {
        hanzi: "扎啤",
        pinyin: "zhāpí",
        meaning: { fr: "bière pression", en: "draught beer", zh: "生啤" },
      },
      {
        hanzi: "干杯",
        pinyin: "gānbēi",
        meaning: { fr: "santé !", en: "cheers!", zh: "干杯" },
      },
    ],
    souvenirs: [
      {
        fr: "Une bouteille de la bière vendue seulement au musée.",
        en: "A bottle of the beer sold only at the museum.",
        zh: "一瓶博物馆限定的啤酒。",
      },
      {
        fr: "Des verres à bière aux couleurs de la brasserie.",
        en: "Beer glasses in the brewery's colours.",
        zh: "印着啤酒厂标志的啤酒杯。",
      },
    ],
    wikiTitles: ["Tsingtao Brewery", "Qingdao"],
  },
  {
    slug: "nouilles-lanzhou",
    citySlug: "lanzhou",
    family: "cuisine",
    name: {
      fr: "Les nouilles au bœuf de Lanzhou",
      en: "Lanzhou beef noodles",
      zh: "兰州牛肉面",
    },
    short: { fr: "Nouilles", en: "Noodles", zh: "牛肉面" },
    hanzi: "牛肉面",
    pinyin: "niúròu miàn",
    tagline: {
      fr: "Le cuisinier étire la pâte à la main en quelques secondes, devant vous, à l'épaisseur que vous choisissez.",
      en: "The cook pulls the dough by hand in seconds, right in front of you, to the thickness you choose.",
      zh: "师傅当面几秒钟拉好面，粗细由你挑。",
    },
    gesture: {
      fr: "La pâte est pétrie avec une eau alcaline qui la rend élastique. Le cuisinier l'étire, la plie et l'étire encore, jusqu'à obtenir des nouilles fines comme un fil ou larges comme une ceinture. Le bol suit une règle locale : bouillon clair, radis blanc, huile pimentée rouge, coriandre verte et nouilles jaunes.",
      en: "The dough is kneaded with alkaline water that makes it stretchy. The cook pulls it, folds it and pulls again, until the noodles are thin as thread or wide as a belt. The bowl follows a local rule: clear broth, white radish, red chilli oil, green coriander and yellow noodles.",
      zh: "面团用蓬灰水揉，特别有劲道。师傅拉、折、再拉，能拉出细如丝线的毛细，也能拉出宽如腰带的大宽。一碗面讲究一清二白三红四绿五黄：汤清、萝卜白、辣子红、香菜绿、面条黄。",
    },
    months: ALL_YEAR,
    seasonNote: {
      fr: "Toute l'année, et surtout le matin : à Lanzhou, c'est un petit-déjeuner.",
      en: "All year, and above all in the morning: in Lanzhou it's breakfast.",
      zh: "一年四季都吃，尤其是早上：在兰州，牛肉面就是早饭。",
    },
    places: [
      "wv-lanzhou-mazilu",
      "osm-lanzhou-shemu-beef-noodles",
      "osm-lanzhou-wumulei-penghui-beef-noodles",
    ],
    day: [
      {
        time: "07:30",
        text: {
          fr: "Un bol de nouilles au petit-déjeuner, comme les habitants.",
          en: "A bowl of noodles for breakfast, like the locals.",
          zh: "像本地人一样，早上来一碗牛肉面。",
        },
      },
      {
        time: "10:00",
        text: {
          fr: "Le pont de fer Zhongshan, sur le fleuve Jaune.",
          en: "Zhongshan iron bridge, over the Yellow River.",
          zh: "黄河上的中山铁桥。",
        },
      },
      {
        time: "14:00",
        text: {
          fr: "Musée provincial du Gansu et son cheval volant en bronze.",
          en: "Gansu Provincial Museum and its bronze flying horse.",
          zh: "甘肃省博物馆看铜奔马。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Marché de nuit de Zhengning Lu.",
          en: "Zhengning Road night market.",
          zh: "正宁路夜市。",
        },
      },
    ],
    words: [
      {
        hanzi: "毛细",
        pinyin: "máoxì",
        meaning: { fr: "très fines", en: "extra thin", zh: "最细的面" },
      },
      {
        hanzi: "韭叶",
        pinyin: "jiǔyè",
        meaning: { fr: "plates et fines", en: "flat and thin", zh: "扁细的面" },
      },
      {
        hanzi: "加辣",
        pinyin: "jiā là",
        meaning: { fr: "plus pimenté", en: "extra chilli", zh: "多放辣子" },
      },
    ],
    souvenirs: [
      {
        fr: "Des nouilles sèches en paquet, pour retrouver le goût chez soi.",
        en: "Packs of dried noodles, to find the taste again at home.",
        zh: "几包干面条，回家也能吃到这个味道。",
      },
      {
        fr: "Un sachet d'épices pour le bouillon.",
        en: "A pouch of spices for the broth.",
        zh: "一包煮汤用的香料。",
      },
    ],
    wikiTitles: ["Lanzhou beef noodles", "Lanzhou"],
  },
  {
    slug: "fondue-chongqing",
    citySlug: "chongqing",
    family: "cuisine",
    name: {
      fr: "La fondue pimentée de Chongqing",
      en: "Chongqing hot pot",
      zh: "重庆火锅",
    },
    short: { fr: "Fondue", en: "Hot pot", zh: "火锅" },
    hanzi: "火锅",
    pinyin: "huǒguō",
    tagline: {
      fr: "Un bouillon rouge de piments et de poivre du Sichuan, où chacun cuit lui-même ce qu'il a choisi.",
      en: "A red broth of chillies and Sichuan pepper, where everyone cooks what they picked.",
      zh: "一锅红汤，辣椒花椒翻滚，想吃什么自己涮。",
    },
    gesture: {
      fr: "Le bouillon est monté à partir de graisse de bœuf, de piments séchés et de poivre du Sichuan, qui engourdit les lèvres. La tradition viendrait des bateliers et porteurs du fleuve, qui cuisaient des abats bon marché. Chaque bouchée passe dans une coupelle d'huile de sésame à l'ail pour calmer le feu.",
      en: "The broth is built on beef tallow, dried chillies and Sichuan pepper, which numbs the lips. The tradition is said to come from boatmen and porters on the river, who cooked cheap offal. Each bite is dipped in a bowl of garlic sesame oil to tame the heat.",
      zh: "锅底用牛油、干辣椒和花椒炒制，花椒让嘴唇发麻。据说火锅起源于江边的船工和码头工人，他们用便宜的下水煮着吃。每一口都要蘸一下蒜泥香油碟，压一压辣。",
    },
    months: [11, 12, 1, 2, 3],
    seasonNote: {
      fr: "On en mange toute l'année, mais l'hiver humide est la vraie saison. L'été, la ville dépasse souvent 35 °C.",
      en: "People eat it all year, but the damp winter is the real season. In summer the city often tops 35 °C.",
      zh: "一年四季都有人吃，但湿冷的冬天才是正当时。夏天重庆常常超过35度。",
    },
    places: [
      "wv-chongqing-chen-pangzi-hot-pot",
      "wv-chongqing-wenliang-hot-pot",
      "gen-hongyadong-9578294",
    ],
    day: [
      {
        time: "10:00",
        text: {
          fr: "Téléphérique au-dessus du Yangzi.",
          en: "Cable car over the Yangtze.",
          zh: "坐长江索道。",
        },
      },
      {
        time: "12:30",
        text: {
          fr: "Un bol de xiao mian, les nouilles pimentées du matin et du midi.",
          en: "A bowl of xiao mian, the spicy noodles locals eat at any hour.",
          zh: "吃一碗重庆小面。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Escaliers et ruelles de Shibati.",
          en: "The stairs and lanes of Shibati.",
          zh: "逛十八梯的台阶和小巷。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Fondue, avec une marmite double si l'on craint le piment.",
          en: "Hot pot, with a split pot if you fear the chilli.",
          zh: "吃火锅，怕辣就点鸳鸯锅。",
        },
      },
      {
        time: "21:30",
        text: {
          fr: "Hongyadong illuminé au bord du fleuve.",
          en: "Hongyadong lit up by the river.",
          zh: "江边看洪崖洞夜景。",
        },
      },
    ],
    words: [
      {
        hanzi: "麻辣",
        pinyin: "málà",
        meaning: {
          fr: "pimenté et engourdissant",
          en: "numbing and spicy",
          zh: "又麻又辣",
        },
      },
      {
        hanzi: "微辣",
        pinyin: "wēi là",
        meaning: { fr: "peu pimenté", en: "mildly spicy", zh: "少放辣" },
      },
      {
        hanzi: "鸳鸯锅",
        pinyin: "yuānyang guō",
        meaning: {
          fr: "marmite double",
          en: "split pot",
          zh: "一半红汤一半清汤",
        },
      },
    ],
    souvenirs: [
      {
        fr: "Du poivre du Sichuan et des piments séchés.",
        en: "Sichuan pepper and dried chillies.",
        zh: "花椒和干辣椒。",
      },
      {
        fr: "Des mahua de Ciqikou, beignets torsadés et croquants.",
        en: "Mahua from Ciqikou, crunchy twisted dough sticks.",
        zh: "磁器口的麻花。",
      },
    ],
    wikiTitles: ["Chongqing hot pot", "Hot pot"],
  },
  {
    slug: "champignons-kunming",
    citySlug: "kunming",
    family: "cuisine",
    name: {
      fr: "Les champignons sauvages du Yunnan",
      en: "Yunnan wild mushrooms",
      zh: "云南野生菌",
    },
    short: { fr: "Champignons", en: "Mushrooms", zh: "菌子" },
    hanzi: "野生菌",
    pinyin: "yěshēng jùn",
    tagline: {
      fr: "À la saison des pluies, les marchés de Kunming débordent de dizaines d'espèces cueillies en forêt.",
      en: "In the rainy season, Kunming's markets overflow with dozens of species picked in the forest.",
      zh: "雨季一到，昆明的市场摆满几十种刚从山里采来的菌子。",
    },
    gesture: {
      fr: "Le Yunnan abrite une grande partie des champignons comestibles de Chine. De juin à septembre, les cueilleurs descendent des montagnes avec des paniers de bolets, de girolles ou de termitomyces. Les restaurants les servent en fondue : on attend le temps indiqué avant de manger, car certaines espèces sont toxiques mal cuites.",
      en: "Yunnan is home to a large share of China's edible mushrooms. From June to September, pickers come down from the mountains with baskets of porcini, chanterelles or termite mushrooms. Restaurants serve them as hot pot: wait the time you're given before eating, as some species are toxic if undercooked.",
      zh: "中国的食用菌很大一部分产自云南。六到九月，采菌人从山里背下一筐筐牛肝菌、鸡油菌、鸡枞。餐厅多做成菌子火锅：一定要等到服务员说的时间再吃，有些菌子没煮熟会中毒。",
    },
    months: [6, 7, 8, 9],
    seasonNote: {
      fr: "De juin à septembre, avec un pic en juillet et août.",
      en: "From June to September, peaking in July and August.",
      zh: "六到九月，七八月最多。",
    },
    places: [
      "wv-kunming-shanjunwang-wild-mushroom-hot-pot",
      "osm-kunming-juncai-wild-mushroom-hotpot",
      "osm-kunming-zhuanxin-marketplace",
    ],
    day: [
      {
        time: "08:00",
        text: {
          fr: "Un marché du matin, quand les cueilleurs arrivent.",
          en: "A morning market, as the pickers arrive.",
          zh: "早上去菜市场，正赶上采菌人到货。",
        },
      },
      {
        time: "12:00",
        text: {
          fr: "Fondue aux champignons, avec le minuteur posé sur la table.",
          en: "Mushroom hot pot, with the timer set on the table.",
          zh: "吃菌子火锅，桌上放着计时器。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Lac Dian et collines de l'Ouest.",
          en: "Dian Lake and the Western Hills.",
          zh: "滇池和西山。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Nouilles « qui traversent le pont » pour le dîner.",
          en: '"Crossing the bridge" noodles for dinner.',
          zh: "晚饭吃过桥米线。",
        },
      },
    ],
    words: [
      {
        hanzi: "菌子",
        pinyin: "jùnzi",
        meaning: { fr: "champignons", en: "mushrooms", zh: "蘑菇" },
      },
      {
        hanzi: "牛肝菌",
        pinyin: "niúgānjùn",
        meaning: { fr: "bolet", en: "porcini", zh: "牛肝菌" },
      },
      {
        hanzi: "熟了吗",
        pinyin: "shú le ma",
        meaning: { fr: "c'est cuit ?", en: "is it cooked?", zh: "煮熟了吗" },
      },
    ],
    souvenirs: [
      {
        fr: "Du thé pu'er, l'autre trésor du Yunnan.",
        en: "Pu'er tea, Yunnan's other treasure.",
        zh: "普洱茶，云南的另一件宝。",
      },
      {
        fr: "Une boîte de gâteaux aux fleurs, spécialité de Kunming.",
        en: "A box of flower cakes, a Kunming speciality.",
        zh: "一盒鲜花饼。",
      },
    ],
    wikiTitles: ["Yunnan cuisine", "Kunming"],
  },
  {
    slug: "pandas-chengdu",
    citySlug: "chengdu",
    family: "nature",
    name: {
      fr: "Les pandas géants de Chengdu",
      en: "Chengdu's giant pandas",
      zh: "成都大熊猫",
    },
    short: { fr: "Pandas", en: "Pandas", zh: "熊猫" },
    hanzi: "大熊猫",
    pinyin: "dàxióngmāo",
    tagline: {
      fr: "Au centre de recherche, des dizaines de pandas grignotent leur bambou du matin, à quelques mètres.",
      en: "At the research base, dozens of pandas munch their morning bamboo a few metres away.",
      zh: "在研究基地，几十只大熊猫就在几米外啃早上的竹子。",
    },
    gesture: {
      fr: "Le centre a été créé en 1987 avec six pandas recueillis dans la nature. Il élève aujourd'hui des pandas géants et des pandas roux, et les petits nés dans l'année sont présentés à la nurserie. Les animaux sont actifs tôt, au moment du repas de bambou, puis dorment une bonne partie de la journée.",
      en: "The base was set up in 1987 with six pandas rescued from the wild. Today it breeds giant and red pandas, and the year's cubs are shown in the nursery. The animals are active early, at bamboo feeding time, then sleep much of the day.",
      zh: "基地建于1987年，最初只有六只从野外救助的大熊猫。如今这里繁育大熊猫和小熊猫，当年出生的幼崽会在育婴房展出。熊猫早上吃竹子时最活跃，之后大半天都在睡觉。",
    },
    months: [3, 4, 5, 9, 10, 11],
    seasonNote: {
      fr: "Ouvert toute l'année. En été, la chaleur les endort plus tôt : arrivez dès l'ouverture.",
      en: "Open all year. In summer the heat sends them to sleep earlier: arrive at opening time.",
      zh: "全年开放。夏天天热，熊猫睡得更早，最好一开门就到。",
    },
    places: [
      "panda-base-morning",
      "gen-chengdu-research-base-of-giant-panda-breeding-1885688",
    ],
    day: [
      {
        time: "07:30",
        text: {
          fr: "Ouverture du centre, pendant le repas de bambou.",
          en: "The base opens, during bamboo feeding.",
          zh: "基地开门，正赶上喂竹子。",
        },
      },
      {
        time: "11:30",
        text: {
          fr: "Une tasse de thé au parc du Peuple.",
          en: "A cup of tea in People's Park.",
          zh: "去人民公园喝盖碗茶。",
        },
      },
      {
        time: "14:30",
        text: {
          fr: "Le monastère Wenshu.",
          en: "Wenshu Monastery.",
          zh: "文殊院。",
        },
      },
      {
        time: "19:30",
        text: {
          fr: "Opéra du Sichuan et changement de masques.",
          en: "Sichuan opera and face-changing.",
          zh: "看川剧变脸。",
        },
      },
    ],
    words: [
      {
        hanzi: "熊猫",
        pinyin: "xióngmāo",
        meaning: { fr: "panda", en: "panda", zh: "熊猫" },
      },
      {
        hanzi: "竹子",
        pinyin: "zhúzi",
        meaning: { fr: "bambou", en: "bamboo", zh: "竹子" },
      },
      {
        hanzi: "可爱",
        pinyin: "kě'ài",
        meaning: { fr: "mignon", en: "cute", zh: "可爱" },
      },
    ],
    souvenirs: [
      {
        fr: "Une peluche de la boutique du centre.",
        en: "A soft toy from the base's shop.",
        zh: "基地商店的熊猫玩偶。",
      },
      {
        fr: "Du poivre du Sichuan, pour cuisiner chez soi.",
        en: "Sichuan pepper, to cook at home.",
        zh: "带点花椒回家做菜。",
      },
    ],
    wikiTitles: [
      "Chengdu Research Base of Giant Panda Breeding",
      "Giant panda",
    ],
  },
  {
    slug: "canard-laque-pekin",
    citySlug: "pekin",
    family: "cuisine",
    name: {
      fr: "Le canard laqué de Pékin",
      en: "Peking roast duck",
      zh: "北京烤鸭",
    },
    short: { fr: "Canard laqué", en: "Roast duck", zh: "烤鸭" },
    hanzi: "烤鸭",
    pinyin: "kǎoyā",
    tagline: {
      fr: "Rôti au feu de bois fruitier, découpé à table en dizaines de tranches à la peau croustillante.",
      en: "Roasted over fruitwood, carved at the table into dozens of crisp-skinned slices.",
      zh: "果木炭火烤制，当着你的面片成几十片，皮脆肉嫩。",
    },
    gesture: {
      fr: "On gonfle le canard d'air pour décoller la peau, on le laque d'un sirop, on le fait sécher, puis il rôtit suspendu au-dessus d'un feu de bois fruitier. Le cuisinier le découpe devant vous. Chacun roule ensuite la viande dans une crêpe fine, avec la sauce sucrée, le concombre et des tiges d'oignon.",
      en: "The duck is inflated with air to lift the skin, glazed with syrup, dried, then roasted hanging over a fruitwood fire. The chef carves it in front of you. Everyone then rolls the meat in a thin pancake, with sweet sauce, cucumber and spring onion.",
      zh: "先往鸭子里打气让皮肉分离，刷上糖水晾干，再挂在果木火上烤。师傅当面片鸭。每人用薄饼卷上鸭肉，抹甜面酱，放黄瓜条和葱丝。",
    },
    months: ALL_YEAR,
    seasonNote: {
      fr: "Toute l'année. Réservez le soir dans les adresses connues.",
      en: "All year. Book for the evening at the well-known places.",
      zh: "全年都能吃。有名的店晚上最好提前订位。",
    },
    places: [
      "wv-pekin-da-dong-roast-duck-dongsi-shitiao-branch",
      "osm-pekin-beijing-overbridge-hongyunlou-roast-duck-shop",
    ],
    day: [
      {
        time: "08:00",
        text: {
          fr: "Temple du Ciel, avec les habitants qui font du taiji.",
          en: "Temple of Heaven, with locals doing tai chi.",
          zh: "去天坛，看早上打太极的人。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Les hutongs autour de Houhai, à vélo.",
          en: "The hutongs around Houhai, by bike.",
          zh: "骑车逛后海一带的胡同。",
        },
      },
      {
        time: "16:00",
        text: {
          fr: "Colline de Jingshan, vue sur la Cité interdite.",
          en: "Jingshan hill, overlooking the Forbidden City.",
          zh: "登景山，俯瞰故宫。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Dîner de canard laqué.",
          en: "Roast duck dinner.",
          zh: "晚饭吃烤鸭。",
        },
      },
    ],
    words: [
      {
        hanzi: "烤鸭",
        pinyin: "kǎoyā",
        meaning: { fr: "canard laqué", en: "roast duck", zh: "烤鸭" },
      },
      {
        hanzi: "薄饼",
        pinyin: "báobǐng",
        meaning: { fr: "crêpe fine", en: "thin pancake", zh: "薄饼" },
      },
      {
        hanzi: "半只",
        pinyin: "bàn zhī",
        meaning: { fr: "un demi", en: "half a duck", zh: "半只鸭子" },
      },
    ],
    souvenirs: [
      {
        fr: "Du thé au jasmin, la boisson des Pékinois.",
        en: "Jasmine tea, what Beijingers drink.",
        zh: "北京人爱喝的茉莉花茶。",
      },
      {
        fr: "Une boîte de gâteaux traditionnels de Daoxiangcun.",
        en: "A box of traditional Daoxiangcun pastries.",
        zh: "一盒稻香村糕点。",
      },
    ],
    wikiTitles: ["Peking duck", "Beijing"],
  },
];
