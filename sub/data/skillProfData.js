/**
 * 技能熟练资料（职业 / 子职 / 职业特性授予）
 * 描述来源：玩家手册 2014「属性值应用」章节、玩家手册 2024「进行游戏·熟练」章节
 * 生成脚本：F:/mini_project/.cache/build_skill_data.py（勿手改数据段）
 */
var SKILL_DESC = {
 "athletics": {
  "name": "运动",
  "nameEn": "Athletics",
  "attr": "力量",
  "desc14": "力量（运动）检定涵盖了进行攀爬、跳跃、游泳时遇上的困难情况。其范例如下：\nl 你尝试攀爬陡坡或滑坡或者在攀爬的同时回避危害物，又或者在有东西想撞开你的情况下抓紧壁面。\nl 你尝试跳跃非常远的距离或在跳跃中施展花式。\nl 你尝试在凶险的水流，风暴浪涛或水草海域中挣扎游泳或浮出水面。或者其他生物试图将你推下水，或拉入水中，又或者以其他方式阻碍你游泳。",
  "desc24": "比平时跳的更远，在汹涌的水面上漂浮或是打碎什么东西。"
 },
 "acrobatics": {
  "name": "特技",
  "nameEn": "Acrobatics",
  "attr": "敏捷",
  "desc14": "敏捷（特技）检定涵盖了在冰块上奔跑，在绳索上平衡，在摇曳甲板上站稳等需要保持平衡的情况。DM也可能用敏捷（特技）检定来判定你能否完成某些体操特技，如前翻、侧翻、空翻、后翻等。",
  "desc24": "在复杂的环境里屹立不倒或是表演杂技特技。"
 },
 "sleight": {
  "name": "巧手",
  "nameEn": "Sleight of Hand",
  "attr": "敏捷",
  "desc14": "每当你尝试施行障眼法或巧手时（如把一些东西放在他人身上，或者将一件东西藏在自已身上），进行一次敏捷（巧手）检定。DM也可能会用敏捷（巧手）检定以判定你是否能从其他人的钱包或口袋中摸鱼。",
  "desc24": "扒窃口袋，藏起只手可握的小物件或是耍一些手上把戏。"
 },
 "stealth": {
  "name": "隐匿",
  "nameEn": "Stealth",
  "attr": "敏捷",
  "desc14": "你尝试躲起避过敌人，躲过守卫，偷偷溜走，无声息地绕到某人背后时，进行一次敏捷（隐匿）检定。",
  "desc24": "通过悄悄地移动和藏在事物后面来躲避别人的注意。"
 },
 "arcana": {
  "name": "奥秘",
  "nameEn": "Arcana",
  "attr": "智力",
  "desc14": "智力（奥秘）检定量化你忆起关于法术、魔法物品、奥秘符文、魔法学派、位面、位面住民等相关知识的能力。",
  "desc24": "回忆有关于法术、魔法物品和存在位面的知识。"
 },
 "history": {
  "name": "历史",
  "nameEn": "History",
  "attr": "智力",
  "desc14": "你的智力（历史）检定量化你忆起关于历史事件、传奇人物、古王国、昔日纠纷、近代战争、失落文明等相关知识的能力。",
  "desc24": "回忆有关历史事件、人民、国家和文化传统的知识。"
 },
 "investigation": {
  "name": "调查",
  "nameEn": "Investigation",
  "attr": "智力",
  "desc14": "当你到处嗅探线索并以此进行推理时，进行一次智力（调查）检定。你可能要推断隐藏物件的位置，或从伤口的外观判断它由什么武器造成，又或者找出一条隧道的结构性弱点。在一堆古书卷中寻找一段隐藏的知识也可能需要进行一次智力（调查）检定。",
  "desc24": "在书本中寻辨晦涩难懂的信息或推断某些事物是如何运作的。"
 },
 "nature": {
  "name": "自然",
  "nameEn": "Nature",
  "attr": "智力",
  "desc14": "你的智力（自然）检定量化你忆起关于地势、动植物、气候、自然周期相关知识的能力。",
  "desc24": "回忆有关地形、植物、动物和天气的知识。"
 },
 "religion": {
  "name": "宗教",
  "nameEn": "Religion",
  "attr": "智力",
  "desc14": "你的智力（宗教）检定量化你回忆神、仪式和祷告、宗教阶级、圣徽、秘密组织风俗等知识的能力。",
  "desc24": "回忆有关神的传说、宗教仪式的学问以及圣徽的知识。"
 },
 "animal": {
  "name": "驯兽",
  "nameEn": "Animal Handling",
  "attr": "感知",
  "desc14": "当不确定你是否能驯服一只牲畜，安抚坐骑使其免受惊吓，或者推断出动物的意向时，进行一次感知（驯兽）检定。骑乘时，如果你尝试作出一些危险动作，也会需要进行一次感知（驯兽）检定去控制你的坐骑。",
  "desc24": "让动物平静下来、训练它们，又或者让它们做某种特定的事。"
 },
 "insight": {
  "name": "洞悉",
  "nameEn": "Insight",
  "attr": "感知",
  "desc14": "感知（洞悉）检定决定你是否能辨别另一人的真实意图，例如辨别谎言或预测其下一步行动。你需要理解对方的肢体语言、言谈举止、态度转变等，再察觉其中的含义。",
  "desc24": "辨别某人的情绪或意图。"
 },
 "medicine": {
  "name": "医药",
  "nameEn": "Medicine",
  "attr": "感知",
  "desc14": "感知（医药）检定让你可以尝试稳定濒死战友的伤势或者诊断病症。",
  "desc24": "诊断某种疾病或是确定近期死亡的死者的死因。"
 },
 "perception": {
  "name": "察觉",
  "nameEn": "Perception",
  "attr": "感知",
  "desc14": "使用感知（察觉）检定让你可以看到，听到或以其他方式察觉到某些东西的存在。它代表你对周围环境的警觉性，以及你感官的敏锐度。例如，偷听门后的对话，或者在窗外窃听，又或者听到在林中静静移动的生物。你也可以尝试看清被遮蔽或容易看走眼的东西，如在前方埋伏的兽人，躲在暗巷的痞子，或是从密门的门缝间漏出的烛光。",
  "desc24": "结合各种感官，注意一些容易忽略的细节。"
 },
 "survival": {
  "name": "生存",
  "nameEn": "Survival",
  "attr": "感知",
  "desc14": "当你需要追踪，狩猎，引导队伍穿过冰原，辨认附近枭熊踪迹，预测天气，回避流沙或其他自然危害物时，DM可能会要求你进行一次感知（求生）检定。",
  "desc24": "跟踪追查、寻找食物、寻觅踪迹或是避免遭遇自然灾害。"
 },
 "deception": {
  "name": "欺瞒",
  "nameEn": "Deception",
  "attr": "魅力",
  "desc14": "魅力（欺瞒）检定决定你能否可信地以言语或动作隐暪真相。由模棱两可地误导人到弥天大谎都包括在内。常见情况包括暪过守卫、骗过商人、从赌局赚钱、以易容暪天过海、安抚他人的怀疑、带着扑克脸撒大谎等。",
  "desc24": "撒一个让人信服的谎话或者做出让人深信不疑的伪装。"
 },
 "intimidation": {
  "name": "威吓",
  "nameEn": "Intimidation",
  "attr": "魅力",
  "desc14": "当你尝试用威胁、敌对行为、暴力等使他人改变心意时，进行一次魅力（威吓）检定。例子包括迫供、吓退痞子、用破瓶的利口“说服”高官三思等。",
  "desc24": "恫吓他人或胁迫某人去做你想要他做的事。"
 },
 "performance": {
  "name": "表演",
  "nameEn": "Performance",
  "attr": "魅力",
  "desc14": "你的魅力（表演）检定决定你能多好地用音乐，舞蹈，扮演，卖艺，说书，或其他方式娱乐观众。",
  "desc24": "演戏、讲述故事、演奏乐曲或翩翩起舞。"
 },
 "persuasion": {
  "name": "游说",
  "nameEn": "Persuasion",
  "attr": "魅力",
  "desc14": "当你尝试圆滑、优雅、善意地游说某人或某些人时，DM可能会要求你进行一次魅力（游说）检定。通常你会用游说去表示信任，促进友谊，诚恳地请求，或展示恰当的礼仪。例子包括说服官务大臣让你跟国王会面，商谈多族间的和平契约，或激励一帮村民。",
  "desc24": "真诚且优雅地在某件事上说服他人。"
 }
}

var SUBCLASS_SKILLS = {
 "2014": [
  {
   "className": "吟游诗人",
   "subclass": "逸闻学院",
   "count": 3,
   "pool": null,
   "note": "第3级选择逸闻学院时，你获得三个自选技能的熟练项"
  },
  {
   "className": "牧师",
   "subclass": "知识领域",
   "count": 2,
   "pool": [
    "arcana",
    "history",
    "nature",
    "religion"
   ],
   "note": "第1级起，从奥秘、历史、自然、宗教中选择两项加入熟练项"
  },
  {
   "className": "牧师",
   "subclass": "自然领域",
   "count": 1,
   "pool": [
    "animal",
    "nature",
    "survival"
   ],
   "note": "第1级起，获得驯兽、自然、生存之一的熟练项"
  }
 ],
 "2024": [
  {
   "className": "吟游诗人",
   "subclass": "逸闻学院",
   "count": 3,
   "pool": null,
   "note": "第3级选择逸闻学院时，获得三项自选技能的熟练"
  },
  {
   "className": "战士",
   "subclass": "战斗大师",
   "count": 1,
   "pool": [
    "acrobatics",
    "animal",
    "athletics",
    "history",
    "insight",
    "intimidation",
    "perception",
    "survival"
   ],
   "note": "第3级起，选择一项战士 1 级可用的技能并获得其熟练"
  },
  {
   "className": "游侠",
   "subclass": "妖精漫游者",
   "count": 1,
   "pool": [
    "deception",
    "performance",
    "persuasion"
   ],
   "note": "第3级起，获得欺瞒、表演、游说之一的熟练"
  }
 ]
}

var CLASS_BONUS_SKILLS = {
 "2014": [],
 "2024": [
  {
   "className": "野蛮人",
   "level": 3,
   "feature": "原初学识",
   "count": 1,
   "pool": [
    "animal",
    "athletics",
    "intimidation",
    "nature",
    "perception",
    "survival"
   ],
   "note": "第3级起，除 1 级所选外，可从野蛮人技能列表中额外获得一项熟练"
  }
 ]
}

var CLASS_POOLS = {
 "2014": {
  "野蛮人": {
   "any": false,
   "pool": [
    "animal",
    "athletics",
    "intimidation",
    "nature",
    "perception",
    "survival"
   ]
  },
  "吟游诗人": {
   "any": true,
   "pool": [
    "acrobatics",
    "animal",
    "arcana",
    "athletics",
    "deception",
    "history",
    "insight",
    "intimidation",
    "investigation",
    "medicine",
    "nature",
    "perception",
    "performance",
    "persuasion",
    "religion",
    "sleight",
    "stealth",
    "survival"
   ]
  },
  "牧师": {
   "any": false,
   "pool": [
    "history",
    "insight",
    "medicine",
    "persuasion",
    "religion"
   ]
  },
  "德鲁伊": {
   "any": false,
   "pool": [
    "arcana",
    "animal",
    "insight",
    "medicine",
    "nature",
    "perception",
    "religion",
    "survival"
   ]
  },
  "战士": {
   "any": false,
   "pool": [
    "acrobatics",
    "animal",
    "athletics",
    "history",
    "insight",
    "intimidation",
    "perception",
    "survival"
   ]
  },
  "武僧": {
   "any": false,
   "pool": [
    "acrobatics",
    "athletics",
    "history",
    "insight",
    "religion",
    "stealth"
   ]
  },
  "圣武士": {
   "any": false,
   "pool": [
    "athletics",
    "insight",
    "intimidation",
    "medicine",
    "persuasion",
    "religion"
   ]
  },
  "游侠": {
   "any": false,
   "pool": [
    "animal",
    "athletics",
    "insight",
    "investigation",
    "nature",
    "perception",
    "stealth",
    "survival"
   ]
  },
  "游荡者": {
   "any": false,
   "pool": [
    "acrobatics",
    "athletics",
    "deception",
    "insight",
    "intimidation",
    "investigation",
    "perception",
    "performance",
    "persuasion",
    "sleight",
    "stealth"
   ]
  },
  "术士": {
   "any": false,
   "pool": [
    "arcana",
    "deception",
    "insight",
    "intimidation",
    "persuasion",
    "religion"
   ]
  },
  "魔契师（邪术师）": {
   "any": false,
   "pool": [
    "arcana",
    "deception",
    "intimidation",
    "investigation",
    "history",
    "nature",
    "religion"
   ]
  },
  "法师": {
   "any": false,
   "pool": [
    "arcana",
    "history",
    "insight",
    "investigation",
    "medicine",
    "religion"
   ]
  }
 },
 "2024": {
  "吟游诗人": {
   "any": true,
   "pool": [
    "acrobatics",
    "animal",
    "arcana",
    "athletics",
    "deception",
    "history",
    "insight",
    "intimidation",
    "investigation",
    "medicine",
    "nature",
    "perception",
    "performance",
    "persuasion",
    "religion",
    "sleight",
    "stealth",
    "survival"
   ]
  },
  "圣武士": {
   "any": false,
   "pool": [
    "athletics",
    "insight",
    "intimidation",
    "medicine",
    "persuasion",
    "religion"
   ]
  },
  "德鲁伊": {
   "any": false,
   "pool": [
    "arcana",
    "animal",
    "insight",
    "medicine",
    "nature",
    "perception",
    "religion",
    "survival"
   ]
  },
  "战士": {
   "any": false,
   "pool": [
    "acrobatics",
    "animal",
    "athletics",
    "history",
    "insight",
    "intimidation",
    "persuasion",
    "perception",
    "survival"
   ]
  },
  "术士": {
   "any": false,
   "pool": [
    "arcana",
    "deception",
    "insight",
    "intimidation",
    "persuasion",
    "religion"
   ]
  },
  "武僧": {
   "any": false,
   "pool": [
    "acrobatics",
    "athletics",
    "history",
    "insight",
    "religion",
    "stealth"
   ]
  },
  "法师": {
   "any": false,
   "pool": [
    "arcana",
    "history",
    "insight",
    "investigation",
    "medicine",
    "nature",
    "religion"
   ]
  },
  "游侠": {
   "any": false,
   "pool": [
    "animal",
    "athletics",
    "insight",
    "investigation",
    "nature",
    "perception",
    "stealth",
    "survival"
   ]
  },
  "游荡者": {
   "any": false,
   "pool": [
    "acrobatics",
    "athletics",
    "deception",
    "insight",
    "intimidation",
    "investigation",
    "perception",
    "persuasion",
    "sleight",
    "stealth"
   ]
  },
  "牧师": {
   "any": false,
   "pool": [
    "history",
    "insight",
    "medicine",
    "persuasion",
    "religion"
   ]
  },
  "野蛮人": {
   "any": false,
   "pool": [
    "animal",
    "athletics",
    "intimidation",
    "nature",
    "perception",
    "survival"
   ]
  },
  "魔契师": {
   "any": false,
   "pool": [
    "arcana",
    "deception",
    "history",
    "intimidation",
    "investigation",
    "nature",
    "religion"
   ]
  }
 }
}

/** 全部技能 key 顺序（与 skillFeatData.skills 一致） */
var SKILL_ORDER = ["acrobatics", "animal", "arcana", "athletics", "deception", "history", "insight", "intimidation", "investigation", "medicine", "nature", "perception", "performance", "persuasion", "religion", "sleight", "stealth", "survival"]

function descOf(key, edition) {
  var d = SKILL_DESC[key]
  if (!d) return ''
  return edition === '2024' ? (d.desc24 || d.desc14 || '') : (d.desc14 || d.desc24 || '')
}

/** 某版本下某职业的本职技能可选池；无配置则 null（调用方回落到 skillFeatData） */
function classPool(edition, className) {
  var map = CLASS_POOLS[edition === '2024' ? '2024' : '2014'] || {}
  var g = map[className] || map[className === '魔契师' ? '魔契师（邪术师）' : className] ||
    map[className === '魔契师（邪术师）' ? '魔契师' : className]
  return g ? g.pool.slice() : null
}

/** 某版本下某子职授予的技能名额；无则 null */
function subclassGrant(edition, subclassName) {
  var list = SUBCLASS_SKILLS[edition === '2024' ? '2024' : '2014'] || []
  return list.filter(function (x) { return x.subclass === subclassName })[0] || null
}

/** 某版本下某职业在指定等级拥有的特性技能名额 */
function classBonusGrant(edition, className, level) {
  var list = CLASS_BONUS_SKILLS[edition === '2024' ? '2024' : '2014'] || []
  return list.filter(function (x) { return x.className === className && (Number(level) || 1) >= x.level })[0] || null
}

module.exports = {
  SKILL_DESC: SKILL_DESC,
  SUBCLASS_SKILLS: SUBCLASS_SKILLS,
  CLASS_BONUS_SKILLS: CLASS_BONUS_SKILLS,
  CLASS_POOLS: CLASS_POOLS,
  classPool: classPool,
  SKILL_ORDER: SKILL_ORDER,
  descOf: descOf,
  subclassGrant: subclassGrant,
  classBonusGrant: classBonusGrant
}
