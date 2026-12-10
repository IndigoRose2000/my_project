// 技能专长参考数据：由 reference_data/技能专长.xlsx 归纳生成
// 专长按版本拆分：feats2014（PHB 2014，42 条）与 feats2024（PHB 2024，起源 10 + 通用 43 + 传奇恩惠 12）
// 只读静态数据，随小程序打包，不依赖网络。

module.exports = {
  "dataVersion": "2026-12-10",
  "source": "reference_data/技能专长.xlsx",
  "skills": [
    {
      "key": "acrobatics",
      "name": "特技",
      "nameEn": "Acrobatics",
      "attr": "敏捷"
    },
    {
      "key": "animal",
      "name": "驯兽",
      "nameEn": "Animal Handling",
      "attr": "感知"
    },
    {
      "key": "arcana",
      "name": "奥秘",
      "nameEn": "Arcana",
      "attr": "智力"
    },
    {
      "key": "athletics",
      "name": "运动",
      "nameEn": "Athletics",
      "attr": "力量"
    },
    {
      "key": "deception",
      "name": "欺瞒",
      "nameEn": "Deception",
      "attr": "魅力"
    },
    {
      "key": "history",
      "name": "历史",
      "nameEn": "History",
      "attr": "智力"
    },
    {
      "key": "insight",
      "name": "洞悉",
      "nameEn": "Insight",
      "attr": "感知"
    },
    {
      "key": "intimidation",
      "name": "威吓",
      "nameEn": "Intimidation",
      "attr": "魅力"
    },
    {
      "key": "investigation",
      "name": "调查",
      "nameEn": "Investigation",
      "attr": "智力"
    },
    {
      "key": "medicine",
      "name": "医药",
      "nameEn": "Medicine",
      "attr": "感知"
    },
    {
      "key": "nature",
      "name": "自然",
      "nameEn": "Nature",
      "attr": "智力"
    },
    {
      "key": "perception",
      "name": "察觉",
      "nameEn": "Perception",
      "attr": "感知"
    },
    {
      "key": "performance",
      "name": "表演",
      "nameEn": "Performance",
      "attr": "魅力"
    },
    {
      "key": "persuasion",
      "name": "游说",
      "nameEn": "Persuasion",
      "attr": "魅力"
    },
    {
      "key": "religion",
      "name": "宗教",
      "nameEn": "Religion",
      "attr": "智力"
    },
    {
      "key": "sleight",
      "name": "巧手",
      "nameEn": "Sleight of Hand",
      "attr": "敏捷"
    },
    {
      "key": "stealth",
      "name": "隐匿",
      "nameEn": "Stealth",
      "attr": "敏捷"
    },
    {
      "key": "survival",
      "name": "生存",
      "nameEn": "Survival",
      "attr": "感知"
    }
  ],
  "classSkills": {
    "野蛮人": [
      "athletics",
      "animal",
      "intimidation",
      "nature",
      "perception",
      "survival"
    ],
    "吟游诗人": [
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
    ],
    "牧师": [
      "history",
      "insight",
      "medicine",
      "persuasion",
      "religion"
    ],
    "德鲁伊": [
      "arcana",
      "animal",
      "insight",
      "medicine",
      "nature",
      "perception",
      "religion",
      "survival"
    ],
    "战士": [
      "acrobatics",
      "animal",
      "athletics",
      "history",
      "insight",
      "intimidation",
      "perception",
      "survival"
    ],
    "武僧": [
      "acrobatics",
      "athletics",
      "history",
      "insight",
      "religion",
      "stealth"
    ],
    "圣武士": [
      "athletics",
      "insight",
      "intimidation",
      "medicine",
      "persuasion",
      "religion"
    ],
    "游侠": [
      "animal",
      "athletics",
      "insight",
      "investigation",
      "nature",
      "perception",
      "stealth",
      "survival"
    ],
    "游荡者": [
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
    ],
    "术士": [
      "arcana",
      "deception",
      "insight",
      "intimidation",
      "persuasion",
      "religion"
    ],
    "魔契师（邪术师）": [
      "arcana",
      "deception",
      "history",
      "intimidation",
      "investigation",
      "nature",
      "religion"
    ],
    "法师": [
      "arcana",
      "history",
      "insight",
      "investigation",
      "medicine",
      "religion"
    ]
  },
  "backgrounds": [
    {
      "name": "侍僧",
      "nameEn": "Acolyte",
      "skills": [
        "insight",
        "religion"
      ],
      "feat": "",
      "desc": "在神庙中侍奉神祇，懂得仪式与教义"
    },
    {
      "name": "江湖骗子",
      "nameEn": "Charlatan",
      "skills": [
        "deception",
        "sleight"
      ],
      "feat": "",
      "desc": "擅长伪造身份与哄骗他人"
    },
    {
      "name": "罪犯",
      "nameEn": "Criminal",
      "skills": [
        "deception",
        "stealth"
      ],
      "feat": "",
      "desc": "在阴影中求生的不法之徒"
    },
    {
      "name": "艺人",
      "nameEn": "Entertainer",
      "skills": [
        "acrobatics",
        "performance"
      ],
      "feat": "",
      "desc": "以表演取悦观众的艺人"
    },
    {
      "name": "平民英雄",
      "nameEn": "Folk Hero",
      "skills": [
        "animal",
        "survival"
      ],
      "feat": "",
      "desc": "身处平凡却做出不凡之举"
    },
    {
      "name": "行会工匠",
      "nameEn": "Guild Artisan",
      "skills": [
        "insight",
        "persuasion"
      ],
      "feat": "",
      "desc": "某行会的成员，精通一门手艺"
    },
    {
      "name": "隐士",
      "nameEn": "Hermit",
      "skills": [
        "medicine",
        "religion"
      ],
      "feat": "",
      "desc": "远离尘世的沉思者"
    },
    {
      "name": "贵族",
      "nameEn": "Noble",
      "skills": [
        "history",
        "persuasion"
      ],
      "feat": "",
      "desc": "生于权势与礼仪之家"
    },
    {
      "name": "化外之民",
      "nameEn": "Outlander",
      "skills": [
        "athletics",
        "survival"
      ],
      "feat": "",
      "desc": "在荒野中长大的旅人"
    },
    {
      "name": "智者",
      "nameEn": "Sage",
      "skills": [
        "arcana",
        "history"
      ],
      "feat": "",
      "desc": "埋首书卷的知识追寻者"
    },
    {
      "name": "水手",
      "nameEn": "Sailor",
      "skills": [
        "athletics",
        "perception"
      ],
      "feat": "",
      "desc": "在风浪中讨生活的航海者"
    },
    {
      "name": "士兵",
      "nameEn": "Soldier",
      "skills": [
        "athletics",
        "intimidation"
      ],
      "feat": "",
      "desc": "经历过战火的职业军人"
    },
    {
      "name": "街头顽童",
      "nameEn": "Urchin",
      "skills": [
        "sleight",
        "stealth"
      ],
      "feat": "",
      "desc": "在街头独自求生的孤儿"
    }
  ],
  "feats2014": [
    {
      "name": "警觉",
      "nameEn": "Alert",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "先攻获得 +5 加值；你无法被突袭；隐藏的敌人不会因未被你看见而在攻击你时获得优势。"
    },
    {
      "name": "健壮",
      "nameEn": "Athlete",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "力量或敏捷 +1",
      "desc": "匍匐起身仅需 5 尺移动力；助跑跳远只需 5 尺助跑；攀爬不再消耗额外移动力。"
    },
    {
      "name": "战斗法师",
      "nameEn": "War Caster",
      "cat": "通用",
      "prereq": "能施展至少一个法术",
      "level": 0,
      "attrBonus": "",
      "desc": "施法专注时进行体质豁免具有优势；持武器或盾牌时也能完成法术姿势成分；借机攻击可改用戏法。"
    },
    {
      "name": "元素导师",
      "nameEn": "Elemental Adept",
      "cat": "通用",
      "prereq": "能施展至少一个法术",
      "level": 0,
      "attrBonus": "",
      "desc": "选择一个伤害类型，你的该类型法术无视目标对该伤害的抗性，且伤害骰中的 1 视为 2。"
    },
    {
      "name": "神射手",
      "nameEn": "Sharpshooter",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "远程攻击无视半掩蔽与四分之三掩蔽；可 -5 攻击换取 +10 伤害。"
    },
    {
      "name": "双手武器大师",
      "nameEn": "Great Weapon Master",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "重击或击倒敌人后可再攻击；可 -5 攻击换取 +10 伤害。"
    },
    {
      "name": "幸运",
      "nameEn": "Lucky",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "每天可重掷 3 次不满意的攻击、属性检定或豁免掷骰。"
    },
    {
      "name": "洞察",
      "nameEn": "Observant",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "智力或感知 +1",
      "desc": "唇语解读；被动感知与被动调查 +5。"
    },
    {
      "name": "魔法学徒",
      "nameEn": "Magic Initiate",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "习得两个戏法与一个 1 环法术（每日一次）。"
    },
    {
      "name": "坚韧",
      "nameEn": "Tough",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "生命值上限 +2 每等级。"
    },
    {
      "name": "仪式施法者",
      "nameEn": "Ritual Caster",
      "cat": "通用",
      "prereq": "智力或感知 13",
      "level": 0,
      "attrBonus": "",
      "desc": "习得两个仪式法术并拥有仪式书。"
    },
    {
      "name": "强弩专家",
      "nameEn": "Crossbow Expert",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "近战范围内远程攻击不具劣势；可附赠动作用手弩攻击。"
    },
    {
      "name": "盾牌大师",
      "nameEn": "Shield Master",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "攻击后可用附赠动作推撞；敏捷豁免失败可用反应盾牌挡伤。"
    },
    {
      "name": "双武器战斗",
      "nameEn": "Dual Wielder",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "双持非轻型武器；AC +1。"
    },
    {
      "name": "哨兵",
      "nameEn": "Sentinel",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "借机攻击命中使目标速度归零；可拦截攻击队友的敌人。"
    },
    {
      "name": "精通武器",
      "nameEn": "Polearm Master",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "长柄武器可附赠动作攻击；敌人进入触及范围时触发借机。"
    },
    {
      "name": "蓄势待发",
      "nameEn": "Skilled",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "获得三项自选技能或工具熟练。"
    },
    {
      "name": "语言通晓",
      "nameEn": "Linguist",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "智力 +1",
      "desc": "习得三种语言，并可制作密文。"
    },
    {
      "name": "演员",
      "nameEn": "Actor",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "魅力 +1",
      "desc": "伪装成他人时魅力（欺瞒、表演）检定具有优势；可模仿他人声音，听者需通过感知（洞悉）检定识破。"
    },
    {
      "name": "冲锋者",
      "nameEn": "Charger",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "疾走后可用附赠动作发动一次近战攻击或推撞；若此前直线移动 10 尺，伤害 +5 或额外推开 10 尺。"
    },
    {
      "name": "防御式决斗者",
      "nameEn": "Defensive Duelist",
      "cat": "通用",
      "prereq": "敏捷 13",
      "level": 0,
      "attrBonus": "",
      "desc": "持精细武器时可用反应使 AC 获得等于熟练加值的加值，对抗一次近战攻击。"
    },
    {
      "name": "地城探索者",
      "nameEn": "Dungeon Delver",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "察觉隐藏门与搜索陷阱具有优势；躲避或抵抗陷阱的豁免具有优势并减免陷阱伤害；边移动边搜索不减速。"
    },
    {
      "name": "耐久",
      "nameEn": "Durable",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "体质 +1",
      "desc": "消耗生命骰恢复生命值时，至少恢复两倍体质调整值（最少 2 点）。"
    },
    {
      "name": "擒抱者",
      "nameEn": "Grappler",
      "cat": "通用",
      "prereq": "力量 13",
      "level": 0,
      "attrBonus": "",
      "desc": "对被你擒抱的生物攻击具有优势；可用一个动作再作擒抱检定以压制目标。"
    },
    {
      "name": "治疗师",
      "nameEn": "Healer",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "用医疗包稳定濒死生物时其恢复 1 点生命；可用一个动作治疗 1d6+4+目标生命骰数点生命（每人每短休一次）。"
    },
    {
      "name": "重甲精通",
      "nameEn": "Heavily Armored",
      "cat": "通用",
      "prereq": "中甲熟练",
      "level": 0,
      "attrBonus": "力量 +1",
      "desc": "获得重甲熟练。"
    },
    {
      "name": "重甲大师",
      "nameEn": "Heavy Armor Master",
      "cat": "通用",
      "prereq": "重甲熟练",
      "level": 0,
      "attrBonus": "力量 +1",
      "desc": "穿着重甲时，非魔法攻击造成的钝击、穿刺、挥砍伤害减少 3 点。"
    },
    {
      "name": "激励领袖",
      "nameEn": "Inspiring Leader",
      "cat": "通用",
      "prereq": "魅力 13",
      "level": 0,
      "attrBonus": "",
      "desc": "每次短休或长休后演讲 10 分钟，至多六名同伴获得等于你等级 + 魅力调整值的临时生命值。"
    },
    {
      "name": "敏锐心智",
      "nameEn": "Keen Mind",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "智力 +1",
      "desc": "总能准确判断时间与方向；可清楚回忆过去一个月内所见所闻。"
    },
    {
      "name": "轻甲精通",
      "nameEn": "Lightly Armored",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "力量或敏捷 +1",
      "desc": "获得轻甲熟练。"
    },
    {
      "name": "法师杀手",
      "nameEn": "Mage Slayer",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "近战命中专注中的生物时其专注检定具有劣势；5 尺内生物施法时可用反应攻击它；对 5 尺内生物施放的法术豁免具有优势。"
    },
    {
      "name": "战斗专家",
      "nameEn": "Martial Adept",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "习得两项战技，并获得一枚 d6 优势骰（短休或长休后恢复）。"
    },
    {
      "name": "中甲大师",
      "nameEn": "Medium Armor Master",
      "cat": "通用",
      "prereq": "中甲熟练",
      "level": 0,
      "attrBonus": "",
      "desc": "穿着中甲时潜行不具劣势，且敏捷调整值对 AC 的上限提高到 +3。"
    },
    {
      "name": "灵巧移动",
      "nameEn": "Mobile",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "速度 +10 尺；疾走时困难地形不额外消耗移动力；近战攻击后移动不引发该目标的借机攻击。"
    },
    {
      "name": "中甲精通",
      "nameEn": "Moderately Armored",
      "cat": "通用",
      "prereq": "轻甲熟练",
      "level": 0,
      "attrBonus": "力量或敏捷 +1",
      "desc": "获得中甲与盾牌熟练。"
    },
    {
      "name": "骑乘战斗者",
      "nameEn": "Mounted Combatant",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "攻击体型小于坐骑的生物具有优势；可代替坐骑承受攻击；坐骑敏捷豁免成功则不受伤害。"
    },
    {
      "name": "坚毅",
      "nameEn": "Resilient",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "自选一项 +1",
      "desc": "选择一项属性 +1，并获得该属性的豁免熟练。"
    },
    {
      "name": "凶蛮攻击者",
      "nameEn": "Savage Attacker",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "每回合一次，近战武器伤害掷骰可重掷并取较高结果。"
    },
    {
      "name": "潜行者",
      "nameEn": "Skulker",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "可在仅半遮蔽时尝试躲藏；躲藏时远程攻击未命中不会暴露位置；微光下察觉不具劣势。"
    },
    {
      "name": "法术狙击手",
      "nameEn": "Spell Sniper",
      "cat": "通用",
      "prereq": "能施展至少一个法术",
      "level": 0,
      "attrBonus": "",
      "desc": "攻击型法术射程加倍；法术攻击无视半掩蔽与四分之三掩蔽；习得一个需攻击掷骰的戏法。"
    },
    {
      "name": "酒馆斗殴者",
      "nameEn": "Tavern Brawler",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "力量或体质 +1",
      "desc": "徒手打击与非熟练武器伤害为 1d4；命中后可用附赠动作擒抱；熟练于临时武器。"
    },
    {
      "name": "武器大师",
      "nameEn": "Weapon Master",
      "cat": "通用",
      "prereq": "",
      "level": 0,
      "attrBonus": "力量或敏捷 +1",
      "desc": "获得四项自选的简易或军用武器熟练。"
    },
    {
      "name": "属性提升",
      "nameEn": "Ability Score Improvement",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "一项 +2 或两项各 +1",
      "desc": "将一项属性 +2，或两项属性各 +1，上限 20。可重复选择。"
    }
  ],
  "feats2024": [
    {
      "name": "警觉",
      "nameEn": "Alert",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "先攻掷骰加入熟练加值；掷完先攻后可与此战斗中一名自愿盟友交换先攻。"
    },
    {
      "name": "工匠",
      "nameEn": "Crafter",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "获得三种工匠工具熟练；购买非魔法物品享 20% 折扣；每次长休后可免费制作一件对应的简易装备。"
    },
    {
      "name": "治疗师",
      "nameEn": "Healer",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "持有医疗包时，可用利用动作消耗一次使用次数，让 5 尺内生物消耗并投掷一枚生命骰，恢复该点数加你的熟练加值；你为恢复生命值掷骰时，掷出 1 可重掷。"
    },
    {
      "name": "幸运",
      "nameEn": "Lucky",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "拥有等于熟练加值的幸运点（长休恢复）；可花费 1 点使自己的 d20 检定具有优势，或使攻击你的敌人具有劣势。"
    },
    {
      "name": "魔法学徒",
      "nameEn": "Magic Initiate",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "从牧师、德鲁伊、法师中选一，习得两个戏法与一个 1 环法术；该法术可每长休免费施放一次，也可用法术位施放。可重复选择。"
    },
    {
      "name": "音乐家",
      "nameEn": "Musician",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "获得三种乐器熟练；短休或长休后演奏，使至多等于熟练加值的盟友获得英雄激励。"
    },
    {
      "name": "凶蛮攻击者",
      "nameEn": "Savage Attacker",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "每回合一次，武器伤害掷骰可重掷，并使用较高结果。"
    },
    {
      "name": "蓄势待发",
      "nameEn": "Skilled",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "获得三项自选的技能或工具熟练。可重复选择。"
    },
    {
      "name": "酒馆斗殴者",
      "nameEn": "Tavern Brawler",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "徒手打击可造成 1d4 + 力量调整值的钝击伤害；徒手打击的伤害骰掷出 1 可重掷；每回合一次，用攻击动作徒手命中后可将目标推开 5 尺。"
    },
    {
      "name": "坚韧",
      "nameEn": "Tough",
      "cat": "起源",
      "prereq": "",
      "level": 1,
      "attrBonus": "",
      "desc": "生命值上限 +2 每等级。"
    },
    {
      "name": "属性提升",
      "nameEn": "Ability Score Improvement",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "一项 +2 或两项各 +1",
      "desc": "将一项属性 +2，或两项属性各 +1，上限 20。可重复选择。"
    },
    {
      "name": "演员",
      "nameEn": "Actor",
      "cat": "通用",
      "prereq": "魅力 13",
      "level": 4,
      "attrBonus": "魅力 +1",
      "desc": "伪装成他人时魅力（欺瞒、表演）检定具有优势；可模仿他人声音，听者需通过感知（洞悉）检定识破。"
    },
    {
      "name": "健壮",
      "nameEn": "Athlete",
      "cat": "通用",
      "prereq": "力量或敏捷 13",
      "level": 4,
      "attrBonus": "力量、敏捷或体质 +1",
      "desc": "获得等于速度的攀爬速度；倒地起身仅需 5 尺移动力；助跑跳远或跳高只需 5 尺助跑。"
    },
    {
      "name": "冲锋者",
      "nameEn": "Charger",
      "cat": "通用",
      "prereq": "力量或敏捷 13",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "疾走时速度额外 +10 尺；若直线移动 10 尺后近战命中，可额外造成 1d8 伤害或将目标推开 10 尺。"
    },
    {
      "name": "厨师",
      "nameEn": "Chef",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "体质或感知 +1",
      "desc": "获得厨师工具熟练；短休时可烹饪，为食用者额外恢复生命值并给予临时生命值。"
    },
    {
      "name": "强弩专家",
      "nameEn": "Crossbow Expert",
      "cat": "通用",
      "prereq": "敏捷 13",
      "level": 4,
      "attrBonus": "敏捷 +1",
      "desc": "无视手弩的装填特性；10 尺内远程攻击不具劣势；可用附赠动作以手弩再攻击一次。"
    },
    {
      "name": "粉碎者",
      "nameEn": "Crusher",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "力量或体质 +1",
      "desc": "造成钝击伤害时可将目标推开 5 尺（每回合一次）；重击时对目标的攻击具有优势直到你的下回合开始。"
    },
    {
      "name": "防御式决斗者",
      "nameEn": "Defensive Duelist",
      "cat": "通用",
      "prereq": "敏捷 13",
      "level": 4,
      "attrBonus": "敏捷 +1",
      "desc": "持精细武器时可用反应使 AC 获得等于熟练加值的加值，对抗一次近战攻击。"
    },
    {
      "name": "双武器战斗",
      "nameEn": "Dual Wielder",
      "cat": "通用",
      "prereq": "力量或敏捷 13",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "双持攻击不再要求武器为轻型，可用附赠动作攻击；攻击后可同时拔出或收起两把武器。"
    },
    {
      "name": "耐久",
      "nameEn": "Durable",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "体质 +1",
      "desc": "死亡豁免具有优势；可用附赠动作消耗一枚生命骰并投掷，恢复该点数的生命值。"
    },
    {
      "name": "元素导师",
      "nameEn": "Elemental Adept",
      "cat": "通用",
      "prereq": "施法或契约魔法特性",
      "level": 4,
      "attrBonus": "智力、感知或魅力 +1",
      "desc": "选择一种伤害类型：你的法术无视该类型抗性，伤害骰中的 1 视为 2。可重复选择不同伤害类型。"
    },
    {
      "name": "妖精触碰",
      "nameEn": "Fey-Touched",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "智力、感知或魅力 +1",
      "desc": "习得迷踪步与一个 1 环预言或附魔法术，两者各可免费施放一次（长休恢复）。"
    },
    {
      "name": "擒抱者",
      "nameEn": "Grappler",
      "cat": "通用",
      "prereq": "力量或敏捷 13",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "可用一次攻击同时造成伤害并擒抱目标；你擒抱或拖行生物时速度不会降低。"
    },
    {
      "name": "双手武器大师",
      "nameEn": "Great Weapon Master",
      "cat": "通用",
      "prereq": "力量 13",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "使用重武器命中时额外造成等于熟练加值的伤害；重击或击倒敌人后可用附赠动作再攻击一次。"
    },
    {
      "name": "重甲精通",
      "nameEn": "Heavily Armored",
      "cat": "通用",
      "prereq": "中甲训练",
      "level": 4,
      "attrBonus": "力量或体质 +1",
      "desc": "获得重甲训练。"
    },
    {
      "name": "重甲大师",
      "nameEn": "Heavy Armor Master",
      "cat": "通用",
      "prereq": "重甲训练",
      "level": 4,
      "attrBonus": "力量或体质 +1",
      "desc": "穿着重甲时，受到的钝击、穿刺、挥砍伤害减少等于熟练加值的数值。"
    },
    {
      "name": "激励领袖",
      "nameEn": "Inspiring Leader",
      "cat": "通用",
      "prereq": "感知或魅力 13",
      "level": 4,
      "attrBonus": "感知或魅力 +1",
      "desc": "每次短休或长休后演讲 10 分钟，至多六名盟友（可含自己）获得等于你等级 + 该属性调整值的临时生命值。"
    },
    {
      "name": "敏锐心智",
      "nameEn": "Keen Mind",
      "cat": "通用",
      "prereq": "智力 13",
      "level": 4,
      "attrBonus": "智力 +1",
      "desc": "可准确回忆过去一个月内所见所闻，并总能判断时间与方向；可用附赠动作进行一次智力（历史、调查、奥秘、自然或宗教）检定。"
    },
    {
      "name": "轻甲精通",
      "nameEn": "Lightly Armored",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "获得轻甲与盾牌训练。"
    },
    {
      "name": "法师杀手",
      "nameEn": "Mage Slayer",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "",
      "desc": "你造成伤害使正在专注的生物其维持专注的豁免具有劣势；若你智力、感知或魅力豁免失败，可改为成功（每次短休或长休后恢复）。"
    },
    {
      "name": "军用武器训练",
      "nameEn": "Martial Weapon Training",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "获得军用武器训练。"
    },
    {
      "name": "中甲大师",
      "nameEn": "Medium Armor Master",
      "cat": "通用",
      "prereq": "中甲训练",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "穿着中甲且敏捷不低于 16 时，敏捷调整值对 AC 的加值为 +3 而非 +2。"
    },
    {
      "name": "中甲精通",
      "nameEn": "Moderately Armored",
      "cat": "通用",
      "prereq": "轻甲训练",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "获得中甲训练。"
    },
    {
      "name": "骑乘战斗者",
      "nameEn": "Mounted Combatant",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "攻击体型小于坐骑的生物具有优势；可代替坐骑承受攻击；坐骑敏捷豁免成功则不受伤害。"
    },
    {
      "name": "洞察",
      "nameEn": "Observant",
      "cat": "通用",
      "prereq": "智力或感知 13",
      "level": 4,
      "attrBonus": "智力或感知 +1",
      "desc": "可解读唇语；被动感知与被动调查 +5；可用附赠动作执行搜索动作。"
    },
    {
      "name": "穿刺者",
      "nameEn": "Piercer",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "穿刺伤害每回合可重掷一枚伤害骰；穿刺伤害重击时额外掷一枚伤害骰。"
    },
    {
      "name": "下毒者",
      "nameEn": "Poisoner",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "敏捷或智力 +1",
      "desc": "你造成毒素伤害时无视毒素抗性；获得毒药工具熟练，可调制毒药，并用附赠动作为武器或弹药涂毒。"
    },
    {
      "name": "精通武器",
      "nameEn": "Polearm Master",
      "cat": "通用",
      "prereq": "力量或敏捷 13",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "长柄武器或长棍可用附赠动作以另一端攻击（1d4）；敌人进入你的触及范围时触发借机攻击。"
    },
    {
      "name": "坚毅",
      "nameEn": "Resilient",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "自选一项 +1",
      "desc": "选择一项属性 +1，并获得该属性的豁免熟练。"
    },
    {
      "name": "仪式施法者",
      "nameEn": "Ritual Caster",
      "cat": "通用",
      "prereq": "智力、感知或魅力 13",
      "level": 4,
      "attrBonus": "对应属性 +1",
      "desc": "获得仪式施法能力与一本仪式书，书中记载两个自选的 1 环仪式法术，之后可抄录更多。"
    },
    {
      "name": "哨兵",
      "nameEn": "Sentinel",
      "cat": "通用",
      "prereq": "力量或敏捷 13",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "借机攻击命中使目标速度归零；可拦截攻击队友的敌人；敌人撤离时仍可借机攻击。"
    },
    {
      "name": "阴影触碰",
      "nameEn": "Shadow-Touched",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "智力、感知或魅力 +1",
      "desc": "习得隐形术与一个 1 环幻术或死灵法术，两者各可免费施放一次（长休恢复）。"
    },
    {
      "name": "神射手",
      "nameEn": "Sharpshooter",
      "cat": "通用",
      "prereq": "敏捷 13",
      "level": 4,
      "attrBonus": "敏捷 +1",
      "desc": "远程攻击无视半掩蔽与四分之三掩蔽；5 尺内有敌人不具劣势；远程武器的长射程不具劣势。"
    },
    {
      "name": "盾牌大师",
      "nameEn": "Shield Master",
      "cat": "通用",
      "prereq": "盾牌训练",
      "level": 4,
      "attrBonus": "",
      "desc": "以近战武器命中 5 尺内生物后，可立即用所持盾牌猛击：目标力量豁免（DC 8 + 力量调整值 + 熟练加值），失败则被推开 5 尺或倒地（每回合一次）；敏捷豁免成功时可用反应完全免伤。"
    },
    {
      "name": "技能专家",
      "nameEn": "Skill Expert",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "自选一项 +1",
      "desc": "获得一项自选技能熟练，并使一项已熟练的技能获得专精（熟练加值翻倍）。"
    },
    {
      "name": "潜行者",
      "nameEn": "Skulker",
      "cat": "通用",
      "prereq": "敏捷 13",
      "level": 4,
      "attrBonus": "敏捷 +1",
      "desc": "可在仅半遮蔽时尝试躲藏；躲藏时远程攻击未命中不会暴露位置；微光下察觉不具劣势。"
    },
    {
      "name": "斩击者",
      "nameEn": "Slasher",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "造成挥砍伤害时可将目标速度降低 10 尺（每回合一次）；重击时目标对你的攻击具有劣势直到你的下回合。"
    },
    {
      "name": "迅捷",
      "nameEn": "Speedy",
      "cat": "通用",
      "prereq": "敏捷 13 或体质 13",
      "level": 4,
      "attrBonus": "敏捷或体质 +1",
      "desc": "速度 +10 尺；疾走时困难地形不额外消耗移动力；针对你的借机攻击具有劣势。"
    },
    {
      "name": "法术狙击手",
      "nameEn": "Spell Sniper",
      "cat": "通用",
      "prereq": "施法或契约魔法特性",
      "level": 4,
      "attrBonus": "智力、感知或魅力 +1",
      "desc": "攻击型法术射程加倍；法术攻击无视半掩蔽与四分之三掩蔽。"
    },
    {
      "name": "念力",
      "nameEn": "Telekinetic",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "智力、感知或魅力 +1",
      "desc": "习得法师之手（手不可见）；可用附赠动作以念力将 5 尺内生物推开或拉近 5 尺。"
    },
    {
      "name": "心灵感应",
      "nameEn": "Telepathic",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "智力、感知或魅力 +1",
      "desc": "可与 60 尺内可见生物心灵交流；习得侦测思想，可免费施放一次（长休恢复）。"
    },
    {
      "name": "战斗法师",
      "nameEn": "War Caster",
      "cat": "通用",
      "prereq": "施法或契约魔法特性",
      "level": 4,
      "attrBonus": "智力、感知或魅力 +1",
      "desc": "专注豁免具有优势；持武器或盾牌时也能完成法术姿势成分；借机攻击可改用需 1 动作的法术。"
    },
    {
      "name": "武器大师",
      "nameEn": "Weapon Master",
      "cat": "通用",
      "prereq": "",
      "level": 4,
      "attrBonus": "力量或敏捷 +1",
      "desc": "获得一项自选军用武器的精通词条（Mastery）与该武器熟练。"
    },
    {
      "name": "英勇战斗之恩惠",
      "nameEn": "Boon of Combat Prowess",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "每回合一次，你的攻击检定未命中时可改为命中。"
    },
    {
      "name": "次元旅行之恩惠",
      "nameEn": "Boon of Dimensional Travel",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "执行攻击动作或魔法动作后，可传送至多 30 尺至一个可见的空位。"
    },
    {
      "name": "能量抗性之恩惠",
      "nameEn": "Boon of Energy Resistance",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "选择两种伤害类型（酸、寒、火、雷、电、毒）获得抗性；受到该类型伤害时可用反应将其减半。"
    },
    {
      "name": "扭曲命运之恩惠",
      "nameEn": "Boon of Fate",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "当你或 60 尺内可见生物进行 d20 检定时，可掷 2d4 加到结果上或从中减去（短休或长休后恢复）。"
    },
    {
      "name": "超凡强韧之恩惠",
      "nameEn": "Boon of Fortitude",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "生命值上限 +40。"
    },
    {
      "name": "无敌攻势之恩惠",
      "nameEn": "Boon of Irresistible Offense",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "你造成的钝击、穿刺、挥砍伤害无视抗性；重击时额外造成等于该属性值的伤害。"
    },
    {
      "name": "强力恢复之恩惠",
      "nameEn": "Boon of Recovery",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "生命值降至 0 时可改为保留 1 点生命并获得临时生命值；可用附赠动作恢复 10d10 点生命（每长休一次）。"
    },
    {
      "name": "博学多才之恩惠",
      "nameEn": "Boon of Skill",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "获得全部技能的熟练。"
    },
    {
      "name": "神行无拘之恩惠",
      "nameEn": "Boon of Speed",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "速度 +30 尺；可用附赠动作执行疾走或撤离动作，且不受困难地形影响。"
    },
    {
      "name": "法术溯回之恩惠",
      "nameEn": "Boon of Spell Recall",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "施放 1—4 环法术时可不消耗法术位（每长休一次）。"
    },
    {
      "name": "暗夜精魂之恩惠",
      "nameEn": "Boon of the Night Spirit",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "处于微光或黑暗时可用附赠动作变为隐形；此时针对你的攻击具有劣势。"
    },
    {
      "name": "真实视觉之恩惠",
      "nameEn": "Boon of Truesight",
      "cat": "传奇恩惠",
      "prereq": "等级 19",
      "level": 19,
      "attrBonus": "一项属性 +1（上限 30）",
      "desc": "获得 60 尺真实视觉。"
    }
  ],
  "featSource": {
    "警觉": {
      "from": ["战士", "游侠", "游荡者", "武僧"]
    },
    "健壮": {
      "from": ["战士", "游侠", "武僧", "野蛮人"]
    },
    "战斗法师": {
      "from": ["牧师", "术士", "法师", "吟游诗人", "魔契师（邪术师）", "德鲁伊", "圣武士", "游侠"]
    },
    "元素导师": {
      "from": ["术士", "法师", "德鲁伊", "魔契师（邪术师）"]
    },
    "神射手": {
      "from": ["战士", "游侠", "游荡者"]
    },
    "双手武器大师": {
      "from": ["野蛮人", "战士", "圣武士"]
    },
    "幸运": {
      "from": ["*"]
    },
    "洞察": {
      "from": ["*"]
    },
    "魔法学徒": {
      "from": ["*"]
    },
    "坚韧": {
      "from": ["*"]
    },
    "仪式施法者": {
      "from": ["牧师", "德鲁伊", "法师", "吟游诗人"]
    },
    "强弩专家": {
      "from": ["战士", "游侠", "游荡者"]
    },
    "盾牌大师": {
      "from": ["战士", "圣武士", "野蛮人"]
    },
    "双武器战斗": {
      "from": ["战士", "游侠", "游荡者", "武僧"]
    },
    "哨兵": {
      "from": ["战士", "圣武士", "野蛮人"]
    },
    "精通武器": {
      "from": ["战士", "圣武士", "野蛮人", "游侠"]
    },
    "蓄势待发": {
      "from": ["*"]
    },
    "语言通晓": {
      "from": ["*"]
    },
    "演员": {
      "from": ["吟游诗人", "游荡者"]
    },
    "冲锋者": {
      "from": ["野蛮人", "战士", "圣武士"]
    },
    "防御式决斗者": {
      "from": ["游荡者", "吟游诗人", "游侠"]
    },
    "地城探索者": {
      "from": ["游荡者", "游侠"]
    },
    "耐久": {
      "from": ["野蛮人", "战士"]
    },
    "擒抱者": {
      "from": ["野蛮人", "战士", "武僧"]
    },
    "治疗师": {
      "from": ["牧师", "德鲁伊", "吟游诗人"]
    },
    "重甲精通": {
      "from": ["战士", "圣武士", "牧师"]
    },
    "重甲大师": {
      "from": ["战士", "圣武士"]
    },
    "激励领袖": {
      "from": ["吟游诗人", "圣武士", "牧师"]
    },
    "敏锐心智": {
      "from": ["法师", "牧师", "德鲁伊"]
    },
    "轻甲精通": {
      "from": ["游荡者", "吟游诗人", "魔契师（邪术师）"]
    },
    "法师杀手": {
      "from": ["游荡者", "武僧", "战士"]
    },
    "战斗专家": {
      "from": ["战士", "武僧"]
    },
    "中甲大师": {
      "from": ["游侠", "战士", "牧师"]
    },
    "灵巧移动": {
      "from": ["游荡者", "武僧", "游侠"]
    },
    "中甲精通": {
      "from": ["吟游诗人", "魔契师（邪术师）", "游荡者"]
    },
    "骑乘战斗者": {
      "from": ["圣武士", "战士", "游侠"]
    },
    "坚毅": {
      "from": ["*"]
    },
    "凶蛮攻击者": {
      "from": ["野蛮人", "战士"]
    },
    "潜行者": {
      "from": ["游荡者", "游侠"]
    },
    "法术狙击手": {
      "from": ["法师", "术士", "魔契师（邪术师）", "吟游诗人"]
    },
    "酒馆斗殴者": {
      "from": ["野蛮人", "武僧", "战士"]
    },
    "武器大师": {
      "from": ["战士", "圣武士", "游侠"]
    },
    "属性提升": {
      "from": ["*"]
    },
    "工匠": {
      "from": ["*"]
    },
    "厨师": {
      "from": ["*"]
    },
    "音乐家": {
      "from": ["吟游诗人"]
    },
    "粉碎者": {
      "from": ["野蛮人", "战士"]
    },
    "妖精触碰": {
      "from": ["*"]
    },
    "阴影触碰": {
      "from": ["*"]
    },
    "军用武器训练": {
      "from": ["战士", "圣武士", "游侠"]
    },
    "穿刺者": {
      "from": ["战士", "游侠", "游荡者"]
    },
    "下毒者": {
      "from": ["游荡者"]
    },
    "斩击者": {
      "from": ["野蛮人", "战士"]
    },
    "技能专家": {
      "from": ["*"]
    },
    "迅捷": {
      "from": ["*"]
    },
    "念力": {
      "from": ["*"]
    },
    "心灵感应": {
      "from": ["*"]
    },
    "英勇战斗之恩惠": {
      "from": ["*"]
    },
    "次元旅行之恩惠": {
      "from": ["*"]
    },
    "能量抗性之恩惠": {
      "from": ["*"]
    },
    "扭曲命运之恩惠": {
      "from": ["*"]
    },
    "超凡强韧之恩惠": {
      "from": ["*"]
    },
    "无敌攻势之恩惠": {
      "from": ["*"]
    },
    "强力恢复之恩惠": {
      "from": ["*"]
    },
    "博学多才之恩惠": {
      "from": ["*"]
    },
    "神行无拘之恩惠": {
      "from": ["*"]
    },
    "法术溯回之恩惠": {
      "from": ["*"]
    },
    "暗夜精魂之恩惠": {
      "from": ["*"]
    },
    "真实视觉之恩惠": {
      "from": ["*"]
    }
  },
  "asiLevels": {
    "2014": {
      "野蛮人": [4, 8, 12, 16, 19],
      "吟游诗人": [4, 8, 12, 16, 19],
      "牧师": [4, 8, 12, 16, 19],
      "德鲁伊": [4, 8, 12, 16, 19],
      "战士": [4, 6, 8, 12, 14, 16, 19],
      "武僧": [4, 8, 12, 16, 19],
      "圣武士": [4, 8, 12, 16, 19],
      "游侠": [4, 8, 12, 16, 19],
      "游荡者": [4, 8, 10, 12, 16, 19],
      "术士": [4, 8, 12, 16, 19],
      "魔契师（邪术师）": [4, 8, 12, 16, 19],
      "法师": [4, 8, 12, 16, 19]
    },
    "2024": {
      "野蛮人": [4, 8, 12, 16],
      "吟游诗人": [4, 8, 12, 16],
      "牧师": [4, 8, 12, 16],
      "德鲁伊": [4, 8, 12, 16],
      "战士": [4, 6, 8, 12, 14, 16],
      "武僧": [4, 8, 12, 16],
      "圣武士": [4, 8, 12, 16],
      "游侠": [4, 8, 12, 16],
      "游荡者": [4, 8, 10, 12, 16],
      "术士": [4, 8, 12, 16],
      "魔契师（邪术师）": [4, 8, 12, 16],
      "法师": [4, 8, 12, 16]
    }
  },
  "epicBoonLevel": {
    "2024": 19
  },
  "subclassLevel": {
    "2014": {
      "野蛮人": 3,
      "吟游诗人": 3,
      "牧师": 1,
      "德鲁伊": 2,
      "战士": 3,
      "武僧": 3,
      "圣武士": 3,
      "游侠": 3,
      "游荡者": 3,
      "术士": 1,
      "魔契师（邪术师）": 1,
      "法师": 2
    },
    "2024": {
      "野蛮人": 3,
      "吟游诗人": 3,
      "牧师": 3,
      "德鲁伊": 3,
      "战士": 3,
      "武僧": 3,
      "圣武士": 3,
      "游侠": 3,
      "游荡者": 3,
      "术士": 3,
      "魔契师（邪术师）": 3,
      "法师": 3
    }
  },
  "subclassCaster": {
    "奥法骑士": {
      "class": "战士",
      "spellClass": "法师",
      "ringType": "third"
    },
    "诡术师": {
      "class": "游荡者",
      "spellClass": "法师",
      "ringType": "third"
    },
    "四象宗": {
      "class": "武僧",
      "spellClass": "四象宗",
      "ringType": "monk"
    }
  }
};

/* ------------------------------------------------------------------ *
 * 专长查询（按版本区分：2014 与 2024 的专长清单、前置条件、属性提升不同）
 * ------------------------------------------------------------------ */
module.exports.featsOf = function (edition) {
  return edition === '2024' ? module.exports.feats2024 : module.exports.feats2014
}

module.exports.featOf = function (name, edition) {
  var list = module.exports.featsOf(edition)
  for (var i = 0; i < list.length; i++) {
    if (list[i].name === name) return list[i]
  }
  return null
}
