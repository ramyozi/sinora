import type { SavoirFaire } from "./types";

const ALL_YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

// Deuxième série : des villes connues pour un thème précis, parfois peu
// attendu (une écriture, une fleur, une pâtisserie portugaise).
export const savoirFaireVilles: SavoirFaire[] = [
  {
    slug: "danse-du-lion-foshan",
    citySlug: "foshan",
    family: "fete",
    name: {
      fr: "La danse du lion de Foshan",
      en: "Foshan lion dance",
      zh: "佛山醒狮",
    },
    short: { fr: "Danse du lion", en: "Lion dance", zh: "醒狮" },
    hanzi: "醒狮",
    pinyin: "xǐngshī",
    tagline: {
      fr: "Dans la ville où est née la danse du lion du Sud, les lions sautent de poteau en poteau au son des gongs.",
      en: "In the birthplace of the southern lion dance, lions leap from pole to pole to the beat of gongs.",
      zh: "在南狮的故乡，醒狮踩着锣鼓声在梅花桩上腾跃。",
    },
    gesture: {
      fr: "Deux danseurs animent chaque lion : l'un tient la tête, l'autre forme le dos et les pattes arrière. La tête est faite à la main sur une armature en bambou, couverte de papier et peinte de couleurs vives. Le temple ancestral de Foshan, où se trouve aussi la salle consacrée au maître de kung-fu Wong Fei-hung, donne des spectacles de lion et d'arts martiaux dans sa cour.",
      en: "Two dancers bring each lion to life: one holds the head, the other forms the back and hind legs. The head is handmade on a bamboo frame, covered with paper and painted in bright colours. Foshan Ancestral Temple, also home to the hall devoted to kung fu master Wong Fei-hung, stages lion and martial arts shows in its courtyard.",
      zh: "每头狮子由两人舞动：一人举狮头，一人做狮身和后腿。狮头用竹篾扎架，糊纸后彩绘，全靠手工。佛山祖庙里还有黄飞鸿纪念馆，院子里常有醒狮和功夫表演。",
    },
    months: [1, 2],
    seasonNote: {
      fr: "Les spectacles du temple ont lieu toute l'année. Pendant le Nouvel An chinois, les lions dansent dans toutes les rues.",
      en: "The temple shows run all year. During Chinese New Year, lions dance in every street.",
      zh: "祖庙全年都有表演。春节期间，大街小巷都有舞狮。",
    },
    places: [
      "gen-foshan-ancestral-temple-5929060",
      "gen-wong-fei-hung-memorial-hall-8083881",
    ],
    day: [
      {
        time: "09:30",
        text: {
          fr: "Temple ancestral de Foshan, et son spectacle de lion dans la cour.",
          en: "Foshan Ancestral Temple, and its lion show in the courtyard.",
          zh: "去佛山祖庙，看院子里的醒狮表演。",
        },
      },
      {
        time: "11:30",
        text: {
          fr: "Salle Wong Fei-hung : démonstration de kung-fu du style Hung Gar.",
          en: "Wong Fei-hung hall: a Hung Gar kung fu demonstration.",
          zh: "黄飞鸿纪念馆看洪拳表演。",
        },
      },
      {
        time: "13:30",
        text: {
          fr: "Lait à double peau de Shunde, le dessert du coin.",
          en: "Shunde double-skin milk, the local dessert.",
          zh: "来一碗顺德双皮奶。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Les ruelles restaurées de Lingnan Tiandi, juste à côté.",
          en: "The restored lanes of Lingnan Tiandi, right next door.",
          zh: "逛旁边修复过的岭南天地。",
        },
      },
    ],
    words: [
      {
        hanzi: "舞狮",
        pinyin: "wǔshī",
        meaning: { fr: "danse du lion", en: "lion dance", zh: "舞狮" },
      },
      {
        hanzi: "锣鼓",
        pinyin: "luógǔ",
        meaning: {
          fr: "gongs et tambours",
          en: "gongs and drums",
          zh: "锣和鼓",
        },
      },
      {
        hanzi: "功夫",
        pinyin: "gōngfu",
        meaning: { fr: "kung-fu", en: "kung fu", zh: "武术" },
      },
    ],
    souvenirs: [
      {
        fr: "Une petite tête de lion faite main.",
        en: "A small handmade lion head.",
        zh: "一个手工小狮头。",
      },
      {
        fr: "Des biscuits mang gong, une spécialité de Foshan.",
        en: "Mang gong biscuits, a Foshan speciality.",
        zh: "佛山盲公饼。",
      },
    ],
    wikiTitles: ["Lion dance", "Foshan Ancestral Temple"],
  },
  {
    slug: "yum-cha-canton",
    citySlug: "guangzhou",
    family: "cuisine",
    name: {
      fr: "Le yum cha de Canton",
      en: "Guangzhou yum cha",
      zh: "广州早茶",
    },
    short: { fr: "Dim sum", en: "Dim sum", zh: "早茶" },
    hanzi: "饮茶",
    pinyin: "yǐn chá",
    tagline: {
      fr: "Le matin, toute la ville se retrouve autour d'une théière et de petits paniers vapeur.",
      en: "In the morning, the whole city gathers around a teapot and small steamer baskets.",
      zh: "早上，全城的人围着一壶茶和一笼笼点心。",
    },
    gesture: {
      fr: "On choisit d'abord son thé, puis on coche les dim sum sur une feuille : raviolis aux crevettes, siu mai, brioches au porc laqué. Pour demander qu'on remplisse la théière, on pose le couvercle de travers. Pour remercier celui qui sert le thé, on tapote deux doigts sur la table.",
      en: "First you pick your tea, then tick the dim sum on a sheet: shrimp dumplings, siu mai, barbecue pork buns. To ask for a refill, you leave the teapot lid ajar. To thank whoever pours, you tap two fingers on the table.",
      zh: "先点茶，再在点心单上勾选：虾饺、烧卖、叉烧包。想加水，就把茶壶盖斜放。别人给你倒茶，用两根手指轻敲桌面表示感谢。",
    },
    months: ALL_YEAR,
    seasonNote: {
      fr: "Toute l'année. Venez avant 9 heures le week-end, les maisons de thé se remplissent vite.",
      en: "All year. Arrive before 9 am at weekends: tea houses fill up fast.",
      zh: "全年都可以。周末最好九点前到，茶楼很快就满。",
    },
    places: [
      "wv-guangzhou-taotao-ju-restaurant",
      "wv-guangzhou-lian-xiang-lou",
      "wv-guangzhou-pan-xi-restaurant",
    ],
    day: [
      {
        time: "08:00",
        text: {
          fr: "Yum cha dans une maison de thé ancienne.",
          en: "Yum cha in an old tea house.",
          zh: "去老字号茶楼饮早茶。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Promenade sur l'île de Shamian et ses bâtiments coloniaux.",
          en: "A walk on Shamian Island and its colonial buildings.",
          zh: "逛沙面岛，看老洋楼。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Le temple de la famille Chen et ses sculptures.",
          en: "The Chen Clan Ancestral Hall and its carvings.",
          zh: "参观陈家祠的雕刻。",
        },
      },
      {
        time: "19:30",
        text: {
          fr: "Croisière de nuit sur la rivière des Perles.",
          en: "Night cruise on the Pearl River.",
          zh: "夜游珠江。",
        },
      },
    ],
    words: [
      {
        hanzi: "虾饺",
        pinyin: "xiājiǎo",
        meaning: {
          fr: "ravioli aux crevettes",
          en: "shrimp dumpling",
          zh: "虾饺",
        },
      },
      {
        hanzi: "叉烧包",
        pinyin: "chāshāo bāo",
        meaning: {
          fr: "brioche au porc laqué",
          en: "barbecue pork bun",
          zh: "叉烧包",
        },
      },
      {
        hanzi: "加水",
        pinyin: "jiā shuǐ",
        meaning: {
          fr: "remettre de l'eau",
          en: "more hot water",
          zh: "添热水",
        },
      },
    ],
    souvenirs: [
      {
        fr: "Du thé pu'er ou oolong, comme celui servi au yum cha.",
        en: "Pu'er or oolong tea, like the one served at yum cha.",
        zh: "买点普洱或乌龙，和早茶喝的一样。",
      },
      {
        fr: "Une boîte de gâteaux à la pâte de lotus.",
        en: "A box of lotus paste pastries.",
        zh: "一盒莲蓉饼。",
      },
    ],
    wikiTitles: ["Yum cha", "Dim sum"],
  },
  {
    slug: "brocart-nankin",
    citySlug: "nanjing",
    family: "artisanat",
    name: {
      fr: "Le brocart de Nankin",
      en: "Nanjing brocade",
      zh: "南京云锦",
    },
    short: { fr: "Brocart", en: "Brocade", zh: "云锦" },
    hanzi: "云锦",
    pinyin: "yúnjǐn",
    tagline: {
      fr: "Sur des métiers en bois hauts comme une pièce, deux tisserands font naître une soie brodée d'or, quelques centimètres par jour.",
      en: "On wooden looms as tall as a room, two weavers create gold-threaded silk, a few centimetres a day.",
      zh: "在一间屋子那么高的木织机上，两位织工一天只能织出几厘米的金丝云锦。",
    },
    gesture: {
      fr: "Le brocart se tisse à deux : perché en haut du métier, l'un lève les fils selon le motif, tandis que l'autre, en bas, passe la navette. Les fils d'or et de plumes de paon servaient autrefois aux robes impériales. Au musée du brocart, les métiers fonctionnent devant les visiteurs.",
      en: "Brocade is woven by two people: perched at the top of the loom, one lifts the threads following the pattern while the other, below, passes the shuttle. Gold and peacock-feather threads were once used for imperial robes. At the Brocade Museum, the looms run in front of visitors.",
      zh: "云锦要两人合作：一人坐在织机高处按花本提线，一人在下面投梭织造。金线和孔雀羽线从前用来织皇家龙袍。云锦博物馆里，织机就在游客面前运转。",
    },
    months: [3, 4, 5, 9, 10, 11],
    seasonNote: {
      fr: "Le musée ouvre toute l'année. Le printemps et l'automne évitent la chaleur lourde de l'été à Nankin.",
      en: "The museum is open all year. Spring and autumn avoid Nanjing's heavy summer heat.",
      zh: "博物馆全年开放。春秋两季可以避开南京闷热的夏天。",
    },
    places: [
      "gen-nanjing-brocade-museum-0906649",
      "gen-jiangning-weaving-government-museum-5911231",
    ],
    day: [
      {
        time: "09:00",
        text: {
          fr: "Musée du brocart, devant les grands métiers à tisser.",
          en: "Brocade Museum, in front of the great looms.",
          zh: "去云锦博物馆看大花楼织机。",
        },
      },
      {
        time: "12:00",
        text: {
          fr: "Canard salé de Nankin pour déjeuner.",
          en: "Nanjing salted duck for lunch.",
          zh: "午饭吃南京盐水鸭。",
        },
      },
      {
        time: "14:00",
        text: {
          fr: "Montagne Pourpre et mausolée de Sun Yat-sen.",
          en: "Purple Mountain and the Sun Yat-sen Mausoleum.",
          zh: "紫金山和中山陵。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Temple de Confucius et rivière Qinhuai illuminée.",
          en: "Confucius Temple and the lit-up Qinhuai River.",
          zh: "夫子庙和秦淮河夜景。",
        },
      },
    ],
    words: [
      {
        hanzi: "织机",
        pinyin: "zhījī",
        meaning: { fr: "métier à tisser", en: "loom", zh: "织布机" },
      },
      {
        hanzi: "金线",
        pinyin: "jīnxiàn",
        meaning: { fr: "fil d'or", en: "gold thread", zh: "金线" },
      },
      {
        hanzi: "龙袍",
        pinyin: "lóngpáo",
        meaning: { fr: "robe impériale", en: "dragon robe", zh: "皇帝的袍子" },
      },
    ],
    souvenirs: [
      {
        fr: "Un marque-page ou une pochette en brocart.",
        en: "A brocade bookmark or pouch.",
        zh: "一枚云锦书签或小包。",
      },
      {
        fr: "Des galets de Yuhuatai, les pierres colorées de Nankin.",
        en: "Yuhua pebbles, Nanjing's colourful stones.",
        zh: "几颗南京雨花石。",
      },
    ],
    wikiTitles: ["Nanjing brocade", "Nanjing"],
  },
  {
    slug: "pivoines-luoyang",
    citySlug: "luoyang",
    family: "nature",
    name: {
      fr: "Les pivoines de Luoyang",
      en: "Luoyang peonies",
      zh: "洛阳牡丹",
    },
    short: { fr: "Pivoines", en: "Peonies", zh: "牡丹" },
    hanzi: "牡丹",
    pinyin: "mǔdān",
    tagline: {
      fr: "Chaque printemps, l'ancienne capitale se couvre de pivoines, la fleur des empereurs.",
      en: "Every spring, the old capital is covered in peonies, the flower of emperors.",
      zh: "每到春天，这座古都开满牡丹，帝王之花。",
    },
    gesture: {
      fr: "Luoyang cultive la pivoine depuis plus de mille ans, et des centaines de variétés y fleurissent, du blanc au pourpre presque noir. Les jardiniers greffent et protègent les plants toute l'année pour une floraison qui ne dure que quelques semaines. La ville organise alors sa fête de la pivoine, et les parcs restent ouverts tard.",
      en: "Luoyang has grown peonies for over a thousand years, and hundreds of varieties bloom here, from white to almost black purple. Gardeners graft and protect the plants all year for a bloom that lasts only a few weeks. The city then holds its peony festival, and the parks stay open late.",
      zh: "洛阳种牡丹已有一千多年，从白色到近乎黑紫，几百个品种在这里开放。花农一年到头嫁接、养护，只为几周的花期。那时城里举办牡丹文化节，公园也开到很晚。",
    },
    months: [4],
    seasonNote: {
      fr: "La floraison va de début avril à début mai, selon la météo. Réservez l'hôtel tôt, la ville est pleine.",
      en: "The bloom runs from early April to early May, depending on the weather. Book your hotel early: the city fills up.",
      zh: "花期一般从四月初到五月初，要看天气。酒店要早订，城里人很多。",
    },
    places: ["gen-peony-museum-9564898", "gen-longmen-grottoes-2644818"],
    day: [
      {
        time: "07:30",
        text: {
          fr: "Un jardin de pivoines à l'ouverture, avant la foule.",
          en: "A peony garden at opening time, before the crowds.",
          zh: "一开门就去牡丹园，避开人潮。",
        },
      },
      {
        time: "10:30",
        text: {
          fr: "Les grottes de Longmen et leurs bouddhas taillés dans la falaise.",
          en: "The Longmen Grottoes and their Buddhas carved into the cliff.",
          zh: "龙门石窟看崖壁上的佛像。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Musée de la pivoine.",
          en: "Peony Museum.",
          zh: "牡丹博物馆。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Le banquet d'eau de Luoyang, une suite de plats en bouillon.",
          en: "The Luoyang water banquet, a sequence of dishes in broth.",
          zh: "吃一桌洛阳水席。",
        },
      },
    ],
    words: [
      {
        hanzi: "花开",
        pinyin: "huā kāi",
        meaning: {
          fr: "les fleurs s'ouvrent",
          en: "the flowers bloom",
          zh: "开花",
        },
      },
      {
        hanzi: "花园",
        pinyin: "huāyuán",
        meaning: { fr: "jardin", en: "garden", zh: "花园" },
      },
      {
        hanzi: "真美",
        pinyin: "zhēn měi",
        meaning: { fr: "c'est magnifique", en: "so beautiful", zh: "真漂亮" },
      },
    ],
    souvenirs: [
      {
        fr: "Des gâteaux à la pivoine.",
        en: "Peony pastries.",
        zh: "牡丹饼。",
      },
      {
        fr: "Une reproduction de céramique trois couleurs des Tang, l'autre spécialité de la ville.",
        en: "A replica of Tang three-colour pottery, the city's other speciality.",
        zh: "一件仿唐三彩，洛阳的另一张名片。",
      },
    ],
    wikiTitles: ["Luoyang Peony Festival", "Paeonia suffruticosa"],
  },
  {
    slug: "cormorans-yangshuo",
    citySlug: "yangshuo",
    family: "nature",
    name: {
      fr: "La pêche au cormoran sur le Li",
      en: "Cormorant fishing on the Li River",
      zh: "漓江鸬鹚捕鱼",
    },
    short: { fr: "Cormorans", en: "Cormorants", zh: "鸬鹚" },
    hanzi: "鸬鹚",
    pinyin: "lúcí",
    tagline: {
      fr: "À l'aube, sur un radeau de bambou, un vieux pêcheur et ses cormorans glissent entre les pitons calcaires.",
      en: "At dawn, on a bamboo raft, an old fisherman and his cormorants glide between the limestone peaks.",
      zh: "清晨，老渔翁撑着竹筏，带着鸬鹚穿行在喀斯特山峰之间。",
    },
    gesture: {
      fr: "Le pêcheur dresse ses cormorans à plonger et à lui rapporter les poissons. Un lien au cou les empêche d'avaler les plus gros, et ils reçoivent les petits en récompense. Aujourd'hui, la pratique se fait surtout en démonstration, par quelques pêcheurs âgés qui posent pour les visiteurs à Xingping.",
      en: "The fisherman trains his cormorants to dive and bring the fish back to him. A cord around the neck stops them swallowing the big ones, and they get the small ones as a reward. Today it's mostly a demonstration, by a few elderly fishermen who pose for visitors in Xingping.",
      zh: "渔翁训练鸬鹚下水捕鱼、把鱼交回来。脖子上套一根绳，大鱼吞不下去，小鱼就当奖励。如今这多半是表演，兴坪有几位老渔翁专门摆姿势给游客拍照。",
    },
    months: [4, 5, 9, 10],
    seasonNote: {
      fr: "Au printemps, la brume accroche les sommets. L'été est chaud et pluvieux, l'automne plus clair.",
      en: "In spring, mist clings to the peaks. Summer is hot and rainy, autumn clearer.",
      zh: "春天山顶常有云雾。夏天又热又多雨，秋天更晴朗。",
    },
    places: ["wv-yangshuo-yangdi-xingping-scenic-area"],
    day: [
      {
        time: "06:00",
        text: {
          fr: "Lever de soleil à Xingping, avec un pêcheur et ses oiseaux.",
          en: "Sunrise in Xingping, with a fisherman and his birds.",
          zh: "在兴坪看日出，还有渔翁和鸬鹚。",
        },
      },
      {
        time: "09:00",
        text: {
          fr: "Radeau sur le Li, de Yangdi à Xingping.",
          en: "Raft on the Li, from Yangdi to Xingping.",
          zh: "坐竹筏从杨堤漂到兴坪。",
        },
      },
      {
        time: "13:00",
        text: {
          fr: "Poisson à la bière, la spécialité de Yangshuo.",
          en: "Beer fish, Yangshuo's speciality.",
          zh: "吃阳朔啤酒鱼。",
        },
      },
      {
        time: "16:00",
        text: {
          fr: "Vélo dans la vallée de la rivière Yulong.",
          en: "Cycling in the Yulong River valley.",
          zh: "在遇龙河边骑车。",
        },
      },
    ],
    words: [
      {
        hanzi: "竹筏",
        pinyin: "zhúfá",
        meaning: { fr: "radeau de bambou", en: "bamboo raft", zh: "竹筏" },
      },
      {
        hanzi: "渔翁",
        pinyin: "yúwēng",
        meaning: { fr: "vieux pêcheur", en: "old fisherman", zh: "老渔夫" },
      },
      {
        hanzi: "漓江",
        pinyin: "Lí Jiāng",
        meaning: { fr: "la rivière Li", en: "the Li River", zh: "漓江" },
      },
    ],
    souvenirs: [
      {
        fr: "Du thé à l'osmanthus, la fleur de Guilin.",
        en: "Osmanthus tea, Guilin's flower.",
        zh: "桂林桂花茶。",
      },
      {
        fr: "Un pot de sauce pimentée de Guilin.",
        en: "A jar of Guilin chilli sauce.",
        zh: "一瓶桂林辣椒酱。",
      },
    ],
    wikiTitles: ["Cormorant fishing", "Li River (Guangxi)"],
  },
  {
    slug: "quartier-musulman-xian",
    citySlug: "xian",
    family: "cuisine",
    name: {
      fr: "La cuisine du quartier musulman de Xi'an",
      en: "Food of Xi'an's Muslim Quarter",
      zh: "西安回民街美食",
    },
    short: { fr: "Rue gourmande", en: "Street food", zh: "回民街" },
    hanzi: "肉夹馍",
    pinyin: "ròujiāmó",
    tagline: {
      fr: "Derrière la tour du Tambour, les Hui servent depuis des siècles pain farci, soupe de mouton et brochettes au cumin.",
      en: "Behind the Drum Tower, the Hui have served stuffed bread, mutton soup and cumin skewers for centuries.",
      zh: "鼓楼后面，回族人几百年来一直卖肉夹馍、羊肉泡馍和孜然烤串。",
    },
    gesture: {
      fr: "Pour le paomo, on émiette soi-même un pain rond et dur en tout petits morceaux dans son bol, puis le cuisinier le couvre de bouillon de mouton. Le roujiamo, souvent appelé hamburger chinois, glisse de la viande mijotée dans un petit pain grillé. Dans ce quartier, la cuisine est halal : pas de porc.",
      en: "For paomo, you crumble a hard round bread into tiny pieces in your bowl yourself, then the cook covers it with mutton broth. The roujiamo, often called the Chinese hamburger, tucks braised meat into a toasted bun. In this quarter the food is halal: no pork.",
      zh: "吃泡馍要自己把硬馍掰成小碎块放进碗里，再由师傅浇上羊肉汤。肉夹馍常被叫作中式汉堡，烤馍里夹着炖肉。回民街的吃食都是清真的，不含猪肉。",
    },
    months: ALL_YEAR,
    seasonNote: {
      fr: "Toute l'année. Les stands sont les plus animés le soir ; le paomo se mange plutôt le matin.",
      en: "All year. The stalls are liveliest in the evening; paomo is more of a morning dish.",
      zh: "全年都可以。晚上摊位最热闹，泡馍更适合早上吃。",
    },
    places: ["muslim-quarter-food-crawl"],
    day: [
      {
        time: "08:00",
        text: {
          fr: "Paomo au petit-déjeuner, en prenant le temps d'émietter son pain.",
          en: "Paomo for breakfast, taking time to crumble your bread.",
          zh: "早饭吃泡馍，慢慢掰馍。",
        },
      },
      {
        time: "10:00",
        text: {
          fr: "Tour des remparts à vélo.",
          en: "Cycling round the city walls.",
          zh: "在城墙上骑自行车。",
        },
      },
      {
        time: "14:00",
        text: {
          fr: "La forêt des stèles.",
          en: "The Forest of Stone Steles.",
          zh: "碑林博物馆。",
        },
      },
      {
        time: "18:30",
        text: {
          fr: "Le quartier musulman à la tombée de la nuit.",
          en: "The Muslim Quarter as night falls.",
          zh: "傍晚逛回民街。",
        },
      },
    ],
    words: [
      {
        hanzi: "泡馍",
        pinyin: "pàomó",
        meaning: {
          fr: "pain émietté dans la soupe",
          en: "bread soaked in soup",
          zh: "羊肉泡馍",
        },
      },
      {
        hanzi: "清真",
        pinyin: "qīngzhēn",
        meaning: { fr: "halal", en: "halal", zh: "清真" },
      },
      {
        hanzi: "羊肉串",
        pinyin: "yángròu chuàn",
        meaning: {
          fr: "brochette de mouton",
          en: "lamb skewer",
          zh: "烤羊肉串",
        },
      },
    ],
    souvenirs: [
      {
        fr: "Des galettes de kaki, douces et frites.",
        en: "Persimmon cakes, sweet and fried.",
        zh: "黄桂柿子饼。",
      },
      {
        fr: "Un sachet d'épices au cumin pour les brochettes.",
        en: "A pouch of cumin spice for skewers.",
        zh: "一包烤串用的孜然粉。",
      },
    ],
    wikiTitles: ["Roujiamo", "Paomo"],
  },
  {
    slug: "xiaolongbao-shanghai",
    citySlug: "shanghai",
    family: "cuisine",
    name: {
      fr: "Les xiaolongbao de Nanxiang",
      en: "Nanxiang xiaolongbao",
      zh: "南翔小笼包",
    },
    short: { fr: "Xiaolongbao", en: "Soup dumplings", zh: "小笼包" },
    hanzi: "小笼包",
    pinyin: "xiǎolóngbāo",
    tagline: {
      fr: "Dans la petite ville de Nanxiang, au bout d'une ligne de métro, sont nés les raviolis pleins de bouillon.",
      en: "In the small town of Nanxiang, at the end of a metro line, soup-filled dumplings were born.",
      zh: "小笼包诞生在地铁线另一头的南翔古镇。",
    },
    gesture: {
      fr: "La farce de porc est mélangée à une gelée de bouillon, qui fond à la cuisson. La pâte, très fine, est pincée en une quinzaine de plis au moins. Pour ne pas se brûler : on pose le ravioli sur la cuillère, on perce un petit trou, on aspire le bouillon, puis on le mange avec du vinaigre et du gingembre.",
      en: "The pork filling is mixed with broth jelly, which melts as it steams. The very thin dough is pinched into at least fifteen folds. To avoid getting burnt: set the dumpling on your spoon, bite a small hole, sip the broth, then eat it with vinegar and ginger.",
      zh: "猪肉馅里拌了肉皮冻，蒸的时候化成汤汁。皮擀得很薄，至少捏十五个褶。不想烫嘴就这样吃：放在勺子上，先咬个小口吸汤，再蘸醋和姜丝吃。",
    },
    months: ALL_YEAR,
    seasonNote: {
      fr: "Toute l'année. Les jours de semaine, Nanxiang est beaucoup plus calme.",
      en: "All year. On weekdays, Nanxiang is much quieter.",
      zh: "全年都可以。工作日的南翔安静得多。",
    },
    places: [
      "wv-shanghai-nanxiang-old-town",
      "wv-shanghai-nanxiang-steamed-bun-restaurant",
      "gen-guyi-garden-3944730",
    ],
    day: [
      {
        time: "09:30",
        text: {
          fr: "Ligne 11 du métro jusqu'à Nanxiang.",
          en: "Metro line 11 to Nanxiang.",
          zh: "坐地铁11号线到南翔。",
        },
      },
      {
        time: "10:30",
        text: {
          fr: "Le jardin Guyi, un des plus anciens de Shanghai.",
          en: "Guyi Garden, one of Shanghai's oldest.",
          zh: "逛古猗园，上海最老的园林之一。",
        },
      },
      {
        time: "12:00",
        text: {
          fr: "Xiaolongbao dans la vieille ville de Nanxiang.",
          en: "Xiaolongbao in Nanxiang old town.",
          zh: "在南翔老街吃小笼包。",
        },
      },
      {
        time: "19:30",
        text: {
          fr: "Retour en ville, le Bund illuminé.",
          en: "Back in town, the Bund lit up.",
          zh: "回市区看外滩夜景。",
        },
      },
    ],
    words: [
      {
        hanzi: "汤",
        pinyin: "tāng",
        meaning: { fr: "bouillon", en: "broth", zh: "汤" },
      },
      {
        hanzi: "醋",
        pinyin: "cù",
        meaning: { fr: "vinaigre", en: "vinegar", zh: "醋" },
      },
      {
        hanzi: "一笼",
        pinyin: "yì lóng",
        meaning: { fr: "un panier vapeur", en: "one steamer", zh: "一笼" },
      },
    ],
    souvenirs: [
      {
        fr: "Un petit panier vapeur en bambou.",
        en: "A small bamboo steamer.",
        zh: "一个小竹蒸笼。",
      },
      {
        fr: "Une bouteille de vinaigre noir de Zhenjiang, celui des xiaolongbao.",
        en: "A bottle of Zhenjiang black vinegar, the one for xiaolongbao.",
        zh: "一瓶配小笼包的镇江香醋。",
      },
    ],
    wikiTitles: ["Xiaolongbao", "Nanxiang"],
  },
  {
    slug: "pasteis-macao",
    citySlug: "macao",
    family: "cuisine",
    name: {
      fr: "Les pastéis de nata de Macao",
      en: "Macau egg tarts",
      zh: "澳门葡挞",
    },
    short: { fr: "Flans portugais", en: "Egg tarts", zh: "葡挞" },
    hanzi: "葡挞",
    pinyin: "pútà",
    tagline: {
      fr: "Héritage portugais, le petit flan à pâte feuilletée se mange encore tiède, caramélisé sur le dessus.",
      en: "A Portuguese legacy, the flaky custard tart is eaten still warm, caramelised on top.",
      zh: "葡萄牙留下的味道：酥皮蛋挞趁热吃，表面烤得焦糖色。",
    },
    gesture: {
      fr: "La pâte feuilletée est roulée en spirale puis pressée dans de petits moules, remplie de crème aux œufs et cuite à four très chaud, qui noircit le dessus par endroits. La version de Macao s'est fait connaître à la boulangerie Lord Stow's, ouverte en 1989 dans le village de Coloane.",
      en: "The puff pastry is rolled into a spiral then pressed into small tins, filled with egg custard and baked in a very hot oven that blackens the top in spots. The Macau version became famous at Lord Stow's Bakery, opened in 1989 in Coloane village.",
      zh: "酥皮卷成螺旋再压进小模具，倒入蛋奶浆，用高温烤到表面局部焦黑。澳门葡挞因路环村1989年开业的安德鲁饼店而出名。",
    },
    months: ALL_YEAR,
    seasonNote: {
      fr: "Toute l'année. De l'automne au printemps, il fait plus doux pour marcher entre les îles.",
      en: "All year. From autumn to spring, it's milder for walking between the islands.",
      zh: "全年都可以。秋天到春天天气更温和，适合在离岛间走走。",
    },
    places: ["wv-macao-lord-stow-s-bakery", "wv-macao-margaret-s-cafe-e-nata"],
    day: [
      {
        time: "09:30",
        text: {
          fr: "Place du Senado et ruines de Saint-Paul.",
          en: "Senado Square and the Ruins of St. Paul's.",
          zh: "议事亭前地和大三巴牌坊。",
        },
      },
      {
        time: "12:00",
        text: {
          fr: "Un flan tiède au Margaret's Café e Nata.",
          en: "A warm tart at Margaret's Café e Nata.",
          zh: "在玛嘉烈蛋挞店吃一个热葡挞。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Le village de Coloane et la boulangerie Lord Stow's.",
          en: "Coloane village and Lord Stow's Bakery.",
          zh: "去路环村和安德鲁饼店。",
        },
      },
      {
        time: "19:00",
        text: {
          fr: "Dîner macanais dans le village de Taipa.",
          en: "Macanese dinner in Taipa village.",
          zh: "在氹仔旧城区吃土生葡菜。",
        },
      },
    ],
    words: [
      {
        hanzi: "蛋挞",
        pinyin: "dàntà",
        meaning: { fr: "flan aux œufs", en: "egg tart", zh: "蛋挞" },
      },
      {
        hanzi: "热的",
        pinyin: "rè de",
        meaning: { fr: "chaud", en: "hot", zh: "热的" },
      },
      {
        hanzi: "两个",
        pinyin: "liǎng gè",
        meaning: { fr: "deux", en: "two of them", zh: "两个" },
      },
    ],
    souvenirs: [
      {
        fr: "Des biscuits aux amandes, vendus le long de la rue des ruines de Saint-Paul.",
        en: "Almond cookies, sold along the street to St. Paul's ruins.",
        zh: "大三巴街上卖的杏仁饼。",
      },
      {
        fr: "Un carreau d'azulejo peint, souvenir du Portugal.",
        en: "A painted azulejo tile, a reminder of Portugal.",
        zh: "一块葡式花砖。",
      },
    ],
    wikiTitles: ["Pastel de nata", "Coloane"],
  },
  {
    slug: "fresques-dunhuang",
    citySlug: "dunhuang",
    family: "artisanat",
    name: {
      fr: "Les fresques de Dunhuang",
      en: "The Dunhuang murals",
      zh: "敦煌壁画",
    },
    short: { fr: "Fresques", en: "Murals", zh: "壁画" },
    hanzi: "飞天",
    pinyin: "fēitiān",
    tagline: {
      fr: "À l'entrée du désert, des centaines de grottes peintes racontent mille ans de bouddhisme sur la route de la soie.",
      en: "At the edge of the desert, hundreds of painted caves tell a thousand years of Buddhism on the Silk Road.",
      zh: "大漠边上，几百个彩绘洞窟讲述着丝绸之路上千年的佛教故事。",
    },
    gesture: {
      fr: "Des moines et des artisans ont creusé et peint les grottes de Mogao pendant près de mille ans. Les couleurs viennent de pigments minéraux : malachite pour le vert, lapis-lazuli pour le bleu. Aujourd'hui, des peintres de l'académie de Dunhuang recopient les fresques à la main, trait par trait, avec les mêmes pigments.",
      en: "Monks and artisans dug and painted the Mogao caves for nearly a thousand years. The colours come from mineral pigments: malachite for green, lapis lazuli for blue. Today, painters from the Dunhuang Academy copy the murals by hand, stroke by stroke, with the same pigments.",
      zh: "僧人和工匠在莫高窟开窟作画将近一千年。颜色来自矿物颜料：孔雀石是绿，青金石是蓝。如今敦煌研究院的画师仍用同样的颜料，一笔一笔手工临摹壁画。",
    },
    months: [5, 6, 9, 10],
    seasonNote: {
      fr: "Les entrées à Mogao sont limitées chaque jour : réservez longtemps à l'avance, surtout l'été. Les grottes ouvertes changent par roulement.",
      en: "Entries to Mogao are capped each day: book well ahead, especially in summer. The open caves rotate.",
      zh: "莫高窟每天限流，要提前很久预约，夏天尤其紧张。开放的洞窟轮流更换。",
    },
    places: ["gen-mogao-caves-2563307", "gen-dunhuang-museum-5315277"],
    day: [
      {
        time: "08:30",
        text: {
          fr: "Grottes de Mogao, avec un guide qui éclaire les fresques à la lampe.",
          en: "Mogao Caves, with a guide lighting the murals with a torch.",
          zh: "参观莫高窟，讲解员打手电照亮壁画。",
        },
      },
      {
        time: "14:00",
        text: {
          fr: "Musée de Dunhuang.",
          en: "Dunhuang Museum.",
          zh: "敦煌博物馆。",
        },
      },
      {
        time: "18:00",
        text: {
          fr: "Dunes de Mingsha et lac du Croissant au coucher du soleil.",
          en: "Mingsha dunes and Crescent Lake at sunset.",
          zh: "日落时去鸣沙山月牙泉。",
        },
      },
      {
        time: "21:00",
        text: {
          fr: "Marché de nuit de Shazhou.",
          en: "Shazhou night market.",
          zh: "逛沙洲夜市。",
        },
      },
    ],
    words: [
      {
        hanzi: "壁画",
        pinyin: "bìhuà",
        meaning: { fr: "fresque", en: "mural", zh: "壁画" },
      },
      {
        hanzi: "石窟",
        pinyin: "shíkū",
        meaning: { fr: "grottes", en: "grottoes", zh: "石窟" },
      },
      {
        hanzi: "预约",
        pinyin: "yùyuē",
        meaning: { fr: "réserver", en: "to book", zh: "预约" },
      },
    ],
    souvenirs: [
      {
        fr: "Une reproduction de fresque peinte à la main.",
        en: "A hand-painted copy of a mural.",
        zh: "一幅手绘壁画临摹。",
      },
      {
        fr: "Des abricots et des dattes séchés du marché de nuit.",
        en: "Dried apricots and dates from the night market.",
        zh: "夜市上的杏干和红枣。",
      },
    ],
    wikiTitles: ["Mogao Caves", "Dunhuang"],
  },
  {
    slug: "dongba-lijiang",
    citySlug: "lijiang",
    family: "artisanat",
    name: {
      fr: "L'écriture dongba des Naxi",
      en: "Naxi Dongba script",
      zh: "纳西东巴文",
    },
    short: { fr: "Écriture dongba", en: "Dongba script", zh: "东巴文" },
    hanzi: "东巴文",
    pinyin: "Dōngbā wén",
    tagline: {
      fr: "À Lijiang, les prêtres naxi écrivent encore avec des pictogrammes, l'une des dernières écritures de ce type au monde.",
      en: "In Lijiang, Naxi priests still write with pictograms, one of the last living scripts of its kind.",
      zh: "在丽江，纳西族东巴仍在使用象形文字，这是世界上仅存的活着的象形文字之一。",
    },
    gesture: {
      fr: "Les dongba, prêtres des Naxi, notaient leurs rites et leurs récits avec plus d'un millier de pictogrammes : un oiseau, une montagne, un soleil. Ils écrivent au pinceau de bambou sur un papier épais fabriqué à la main à partir d'écorce. Leurs manuscrits sont inscrits au registre Mémoire du monde de l'Unesco.",
      en: "The dongba, the Naxi priests, recorded their rites and stories with over a thousand pictograms: a bird, a mountain, a sun. They write with a bamboo pen on thick paper handmade from bark. Their manuscripts are on UNESCO's Memory of the World register.",
      zh: "东巴是纳西族的祭司，用一千多个象形符号记录仪式和故事：一只鸟、一座山、一个太阳。他们用竹笔在树皮做的厚手工纸上书写。东巴古籍已列入联合国教科文组织世界记忆名录。",
    },
    months: [3, 4, 5, 9, 10, 11],
    seasonNote: {
      fr: "Musées et ateliers ouvrent toute l'année. Le printemps et l'automne offrent le ciel le plus clair sur la montagne du Dragon de jade.",
      en: "Museums and workshops are open all year. Spring and autumn bring the clearest skies over Jade Dragon Snow Mountain.",
      zh: "博物馆和作坊全年开放。春秋两季玉龙雪山上空最晴朗。",
    },
    places: [
      "wv-lijiang-dongba-cultural-museum",
      "wv-lijiang-baisha-murals",
      "wv-lijiang-naxi-concert-hall",
    ],
    day: [
      {
        time: "09:00",
        text: {
          fr: "Musée culturel dongba, où un prêtre écrit devant les visiteurs.",
          en: "Dongba Cultural Museum, where a priest writes in front of visitors.",
          zh: "东巴文化博物馆，看东巴现场书写。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Le village de Baisha et ses fresques anciennes.",
          en: "Baisha village and its old murals.",
          zh: "白沙古镇看白沙壁画。",
        },
      },
      {
        time: "13:00",
        text: {
          fr: "Galette de Lijiang pour déjeuner.",
          en: "Lijiang flatbread for lunch.",
          zh: "午饭吃丽江粑粑。",
        },
      },
      {
        time: "20:00",
        text: {
          fr: "Concert de musique ancienne naxi.",
          en: "A concert of ancient Naxi music.",
          zh: "听纳西古乐。",
        },
      },
    ],
    words: [
      {
        hanzi: "纳西族",
        pinyin: "Nàxīzú",
        meaning: { fr: "les Naxi", en: "the Naxi people", zh: "纳西族" },
      },
      {
        hanzi: "象形文字",
        pinyin: "xiàngxíng wénzì",
        meaning: { fr: "pictogrammes", en: "pictograms", zh: "象形文字" },
      },
      {
        hanzi: "名字",
        pinyin: "míngzi",
        meaning: { fr: "prénom, nom", en: "name", zh: "名字" },
      },
    ],
    souvenirs: [
      {
        fr: "Son prénom écrit en dongba sur papier fait main.",
        en: "Your name written in Dongba on handmade paper.",
        zh: "请东巴用手工纸写上自己的名字。",
      },
      {
        fr: "Une broderie naxi de l'institut de Baisha.",
        en: "A Naxi embroidery from the Baisha institute.",
        zh: "白沙刺绣院的纳西刺绣。",
      },
    ],
    wikiTitles: ["Dongba symbols", "Lijiang"],
  },
  {
    slug: "jasmin-fuzhou",
    citySlug: "fuzhou",
    family: "the",
    name: {
      fr: "Le thé au jasmin de Fuzhou",
      en: "Fuzhou jasmine tea",
      zh: "福州茉莉花茶",
    },
    short: { fr: "Jasmin", en: "Jasmine", zh: "茉莉" },
    hanzi: "茉莉花茶",
    pinyin: "mòlìhuā chá",
    tagline: {
      fr: "Dans la ville qui l'a inventé, le thé vert passe ses nuits d'été avec des fleurs de jasmin fraîches.",
      en: "In the city that invented it, green tea spends summer nights with fresh jasmine flowers.",
      zh: "在茉莉花茶的发源地，绿茶夏夜里和新鲜茉莉花待在一起。",
    },
    gesture: {
      fr: "Les boutons de jasmin sont cueillis l'après-midi, puis mêlés au thé vert le soir, au moment où ils s'ouvrent et libèrent leur parfum. Au matin, on retire les fleurs fanées. Les meilleurs thés repassent ainsi plusieurs nuits avec des fleurs neuves. Le système du jasmin et du thé de Fuzhou est classé patrimoine agricole mondial par la FAO.",
      en: "Jasmine buds are picked in the afternoon, then mixed with green tea in the evening, just as they open and release their scent. In the morning, the spent flowers are removed. The best teas go through several nights with fresh flowers. Fuzhou's jasmine and tea system is listed as a globally important agricultural heritage system by the FAO.",
      zh: "茉莉花苞下午采摘，晚上花开吐香时和绿茶拌在一起。第二天早上把萎掉的花筛出。好茶要这样换新花窨好几个晚上。福州茉莉花与茶文化系统被联合国粮农组织列为全球重要农业文化遗产。",
    },
    months: [6, 7, 8, 9],
    seasonNote: {
      fr: "Le jasmin fleurit l'été, c'est la saison du parfumage. Le reste de l'année, le thé se trouve partout en ville.",
      en: "Jasmine blooms in summer, the scenting season. The rest of the year, the tea is sold all over town.",
      zh: "茉莉夏天开花，正是窨茶的季节。其他时候城里也到处买得到。",
    },
    places: ["gen-sanfang-qixiang-5970875", "wv-fuzhou-fujian-museum"],
    day: [
      {
        time: "09:00",
        text: {
          fr: "Les ruelles de Sanfang Qixiang et leurs maisons de marchands.",
          en: "The Sanfang Qixiang lanes and their merchant houses.",
          zh: "逛三坊七巷的老宅。",
        },
      },
      {
        time: "11:00",
        text: {
          fr: "Dégustation dans une boutique de thé au jasmin.",
          en: "A tasting in a jasmine tea shop.",
          zh: "在茶庄品茉莉花茶。",
        },
      },
      {
        time: "12:30",
        text: {
          fr: "Soupe de boulettes de poisson, la spécialité de Fuzhou.",
          en: "Fish ball soup, Fuzhou's speciality.",
          zh: "吃一碗福州鱼丸。",
        },
      },
      {
        time: "15:00",
        text: {
          fr: "Musée du Fujian.",
          en: "Fujian Museum.",
          zh: "福建博物院。",
        },
      },
    ],
    words: [
      {
        hanzi: "茉莉",
        pinyin: "mòlì",
        meaning: { fr: "jasmin", en: "jasmine", zh: "茉莉" },
      },
      {
        hanzi: "香",
        pinyin: "xiāng",
        meaning: { fr: "parfumé", en: "fragrant", zh: "香" },
      },
      {
        hanzi: "绿茶",
        pinyin: "lǜchá",
        meaning: { fr: "thé vert", en: "green tea", zh: "绿茶" },
      },
    ],
    souvenirs: [
      {
        fr: "Du thé au jasmin en perles roulées à la main.",
        en: "Hand-rolled jasmine pearl tea.",
        zh: "手工茉莉龙珠。",
      },
      {
        fr: "Un objet en laque sans âme de Fuzhou, léger comme du carton.",
        en: "A piece of Fuzhou bodiless lacquer, light as cardboard.",
        zh: "一件轻如纸板的福州脱胎漆器。",
      },
    ],
    wikiTitles: ["Jasmine tea", "Fuzhou"],
  },
];
