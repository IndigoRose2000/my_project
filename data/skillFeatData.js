// 技能专长参考数据：由 reference_data/技能专长.xlsx 归纳生成
// 只读静态数据，随小程序打包，不依赖网络。

module.exports = {
  "dataVersion": "2026-12-04",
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
  "feats": [
    {
      "name": "警觉",
      "nameEn": "Alert",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "先攻获得 +5 加值；你无法被突袭；隐藏的敌人不会因未被你看见而在攻击你时获得优势。"
    },
    {
      "name": "健壮",
      "nameEn": "Athlete",
      "prereq": "",
      "level": 0,
      "attrBonus": "力量或敏捷 +1",
      "desc": "匍匐起身仅需 5 尺移动力；助跑跳远只需 5 尺助跑；攀爬不再消耗额外移动力。"
    },
    {
      "name": "战斗法师",
      "nameEn": "War Caster",
      "prereq": "能施展至少一个法术",
      "level": 0,
      "attrBonus": "",
      "desc": "施法专注时进行体质豁免具有优势；持武器或盾牌时也能完成法术姿势成分；借机攻击可改用戏法。"
    },
    {
      "name": "元素导师",
      "nameEn": "Elemental Adept",
      "prereq": "能施展至少一个法术",
      "level": 0,
      "attrBonus": "",
      "desc": "选择一个伤害类型，你的该类型法术无视目标对该伤害的抗性。"
    },
    {
      "name": "神射手",
      "nameEn": "Sharpshooter",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "远程攻击无视半掩蔽与四分之三掩蔽；可 -5 攻击换取 +10 伤害。"
    },
    {
      "name": "双手武器大师",
      "nameEn": "Great Weapon Master",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "重击或击倒敌人后可再攻击；可 -5 攻击换取 +10 伤害。"
    },
    {
      "name": "幸运",
      "nameEn": "Lucky",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "每天可重掷 3 次不满意的攻击、属性检定或豁免掷骰。"
    },
    {
      "name": "洞察",
      "nameEn": "Observant",
      "prereq": "",
      "level": 0,
      "attrBonus": "智力或感知 +1",
      "desc": "唇语解读；被动感知与被动调查 +5。"
    },
    {
      "name": "魔法学徒",
      "nameEn": "Magic Initiate",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "习得两个戏法与一个 1 环法术（每日一次）。"
    },
    {
      "name": "坚韧",
      "nameEn": "Tough",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "生命值上限 +2 每等级。"
    },
    {
      "name": "仪式施法者",
      "nameEn": "Ritual Caster",
      "prereq": "智力或感知 13",
      "level": 0,
      "attrBonus": "",
      "desc": "习得两个仪式法术并拥有仪式书。"
    },
    {
      "name": "强弩专家",
      "nameEn": "Crossbow Expert",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "近战范围内远程攻击不具劣势；可附赠动作用手弩攻击。"
    },
    {
      "name": "盾牌大师",
      "nameEn": "Shield Master",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "攻击后可用附赠动作推撞；敏捷豁免失败可用反应盾牌挡伤。"
    },
    {
      "name": "双武器战斗",
      "nameEn": "Dual Wielder",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "双持非轻型武器；AC +1。"
    },
    {
      "name": "哨兵",
      "nameEn": "Sentinel",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "借机攻击命中使目标速度归零；可拦截攻击队友的敌人。"
    },
    {
      "name": "精通武器",
      "nameEn": "Polearm Master",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "长柄武器可附赠动作攻击；敌人进入触及范围时触发借机。"
    },
    {
      "name": "蓄势待发",
      "nameEn": "Skilled",
      "prereq": "",
      "level": 0,
      "attrBonus": "",
      "desc": "获得三项自选技能或工具熟练。"
    },
    {
      "name": "语言通晓",
      "nameEn": "Linguist",
      "prereq": "",
      "level": 0,
      "attrBonus": "智力 +1",
      "desc": "习得三种语言，并可制作密文。"
    }
  ],
  "featSource": {
    "警觉": {
      "from": [
        "战士",
        "游侠",
        "游荡者",
        "武僧"
      ]
    },
    "健壮": {
      "from": [
        "战士",
        "游侠",
        "武僧",
        "野蛮人"
      ]
    },
    "战斗法师": {
      "from": [
        "牧师",
        "术士",
        "法师",
        "吟游诗人",
        "魔契师（邪术师）",
        "德鲁伊",
        "圣武士",
        "游侠"
      ]
    },
    "元素导师": {
      "from": [
        "术士",
        "法师",
        "德鲁伊",
        "魔契师（邪术师）"
      ]
    },
    "神射手": {
      "from": [
        "战士",
        "游侠",
        "游荡者"
      ]
    },
    "双手武器大师": {
      "from": [
        "野蛮人",
        "战士",
        "圣武士"
      ]
    },
    "幸运": {
      "from": [
        "*"
      ]
    },
    "洞察": {
      "from": [
        "*"
      ]
    },
    "魔法学徒": {
      "from": [
        "*"
      ]
    },
    "坚韧": {
      "from": [
        "*"
      ]
    },
    "仪式施法者": {
      "from": [
        "牧师",
        "德鲁伊",
        "法师",
        "吟游诗人"
      ]
    },
    "强弩专家": {
      "from": [
        "战士",
        "游侠",
        "游荡者"
      ]
    },
    "盾牌大师": {
      "from": [
        "战士",
        "圣武士",
        "野蛮人"
      ]
    },
    "双武器战斗": {
      "from": [
        "战士",
        "游侠",
        "游荡者",
        "武僧"
      ]
    },
    "哨兵": {
      "from": [
        "战士",
        "圣武士",
        "野蛮人"
      ]
    },
    "精通武器": {
      "from": [
        "战士",
        "圣武士",
        "野蛮人",
        "游侠"
      ]
    },
    "蓄势待发": {
      "from": [
        "*"
      ]
    },
    "语言通晓": {
      "from": [
        "*"
      ]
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
