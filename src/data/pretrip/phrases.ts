import type { LocalizedText } from "@/data/cities/types";

export type PhraseCategory =
  "politesse" | "restauration" | "transport" | "achats" | "urgence";

export interface Phrase {
  slug: string;
  hanzi: string;
  pinyin: string;
  meaning: LocalizedText;
  category: PhraseCategory;
}

export const phrases: Phrase[] = [
  // Politesse
  {
    slug: "hello",
    hanzi: "你好",
    pinyin: "nǐ hǎo",
    meaning: { fr: "Bonjour", en: "Hello", zh: "问候" },
    category: "politesse",
  },
  {
    slug: "thanks",
    hanzi: "谢谢",
    pinyin: "xièxie",
    meaning: { fr: "Merci", en: "Thank you", zh: "致谢" },
    category: "politesse",
  },
  {
    slug: "youre-welcome",
    hanzi: "不客气",
    pinyin: "bù kèqi",
    meaning: { fr: "De rien", en: "You're welcome", zh: "回应致谢" },
    category: "politesse",
  },
  {
    slug: "sorry",
    hanzi: "对不起",
    pinyin: "duìbuqǐ",
    meaning: { fr: "Désolé", en: "Sorry", zh: "致歉" },
    category: "politesse",
  },
  {
    slug: "bye",
    hanzi: "再见",
    pinyin: "zàijiàn",
    meaning: { fr: "Au revoir", en: "Goodbye", zh: "告别" },
    category: "politesse",
  },

  // Restauration
  {
    slug: "want-this",
    hanzi: "我要这个",
    pinyin: "wǒ yào zhège",
    meaning: { fr: "Je voudrais ceci", en: "I'd like this", zh: "点菜" },
    category: "restauration",
  },
  {
    slug: "how-much",
    hanzi: "多少钱?",
    pinyin: "duōshao qián?",
    meaning: { fr: "Combien ?", en: "How much?", zh: "询问价格" },
    category: "restauration",
  },
  {
    slug: "not-spicy",
    hanzi: "不要辣",
    pinyin: "bùyào là",
    meaning: { fr: "Pas épicé", en: "No spicy", zh: "不加辣" },
    category: "restauration",
  },
  {
    slug: "vegetarian",
    hanzi: "我吃素",
    pinyin: "wǒ chī sù",
    meaning: { fr: "Je suis végétarien", en: "I'm vegetarian", zh: "素食" },
    category: "restauration",
  },
  {
    slug: "halal",
    hanzi: "清真吗?",
    pinyin: "qīngzhēn ma?",
    meaning: { fr: "Est-ce halal ?", en: "Is this halal?", zh: "询问清真" },
    category: "restauration",
  },
  {
    slug: "bill",
    hanzi: "买单",
    pinyin: "mǎidān",
    meaning: { fr: "L'addition", en: "The bill", zh: "结账" },
    category: "restauration",
  },

  // Transport
  {
    slug: "how-to",
    hanzi: "怎么去…?",
    pinyin: "zěnme qù...?",
    meaning: {
      fr: "Comment aller à… ?",
      en: "How do I get to…?",
      zh: "问路",
    },
    category: "transport",
  },
  {
    slug: "stops",
    hanzi: "多少站?",
    pinyin: "duōshao zhàn?",
    meaning: {
      fr: "Combien d'arrêts ?",
      en: "How many stops?",
      zh: "询问站数",
    },
    category: "transport",
  },
  {
    slug: "this-goes-to",
    hanzi: "这是去…的车吗?",
    pinyin: "zhè shì qù... de chē ma?",
    meaning: {
      fr: "Ce bus/train va à… ?",
      en: "Does this go to…?",
      zh: "确认线路",
    },
    category: "transport",
  },
  {
    slug: "get-off",
    hanzi: "在哪里下车?",
    pinyin: "zài nǎli xià chē?",
    meaning: {
      fr: "Où descendre ?",
      en: "Where do I get off?",
      zh: "询问下车点",
    },
    category: "transport",
  },
  {
    slug: "taxi",
    hanzi: "出租车",
    pinyin: "chūzūchē",
    meaning: { fr: "Taxi", en: "Taxi", zh: "出租车" },
    category: "transport",
  },

  // Urgence
  {
    slug: "help",
    hanzi: "救命!",
    pinyin: "jiù mìng!",
    meaning: { fr: "Au secours !", en: "Help!", zh: "求救" },
    category: "urgence",
  },
  {
    slug: "sick",
    hanzi: "我生病了",
    pinyin: "wǒ shēng bìng le",
    meaning: { fr: "Je suis malade", en: "I'm sick", zh: "生病" },
    category: "urgence",
  },
  {
    slug: "police",
    hanzi: "警察",
    pinyin: "jǐngchá",
    meaning: { fr: "Police", en: "Police", zh: "警察" },
    category: "urgence",
  },
  {
    slug: "hospital",
    hanzi: "医院",
    pinyin: "yīyuàn",
    meaning: { fr: "Hôpital", en: "Hospital", zh: "医院" },
    category: "urgence",
  },
  {
    slug: "no-chinese",
    hanzi: "我不会说中文",
    pinyin: "wǒ bù huì shuō zhōngwén",
    meaning: {
      fr: "Je ne parle pas chinois",
      en: "I don't speak Chinese",
      zh: "表明语言能力",
    },
    category: "urgence",
  },
  {
    slug: "excuse-me",
    hanzi: "麻烦你",
    pinyin: "máfan nǐ",
    meaning: {
      fr: "Excusez-moi (pour demander un service)",
      en: "Excuse me (asking a favour)",
      zh: "请人帮忙时的客气话",
    },
    category: "politesse",
  },
  {
    slug: "no-problem",
    hanzi: "没关系",
    pinyin: "méi guānxi",
    meaning: { fr: "Pas de souci", en: "No problem", zh: "回应道歉" },
    category: "politesse",
  },
  {
    slug: "menu",
    hanzi: "有菜单吗?",
    pinyin: "yǒu càidān ma?",
    meaning: {
      fr: "Avez-vous un menu ?",
      en: "Do you have a menu?",
      zh: "询问菜单",
    },
    category: "restauration",
  },
  {
    slug: "no-coriander",
    hanzi: "不要香菜",
    pinyin: "bú yào xiāngcài",
    meaning: { fr: "Sans coriandre", en: "No coriander", zh: "点餐时去掉香菜" },
    category: "restauration",
  },
  {
    slug: "peanut-allergy",
    hanzi: "我对花生过敏",
    pinyin: "wǒ duì huāshēng guòmǐn",
    meaning: {
      fr: "Je suis allergique aux arachides",
      en: "I'm allergic to peanuts",
      zh: "说明过敏",
    },
    category: "restauration",
  },
  {
    slug: "takeaway",
    hanzi: "打包",
    pinyin: "dǎbāo",
    meaning: { fr: "À emporter", en: "To take away", zh: "外带或打包剩菜" },
    category: "restauration",
  },
  {
    slug: "to-this-address",
    hanzi: "请到这个地址",
    pinyin: "qǐng dào zhège dìzhǐ",
    meaning: {
      fr: "À cette adresse, s'il vous plaît",
      en: "To this address, please",
      zh: "打车时出示地址",
    },
    category: "transport",
  },
  {
    slug: "metro-station",
    hanzi: "地铁站在哪里?",
    pinyin: "dìtiě zhàn zài nǎlǐ?",
    meaning: {
      fr: "Où est la station de métro ?",
      en: "Where is the metro station?",
      zh: "询问地铁站",
    },
    category: "transport",
  },
  {
    slug: "toilets",
    hanzi: "厕所在哪里?",
    pinyin: "cèsuǒ zài nǎlǐ?",
    meaning: {
      fr: "Où sont les toilettes ?",
      en: "Where are the toilets?",
      zh: "询问厕所",
    },
    category: "transport",
  },
  {
    slug: "alipay",
    hanzi: "可以用支付宝吗?",
    pinyin: "kěyǐ yòng Zhīfùbǎo ma?",
    meaning: {
      fr: "Puis-je payer avec Alipay ?",
      en: "Can I pay with Alipay?",
      zh: "询问能否用支付宝",
    },
    category: "achats",
  },
  {
    slug: "card",
    hanzi: "可以刷卡吗?",
    pinyin: "kěyǐ shuākǎ ma?",
    meaning: {
      fr: "Puis-je payer par carte ?",
      en: "Can I pay by card?",
      zh: "询问能否刷卡",
    },
    category: "achats",
  },
  {
    slug: "too-expensive",
    hanzi: "太贵了",
    pinyin: "tài guì le",
    meaning: {
      fr: "C'est trop cher",
      en: "It's too expensive",
      zh: "讨价还价",
    },
    category: "achats",
  },
  {
    slug: "discount",
    hanzi: "能便宜一点吗?",
    pinyin: "néng piányi yìdiǎn ma?",
    meaning: {
      fr: "Pouvez-vous faire un prix ?",
      en: "Can you make it a bit cheaper?",
      zh: "请求降价",
    },
    category: "achats",
  },
  {
    slug: "just-looking",
    hanzi: "我只是看看",
    pinyin: "wǒ zhǐshì kànkan",
    meaning: {
      fr: "Je regarde seulement",
      en: "I'm just looking",
      zh: "婉拒推销",
    },
    category: "achats",
  },
  {
    slug: "help-me",
    hanzi: "请帮帮我",
    pinyin: "qǐng bāngbang wǒ",
    meaning: {
      fr: "Aidez-moi, s'il vous plaît",
      en: "Please help me",
      zh: "求助",
    },
    category: "urgence",
  },
  {
    slug: "lost-passport",
    hanzi: "我的护照丢了",
    pinyin: "wǒ de hùzhào diū le",
    meaning: {
      fr: "J'ai perdu mon passeport",
      en: "I've lost my passport",
      zh: "报失护照",
    },
    category: "urgence",
  },
  {
    slug: "ambulance",
    hanzi: "请叫救护车",
    pinyin: "qǐng jiào jiùhùchē",
    meaning: {
      fr: "Appelez une ambulance",
      en: "Call an ambulance",
      zh: "请求叫救护车",
    },
    category: "urgence",
  },
];

export const phraseCategories: PhraseCategory[] = [
  "politesse",
  "restauration",
  "transport",
  "achats",
  "urgence",
];
