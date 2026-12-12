// 人物建卡参考数据（2024 版 / 5.5e）：由 reference_data 的 DND2024 职业特点 / 种族指南 自动提取生成
// 只读静态数据，随小程序打包，不依赖网络。
// 注意：2024 版种族不再提供属性值加值（改由背景提供），故 asi / prof 字段为空。

module.exports = {
  "dataVersion": "2026-12-04",
  "edition": "2024",
  "source": "reference_data/DND2024职业特点.xlsx, DND2024种族指南_种族特点.xlsx",
  "races": [
    {
      "name": "人类",
      "nameEn": "Human",
      "type": "类人",
      "size": "中型（4-7 尺）或小型（2-4 尺），选择",
      "speed": "30 尺",
      "darkvision": "—",
      "asi": "",
      "resist": "—",
      "saveAdv": "—",
      "innateSpell": "—",
      "prof": "",
      "subraceNote": "—",
      "role": "全能型。无固定感官或抗性优势，靠自选技能与起源专长自由定制，适合任何流派。",
      "intro": "在整个多元宇宙中，人类因其数量庞大而各具特色。他们会努力在有限的岁月中取得尽可能多的成就。在许多世界里，他们的雄心壮志和足智多谋备都受赞扬、尊重和敬畏。\n人类的外貌就像地球上的人一样多样，他们也同样信奉许多的神祇。学者们对人类的起源争议不休，但据说已知最早的人类聚居地是在印记城，那座位于多元宇宙中心的环形城市，那座通用语诞生的城市。从那里开始，人类带着门之城的世界主义走到了多元宇宙的每个角落。",
      "traits": [
        {
          "race": "人类",
          "trait": "适应力",
          "nameEn": "Resourceful",
          "category": "资源",
          "effect": "每当你完成长休时，你都会获得英雄激励。",
          "limit": "每次长休",
          "level": "1"
        },
        {
          "race": "人类",
          "trait": "技能",
          "nameEn": "Skillful",
          "category": "技能",
          "effect": "获得一项自选技能的熟练。",
          "limit": "创建角色时确定",
          "level": "1"
        },
        {
          "race": "人类",
          "trait": "多才多艺",
          "nameEn": "Versatile",
          "category": "专长",
          "effect": "获得一项自选的起源专长，推荐选择「熟习 Skilled」。",
          "limit": "创建角色时确定",
          "level": "1"
        }
      ],
      "subraces": []
    },
    {
      "name": "矮人",
      "nameEn": "Dwarf",
      "type": "类人",
      "size": "中型（4-5 尺）",
      "speed": "30 尺",
      "darkvision": "120 尺",
      "asi": "",
      "resist": "毒素",
      "saveAdv": "避免/结束中毒（优势）",
      "innateSpell": "—",
      "prof": "",
      "subraceNote": "—",
      "role": "前排耐久。毒素抗性 + 血量随级成长 + 岩石震颤感知，抗打击能力强。",
      "intro": "远古时代，矮人被锻造之神从大地中唤醒。这位创造了矮人的神祇在不同世界有不同的名字——莫拉丁、李奥克斯等等。祂赋予了矮人对石头、金属与地下生活的亲和力，还赋予了他们如同群山一样坚韧不拔的耐性，以及他们长达350岁的寿命。\n最初的矮人身材矮胖，常蓄胡须，在山崖和地底开凿城市与要塞。矮人中最为古老传说讲述着他们与可怕怪物们的纷争，他们的战场遍布群峦之巅与幽暗地域，力战塔楼般高大的巨人与伏于大地之下的恐怖。无论是何种文化的矮人都深受这些故事的鼓舞，他们因此而喜欢高歌英勇壮举——尤其是以弱胜强的伟大事迹。\n在多元宇宙的某些世界中，最初的矮人定居点位于丘陵和山地中，源自这些定居点的矮人氏族通常会分别自称为丘陵矮人和山地矮人。灰鹰和龙枪的世界便有这种矮人社群。",
      "traits": [
        {
          "race": "矮人",
          "trait": "黑暗视觉",
          "nameEn": "Darkvision",
          "category": "感官",
          "effect": "你拥有 120 尺黑暗视觉。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "矮人",
          "trait": "矮人体魄",
          "nameEn": "Dwarven Resilience",
          "category": "抗性",
          "effect": "你具有毒素伤害抗性；为避免或结束中毒状态所做的豁免具有优势。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "矮人",
          "trait": "矮人刚毅",
          "nameEn": "Dwarven Toughness",
          "category": "防御",
          "effect": "你的生命值上限 +1，此后每次升级时再 +1。",
          "limit": "被动",
          "level": "1"
        },
        {
          "race": "矮人",
          "trait": "石中精妙",
          "nameEn": "Stonecunning",
          "category": "感官",
          "effect": "附赠动作获得 60 尺震颤感知，持续 10 分钟；须位于岩石表面或触碰岩石（天然或加工均可）。",
          "limit": "次数 = 熟练加值，长休恢复",
          "level": "1"
        }
      ],
      "subraces": []
    },
    {
      "name": "精灵",
      "nameEn": "Elf",
      "type": "类人",
      "size": "中型（5-6 尺）",
      "speed": "30 尺",
      "darkvision": "60 尺（卓尔血系 120 尺）",
      "asi": "",
      "resist": "—",
      "saveAdv": "避免/结束魅惑（优势）",
      "innateSpell": "血系戏法 + 3/5 级血系法术",
      "prof": "",
      "subraceNote": "血系三选一：卓尔 / 高等精灵 / 木精灵",
      "role": "敏捷施法者。血系决定戏法、速度与高阶法术，出神 4 小时即可长休。",
      "intro": "由大神科瑞隆所创造的原初精灵们可以随意改变自身的身体形态。但因为原初精灵们曾伙同另一位精灵神祇罗丝阴谋篡夺科瑞隆的神域，而被科瑞隆诅咒，他们失去了这种能力。当罗丝被逐入深渊时，大多数精灵都和她断绝了关系，并得到了科瑞隆的原谅，但科瑞隆从精灵身上收回的东西却是永远不再了。\n到了妖精荒野，这个位面的影响又加深了他们的悲伤。随着时间推移，好奇心又使他们中的许多人前往探索其他存在位面，其中包括了物质位面的各个世界。\n精灵们双耳尖尖，少有胡须和体毛。他们的寿命长达750岁。他们不需要睡觉，而是在需要休息的时候进入一种出神状态取而代之。在这种状态下，精灵们在沉浸于自己的记忆和冥思中的同时，还能感知到周围的环境。\n精灵在一个地方居住千年以上后，环境会微妙的改变精灵，使他们获得特定的魔法。卓尔，高等精灵，木精灵，都是这种转变的例证。",
      "traits": [
        {
          "race": "精灵",
          "trait": "黑暗视觉",
          "nameEn": "Darkvision",
          "category": "感官",
          "effect": "你拥有 60 尺黑暗视觉。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "精灵",
          "trait": "精灵血系",
          "nameEn": "Elven Lineage",
          "category": "法术",
          "effect": "从卓尔/高等精灵/木精灵中选一支，获得该血系 1 级好处；3 级、5 级各习得一道更高阶法术，始终准备且可不消耗法术位施放一次（长休恢复），也可用相应环阶法术位施放；施法属性从智力/感知/魅力中选一。",
          "limit": "血系三选一，1/3/5 级成长",
          "level": "1、3、5"
        },
        {
          "race": "精灵",
          "trait": "妖精血统",
          "nameEn": "Fey Ancestry",
          "category": "豁免",
          "effect": "你为避免或结束魅惑状态所做的豁免具有优势。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "精灵",
          "trait": "敏锐感官",
          "nameEn": "Keen Senses",
          "category": "技能",
          "effect": "你具有洞悉、察觉或求生之一的技能熟练。",
          "limit": "三选一",
          "level": "1"
        },
        {
          "race": "精灵",
          "trait": "出神",
          "nameEn": "Trance",
          "category": "其他",
          "effect": "你无需睡眠，魔法也无法使你陷入睡眠；出神冥想 4 小时即可完成长休，期间保持意识清醒。",
          "limit": "—",
          "level": "1"
        }
      ],
      "subraces": [
        {
          "race": "精灵",
          "name": "卓尔",
          "nameEn": "Drow",
          "category": "血系",
          "lv1": "黑暗视觉提升至 120 尺；习得戏法「舞光术 Dancing Light」。",
          "lv3": "妖火 Faerie Fire",
          "lv5": "黑暗术 Darkness",
          "desc": "典型幽暗地域居民"
        },
        {
          "race": "精灵",
          "name": "高等精灵",
          "nameEn": "High Elf",
          "category": "血系",
          "lv1": "习得戏法「魔法伎俩 Prestidigitation」；每次长休可将它替换为法师法术列表中的另一戏法。",
          "lv3": "侦测魔法 Detect Magic",
          "lv5": "迷踪步 Misty Step",
          "desc": "妖精荒野与物质位面魔力交汇所生"
        },
        {
          "race": "精灵",
          "name": "木精灵",
          "nameEn": "Wood Elf",
          "category": "血系",
          "lv1": "速度提升至 35 尺；习得戏法「德鲁伊伎俩 Druidcraft」。",
          "lv3": "大步奔行 Longstrider",
          "lv5": "行动无踪 Pass without Trace",
          "desc": "承载原初森林的魔力"
        }
      ]
    },
    {
      "name": "侏儒",
      "nameEn": "Gnome",
      "type": "类人",
      "size": "小型（3-4 尺）",
      "speed": "30 尺",
      "darkvision": "60 尺",
      "asi": "",
      "resist": "—",
      "saveAdv": "智力/感知/魅力（优势）",
      "innateSpell": "血系戏法 + 动物交谈或造物",
      "prof": "",
      "subraceNote": "血系二选一：森林侏儒 / 岩石侏儒",
      "role": "魔法抗性型小体型。三大心智豁免全优势，血系给幻术或造物能力。",
      "intro": "侏儒是由发明、幻影以及地下生命之神祇所创造出来的奇妙魔法族裔。侏儒的先民们因为其神秘的天性和居住在森林与地道中的习性而很少被外人遇见。他们用机敏弥补了体型上的缺陷。他们用陷阱迷宫般的隧道迷惑掠夺者。他们还从像加尔 · 闪金，贝尔凡 · 野游者和巴瑞瓦 · 影斗篷这样会伪装拜访他们的神祇处学到了魔法。这些魔法最终创造出了岩石侏儒和森林侏儒两个血系。\n侏儒们有着娇小的身材，大眼睛和尖耳朵，还有大约425岁的寿命。侏儒们就非常喜欢头上有“顶”的感觉，哪怕这个“顶”只不过是帽子也好。",
      "traits": [
        {
          "race": "侏儒",
          "trait": "黑暗视觉",
          "nameEn": "Darkvision",
          "category": "感官",
          "effect": "你具有 60 尺黑暗视觉。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "侏儒",
          "trait": "侏儒狡黠",
          "nameEn": "Gnomish Cunning",
          "category": "豁免",
          "effect": "你进行的智力、感知、魅力豁免检定均具有优势。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "侏儒",
          "trait": "侏儒血系",
          "nameEn": "Gnomish Lineage",
          "category": "法术",
          "effect": "从森林侏儒/岩石侏儒中选一支，获得对应能力；施法属性从智力/感知/魅力中选一。",
          "limit": "血系二选一",
          "level": "1"
        }
      ],
      "subraces": [
        {
          "race": "侏儒",
          "name": "森林侏儒",
          "nameEn": "Forest Gnome",
          "category": "血系",
          "lv1": "习得戏法「次级幻象 Minor Illusion」；始终准备「动物交谈 Speak with Animals」，可不消耗法术位施放，次数 = 熟练加值（长休恢复），也可用法术位施放。",
          "lv3": "—",
          "lv5": "—",
          "desc": "与林地生物亲近"
        },
        {
          "race": "侏儒",
          "name": "岩石侏儒",
          "nameEn": "Rock Gnome",
          "category": "血系",
          "lv1": "习得戏法「修复术 Mending」与「魔法伎俩 Prestidigitation」；可花 10 分钟用魔法伎俩造微型发条装置（AC 5、HP 1），最多同时 3 台、8 小时后解体，附赠动作触碰可激活。",
          "lv3": "—",
          "lv5": "—",
          "desc": "擅长机械与造物"
        }
      ]
    },
    {
      "name": "歌利亚",
      "nameEn": "Goliath",
      "type": "类人",
      "size": "中型（7-8 尺）",
      "speed": "35 尺",
      "darkvision": "—",
      "asi": "",
      "resist": "—",
      "saveAdv": "—",
      "innateSpell": "—",
      "prof": "",
      "subraceNote": "巨人先祖六选一；5 级解锁大型形态",
      "role": "力量前排。巨人恩惠提供传送、增伤、击倒或减伤，5 级可变大体型。",
      "intro": "歌利亚比绝大多数族裔更高，巨人是这一族的远祖。每一个歌利亚都承载着元祖巨人的祝福，这些祝福体现在各种超自然恩惠中，包括快速成长并暂时接近巨人先祖高度的能力。\n歌利亚的身体特征让人联想到家族血系来源的巨人。例如，一些歌利亚看起来像石巨人，而另一些则像火巨人。无论其宗族来于何种巨人，免受巨人多年内战蹂躏的歌利亚，都在多元宇宙中开辟了自己的道路，并试图超越祖先所达到的高度。",
      "traits": [
        {
          "race": "歌利亚",
          "trait": "巨人先祖",
          "nameEn": "Giant Ancestry",
          "category": "资源",
          "effect": "选择云/火/霜/山丘/石/风暴六种巨人恩惠之一，获得对应超自然能力（详见「血系与选项」表）。",
          "limit": "次数 = 熟练加值，长休恢复",
          "level": "1"
        },
        {
          "race": "歌利亚",
          "trait": "大型形态",
          "nameEn": "Large Form",
          "category": "移动",
          "effect": "附赠动作将体型变为大型（所处空间需足够），持续 10 分钟或主动结束；期间力量检定具有优势、速度 +10 尺。",
          "limit": "一次，长休恢复",
          "level": "5"
        },
        {
          "race": "歌利亚",
          "trait": "身强力壮",
          "nameEn": "Powerful Build",
          "category": "其他",
          "effect": "你为结束受擒状态所做的属性检定具有优势；计算载重时视为大一级体型。",
          "limit": "—",
          "level": "1"
        }
      ],
      "subraces": [
        {
          "race": "歌利亚",
          "name": "云之远迹",
          "nameEn": "Cloud&apos;s Jaunt",
          "category": "巨人恩惠",
          "lv1": "以一个附赠动作，魔法性地传送到 30 尺内一处你可见的未占据空间。",
          "lv3": "—",
          "lv5": "—",
          "desc": "云巨人"
        },
        {
          "race": "歌利亚",
          "name": "火之燃烧",
          "nameEn": "Fire&apos;s Burn",
          "category": "巨人恩惠",
          "lv1": "当你以攻击检定击中目标并造成伤害时，可对其额外造成 1d10 火焰伤害。",
          "lv3": "—",
          "lv5": "—",
          "desc": "火巨人"
        },
        {
          "race": "歌利亚",
          "name": "霜之刺骨",
          "nameEn": "Frost&apos;s Chill",
          "category": "巨人恩惠",
          "lv1": "命中并造成伤害时，额外造成 1d6 寒冷伤害，并使目标速度降低 10 尺，持续至你下回合开始。",
          "lv3": "—",
          "lv5": "—",
          "desc": "霜巨人"
        },
        {
          "race": "歌利亚",
          "name": "山之翻撞",
          "nameEn": "Hill&apos;s Tumble",
          "category": "巨人恩惠",
          "lv1": "命中体型不超过大型的生物并造成伤害时，可令其陷入倒地状态。",
          "lv3": "—",
          "lv5": "—",
          "desc": "山丘巨人"
        },
        {
          "race": "歌利亚",
          "name": "石之坚韧",
          "nameEn": "Stone&apos;s Endurance",
          "category": "巨人恩惠",
          "lv1": "受到伤害时，可用反应掷一枚 d12，此次所受伤害减少「掷骰结果 + 体质调整值」点。",
          "lv3": "—",
          "lv5": "—",
          "desc": "石巨人"
        },
        {
          "race": "歌利亚",
          "name": "岚之暴鸣",
          "nameEn": "Storm&apos;s Thunder",
          "category": "巨人恩惠",
          "lv1": "当你被 60 尺内的生物造成伤害时，可用反应对该生物造成 1d8 雷鸣伤害。",
          "lv3": "—",
          "lv5": "—",
          "desc": "风暴巨人"
        }
      ]
    },
    {
      "name": "半身人",
      "nameEn": "Halfling",
      "type": "类人",
      "size": "小型（2-3 尺）",
      "speed": "30 尺",
      "darkvision": "—",
      "asi": "",
      "resist": "—",
      "saveAdv": "避免/结束恐慌（优势）",
      "innateSpell": "—",
      "prof": "",
      "subraceNote": "—",
      "role": "灵巧潜行。幸运重骰 + 穿越敌占空间 + 借队友遮蔽躲藏。",
      "intro": "半身人，受到生命，家园和壁炉之神的宠爱与引导，被唤往田园牧歌的天堂，在那里，家庭和社区塑造了他们的生活。传说许多半身人有着勇敢冒险的精神，带他们踏上探索之路，让他们能够探索更大的世界，结交新朋友。他们和人类孩童近似的体型——也能帮助他们避免任何不必要的纠缠，在狭小空间进退自如。\n任何与半身人相处过的人，尤其是和半身人冒险者相处过的人，都可能目睹过传说中的“半身人好运”。当一个半身人处于致命危险中时，似乎有一种看不见的力量会对他进行干预。许多半身人迷信运气的力量，他们把自己独特的天赋归因于一个或多个仁慈的神，包括悠妲拉、布兰多布李斯和楚玛琳。这些天赋也带来了他们的悠长寿命（大约150年）。\n半身人群体各有千秋。每有一个与世隔绝的半身人小镇，就有一个半身人团伙，比如艾伯伦世界的波罗马氏族或者像在浩劫残阳发现的那些割据暴民。\n那些喜欢住在地下的半身人有时被称为强心半身人或敦实半身人。而游牧半身人，也就是那些生活在人类和其他高个子中间的半身人，有时也被称为轻足半身人或高挑半身人。",
      "traits": [
        {
          "race": "半身人",
          "trait": "勇气",
          "nameEn": "Brave",
          "category": "豁免",
          "effect": "你在为避免或结束恐慌状态所做的豁免中具有优势。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "半身人",
          "trait": "半身人灵巧",
          "nameEn": "Halfling Nimbleness",
          "category": "移动",
          "effect": "你可移动穿越任何体型大于你的生物所在空间，但不能在其内停下。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "半身人",
          "trait": "幸运",
          "nameEn": "Lucky",
          "category": "其他",
          "effect": "当你在 D20 检定中掷出 1 时，可重掷一次，但必须使用重掷结果。",
          "limit": "掷出 1 时触发",
          "level": "1"
        },
        {
          "race": "半身人",
          "trait": "天生善匿",
          "nameEn": "Naturally Stealthy",
          "category": "技能",
          "effect": "当有体型至少比你大一级的生物遮蔽你时，你也可执行躲藏动作。",
          "limit": "—",
          "level": "1"
        }
      ],
      "subraces": []
    },
    {
      "name": "兽人",
      "nameEn": "Orc",
      "type": "类人",
      "size": "中型（6-7 尺）",
      "speed": "30 尺",
      "darkvision": "120 尺",
      "asi": "",
      "resist": "—",
      "saveAdv": "—",
      "innateSpell": "—",
      "prof": "",
      "subraceNote": "—",
      "role": "冲锋突进。附赠疾走带临时生命，且每长休可免死一次。",
      "intro": "兽人将他们的诞生追溯到了独眼之神格乌什，他是一位在无边旷野游荡的强大神明。格乌什就把某些天赋武装给了他的子民，帮助他们能够漫步于广阔的平原、无垠的洞窟和翻涌的海洋之中，并面对潜伏于其中的怪物。即便他们改信别神，兽人仍带有着独眼神赐予他们的礼物：坚韧不拔、决心稳固以及在黑暗中看清事物的能力。\n兽人一般都又高又壮。他们有灰色的皮肤，耳朵小而略尖，突出的下犬齿类似于獠牙。某些世界的兽人会告知年轻一辈，他们的祖先的伟大旅程和苦难。受到这些故事的激励，许多兽人总是想知道格乌什会在何时召唤他们去效仿古老的英雄事迹，以及他们自己又能否配得上其恩典。另一些兽人则乐于抛下古老的故事，探寻属于自己的道路。",
      "traits": [
        {
          "race": "兽人",
          "trait": "激昂冲锋",
          "nameEn": "Adrenaline Rush",
          "category": "移动",
          "effect": "你能用附赠动作执行疾走，并获得等于熟练加值的临时生命值。",
          "limit": "次数 = 熟练加值，短休/长休恢复",
          "level": "1"
        },
        {
          "race": "兽人",
          "trait": "黑暗视觉",
          "nameEn": "Darkvision",
          "category": "感官",
          "effect": "你拥有 120 尺黑暗视觉。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "兽人",
          "trait": "坚韧不屈",
          "nameEn": "Relentless Endurance",
          "category": "防御",
          "effect": "当生命值降至 0 而未立即死亡时，可改为降至 1。",
          "limit": "一次，长休恢复",
          "level": "1"
        }
      ],
      "subraces": []
    },
    {
      "name": "提夫林",
      "nameEn": "Tiefling",
      "type": "类人",
      "size": "中型（4-7 尺）或小型（3-4 尺），选择",
      "speed": "30 尺",
      "darkvision": "60 尺",
      "asi": "",
      "resist": "依遗赠：毒素 / 暗蚀 / 火焰",
      "saveAdv": "—",
      "innateSpell": "奇术 + 遗赠戏法 + 3/5 级遗赠法术",
      "prof": "",
      "subraceNote": "邪魔遗赠三选一：深渊 / 幽冥 / 炼狱",
      "role": "元素抗性 + 法术成长。遗赠决定抗性、戏法与 3/5 级法术。",
      "intro": "提夫林要么出生在下层位面，要么有来自那里的祖先。提夫林（音近TEE-fling）会与魔鬼、恶魔或其他的什么邪魔有着血缘关系。而这种与下层位面的联系是提夫林所承继的邪魔遗赠，它带有着力量，但对提夫林的道德观念没有影响。\n提夫林需要选择他们想要接受或者厌恨的邪魔遗赠，以下是三种遗赠：",
      "traits": [
        {
          "race": "提夫林",
          "trait": "黑暗视觉",
          "nameEn": "Darkvision",
          "category": "感官",
          "effect": "你拥有 60 尺黑暗视觉。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "提夫林",
          "trait": "邪魔遗赠",
          "nameEn": "Fiendish Legacy",
          "category": "法术",
          "effect": "从深渊/幽冥/炼狱中选一，获得该遗赠 1 级好处；3 级、5 级各习得一道更高阶法术，始终准备且可不消耗法术位施放一次（长休恢复），也可用相应环阶法术位施放；施法属性从智力/感知/魅力中选一。",
          "limit": "遗赠三选一，1/3/5 级成长",
          "level": "1、3、5"
        },
        {
          "race": "提夫林",
          "trait": "异界存在",
          "nameEn": "Otherworldly Presence",
          "category": "法术",
          "effect": "你习得戏法「奇术 Thaumaturgy」，其施法属性与邪魔遗赠相同。",
          "limit": "—",
          "level": "1"
        }
      ],
      "subraces": [
        {
          "race": "提夫林",
          "name": "深渊",
          "nameEn": "Abyssal",
          "category": "邪魔遗赠",
          "lv1": "获得毒素伤害抗性；习得戏法「毒气喷涌 Poison Spray」。",
          "lv3": "致病射线 Ray of Sickness",
          "lv5": "定身类人 Hold Person",
          "desc": "恶魔血统，多有犄角、皮毛与长牙"
        },
        {
          "race": "提夫林",
          "name": "幽冥",
          "nameEn": "Chthonic",
          "category": "邪魔遗赠",
          "lv1": "获得暗蚀伤害抗性；习得戏法「颤栗之触 Chill Touch」。",
          "lv3": "虚假生命 False Life",
          "lv5": "衰弱射线 Ray of Enfeeblement",
          "desc": "夜鬼婆、尤格罗斯魔等中立邪恶先祖"
        },
        {
          "race": "提夫林",
          "name": "炼狱",
          "nameEn": "Infernal",
          "category": "邪魔遗赠",
          "lv1": "获得火焰伤害抗性；习得戏法「火焰箭 Fire Bolt」。",
          "lv3": "炼狱叱喝 Hellish Rebuke",
          "lv5": "黑暗术 Darkness",
          "desc": "魔鬼血统，多有魔角、尖刺与尾巴"
        }
      ]
    },
    {
      "name": "阿斯莫",
      "nameEn": "Aasimar",
      "type": "类人",
      "size": "中型（4-7 尺）或小型（2-4 尺），选择",
      "speed": "30 尺",
      "darkvision": "60 尺",
      "asi": "",
      "resist": "光耀、暗蚀",
      "saveAdv": "—",
      "innateSpell": "光亮术（魅力）",
      "prof": "",
      "subraceNote": "天启三形态：天堂飞翼 / 内耀辉光 / 死灵环绕",
      "role": "治疗与光耀输出。治愈之手按熟练加值治疗，3 级变身爆发。",
      "intro": "阿斯莫（音近AH-sih-mar）的灵魂承载着上层位面之火花，但仍有凡性。他们有些是天使们的血嗣，有些则承接了天界之力，但都能用那火花的力量引来光明，治疗或是天怒。\n阿斯莫可能在任何凡命族群中出现。他们的样貌和父母相似，但是寿命却能长达160岁，并且携带着代表其天族传承的特征，比如说金属般的雀斑，闪耀的双眼，头顶光圈，或者天使般的肤色（即银色，亮绿色，或者红铜色）。这些特征都是阿斯莫与生俱来的，并且会随着他们天界本质的显露而愈发醒目。",
      "traits": [
        {
          "race": "阿斯莫",
          "trait": "天界抗性",
          "nameEn": "Celestial Resistance",
          "category": "抗性",
          "effect": "你具有光耀伤害与暗蚀伤害的抗性。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "阿斯莫",
          "trait": "黑暗视觉",
          "nameEn": "Darkvision",
          "category": "感官",
          "effect": "你拥有 60 尺黑暗视觉。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "阿斯莫",
          "trait": "治愈之手",
          "nameEn": "Healing Hands",
          "category": "资源",
          "effect": "以一个魔法动作触碰一个生物，掷数量等于熟练加值的 d4，该生物恢复掷骰之和的生命值。",
          "limit": "一次，长休恢复",
          "level": "1"
        },
        {
          "race": "阿斯莫",
          "trait": "光辉掌者",
          "nameEn": "Light Bearer",
          "category": "法术",
          "effect": "你习得戏法「光亮术 Light」，施法属性为魅力。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "阿斯莫",
          "trait": "天启",
          "nameEn": "Celestial Revelation",
          "category": "资源",
          "effect": "3 级起可用附赠动作变身 1 分钟（可提前结束）；变身期间每回合一次，对造成伤害的目标额外造成等于熟练加值的伤害（死灵环绕为暗蚀，天堂飞翼与内耀辉光为光耀）；形态三选一。",
          "limit": "一次，长休恢复",
          "level": "3"
        }
      ],
      "subraces": [
        {
          "race": "阿斯莫",
          "name": "天堂飞翼",
          "nameEn": "Heavenly Wings",
          "category": "天启形态",
          "lv1": "后背伸出两片灵体飞翼，获得等于你速度的飞行速度。",
          "lv3": "—",
          "lv5": "—",
          "desc": "3 级天启变身时三选一"
        },
        {
          "race": "阿斯莫",
          "name": "内耀辉光",
          "nameEn": "Inner Radiance",
          "category": "天启形态",
          "lv1": "双眼与嘴巴放出灼热光芒，散发 10 尺明亮光照与其外 10 尺微光；每回合结束时，10 尺内每个生物受到等于熟练加值的光耀伤害。",
          "lv3": "—",
          "lv5": "—",
          "desc": "3 级天启变身时三选一"
        },
        {
          "race": "阿斯莫",
          "name": "死灵环绕",
          "nameEn": "Necrotic Shroud",
          "category": "天启形态",
          "lv1": "10 尺内可见你的非盟友须通过魅力豁免（DC = 8 + 熟练加值 + 魅力调整值），否则陷入恐慌，持续至你下回合结束。",
          "lv3": "—",
          "lv5": "—",
          "desc": "3 级天启变身时三选一"
        }
      ]
    },
    {
      "name": "龙裔",
      "nameEn": "Dragonborn",
      "type": "类人",
      "size": "中型（5-7 尺）",
      "speed": "30 尺",
      "darkvision": "60 尺",
      "asi": "",
      "resist": "依龙种（详见「血系与选项」表）",
      "saveAdv": "—",
      "innateSpell": "—",
      "prof": "",
      "subraceNote": "龙族血统十选一；5 级解锁龙族飞翼",
      "role": "爆发输出。吐息可替换一次攻击打范围伤害，5 级获得短时飞行。",
      "intro": "龙裔的先祖由金属龙和色彩龙的龙蛋孵化而来。有故事传言，这些龙蛋乃是得到了龙神巴哈姆特或提亚马特的祝福，应两位希望让多元宇宙布满自己造物的愿景而生。但也有故事称，最初的龙裔是由巨龙们独立制造，与神无关。无论起源如何，龙裔都已经在物质位面中扎根落地，繁衍生息。\n龙裔看起来就如同双足行走的无翼巨龙——明亮而灼热的眼瞳，头顶细长的骨角，其独有的色泽和其他特征更是彰显着其龙类先祖。",
      "traits": [
        {
          "race": "龙裔",
          "trait": "龙族血统",
          "nameEn": "Draconic Ancestry",
          "category": "其他",
          "effect": "从十种龙中选一，决定吐息武器与伤害抗性的类型，并影响外表。",
          "limit": "十选一",
          "level": "1"
        },
        {
          "race": "龙裔",
          "trait": "吐息武器",
          "nameEn": "Breath Weapon",
          "category": "资源",
          "effect": "攻击动作中可将一次攻击替换为吐息，覆盖 15 尺锥状或 30 尺长 5 尺宽线状区域；区域内生物敏捷豁免（DC = 8 + 体质调整值 + 熟练加值），失败受 1d10 对应类型伤害、成功半伤；5 级 2d10、11 级 3d10、17 级 4d10。",
          "limit": "次数 = 熟练加值，长休恢复",
          "level": "1（伤害随级提升）"
        },
        {
          "race": "龙裔",
          "trait": "伤害抗性",
          "nameEn": "Damage Resistance",
          "category": "抗性",
          "effect": "获得所选龙种对应伤害类型的抗性。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "龙裔",
          "trait": "黑暗视觉",
          "nameEn": "Darkvision",
          "category": "感官",
          "effect": "你拥有 60 尺黑暗视觉。",
          "limit": "—",
          "level": "1"
        },
        {
          "race": "龙裔",
          "trait": "龙族飞翼",
          "nameEn": "Draconic Flight",
          "category": "移动",
          "effect": "附赠动作使背后伸出灵体飞翼，获得等于速度的飞行速度，持续 10 分钟；陷入失能或主动收起时提前消失。",
          "limit": "一次，长休恢复",
          "level": "5"
        }
      ],
      "subraces": [
        {
          "race": "龙裔",
          "name": "白龙",
          "nameEn": "White",
          "category": "龙种",
          "lv1": "吐息与抗性均为寒冷。",
          "lv3": "—",
          "lv5": "—",
          "desc": "寒冷"
        },
        {
          "race": "龙裔",
          "name": "黑龙",
          "nameEn": "Black",
          "category": "龙种",
          "lv1": "吐息与抗性均为强酸。",
          "lv3": "—",
          "lv5": "—",
          "desc": "强酸"
        },
        {
          "race": "龙裔",
          "name": "绿龙",
          "nameEn": "Green",
          "category": "龙种",
          "lv1": "吐息与抗性均为毒素。",
          "lv3": "—",
          "lv5": "—",
          "desc": "毒素"
        },
        {
          "race": "龙裔",
          "name": "蓝龙",
          "nameEn": "Blue",
          "category": "龙种",
          "lv1": "吐息与抗性均为闪电。",
          "lv3": "—",
          "lv5": "—",
          "desc": "闪电"
        },
        {
          "race": "龙裔",
          "name": "红龙",
          "nameEn": "Red",
          "category": "龙种",
          "lv1": "吐息与抗性均为火焰。",
          "lv3": "—",
          "lv5": "—",
          "desc": "火焰"
        },
        {
          "race": "龙裔",
          "name": "黄铜龙",
          "nameEn": "Brass",
          "category": "龙种",
          "lv1": "吐息与抗性均为火焰。",
          "lv3": "—",
          "lv5": "—",
          "desc": "火焰"
        },
        {
          "race": "龙裔",
          "name": "赤铜龙",
          "nameEn": "Copper",
          "category": "龙种",
          "lv1": "吐息与抗性均为强酸。",
          "lv3": "—",
          "lv5": "—",
          "desc": "强酸"
        },
        {
          "race": "龙裔",
          "name": "青铜龙",
          "nameEn": "Bronze",
          "category": "龙种",
          "lv1": "吐息与抗性均为闪电。",
          "lv3": "—",
          "lv5": "—",
          "desc": "闪电"
        },
        {
          "race": "龙裔",
          "name": "银龙",
          "nameEn": "Silver",
          "category": "龙种",
          "lv1": "吐息与抗性均为寒冷。",
          "lv3": "—",
          "lv5": "—",
          "desc": "寒冷"
        },
        {
          "race": "龙裔",
          "name": "金龙",
          "nameEn": "Gold",
          "category": "龙种",
          "lv1": "吐息与抗性均为火焰。",
          "lv3": "—",
          "lv5": "—",
          "desc": "火焰"
        }
      ]
    }
  ],
  "classes": [
    {
      "name": "野蛮人",
      "nameEn": "Barbarian",
      "role": "具有原始狂怒的刚猛斗士",
      "primaryAttr": "力量",
      "spellType": "无施法",
      "hitDie": "D12",
      "saveProf": "力量与体质",
      "skillProf": "选择2项：驯兽、运动、威吓、自然、察觉、求生",
      "weaponProf": "简易和军用武器 护甲受训Armor Training ｜轻甲、中甲和盾牌 起始装备Starting Equipment ｜选择A或B：（A）巨斧，4把手斧，探索套组以及15GP；或者（B）75GP 野蛮人是绝强的战士，他们与多元宇宙原力联结，以名为狂暴的方式展现力量。狂暴绝不仅仅是一种情绪——局限于肤浅的愤怒——那是掠食者凶性的具现；那是暴风雨狂怒的化身；那是汪洋间混乱的凝结。 一些野蛮人将他们的狂暴拟人化，视作凶暴的精魄或是崇敬的先祖。另一些或是认为这份狂暴与世间的痛苦与苦难相联系；或是认为其来自于狂野魔法的无情纠缠；或是将其视作内心深处的真我流露。狂暴对野蛮人来说，不仅是点燃战斗狂热的伟力，更是他们与众不同反应力和超乎寻常感知力的源泉。 野蛮人常常在社群中负责担当守护者或是领导者的职位。他们一头冲进危险，这样他们所保护的人们就不再需要面对危险。这份面对威胁毫不动摇的勇气令野蛮人非常适应冒险生活。",
      "toolProf": "—",
      "armorProf": "轻甲、中甲和盾牌",
      "equip": "选择A或B：（A）巨斧，4把手斧，探索套组以及15GP；或者（B）75GP 野蛮人是绝强的战士，他们与多元宇宙原力联结，以名为狂暴的方式展现力量。狂暴绝不仅仅是一种情绪——局限于肤浅的愤怒——那是掠食者凶性的具现；那是暴风雨狂怒的化身；那是汪洋间混乱的凝结。 一些野蛮人将他们的狂暴拟人化，视作凶暴的精魄或是崇敬的先祖。另一些或是认为这份狂暴与世间的痛苦与苦难相联系；或是认为其来自于狂野魔法的无情纠缠；或是将其视作内心深处的真我流露。狂暴对野蛮人来说，不仅是点燃战斗狂热的伟力，更是他们与众不同反应力和超乎寻常感知力的源泉。 野蛮人常常在社群中负责担当守护者或是领导者的职位。他们一头冲进危险，这样他们所保护的人们就不再需要面对危险。这份面对威胁毫不动摇的勇气令野蛮人非常适应冒险生活。",
      "subclassCat": "世界树道途、兽心道途、狂战士道途、狂热者道途",
      "intro": "野蛮人是绝强的战士，他们与多元宇宙原力联结，以名为狂暴的方式展现力量。狂暴绝不仅仅是一种情绪——局限于肤浅的愤怒——那是掠食者凶性的具现；那是暴风雨狂怒的化身；那是汪洋间混乱的凝结。\n一些野蛮人将他们的狂暴拟人化，视作凶暴的精魄或是崇敬的先祖。另一些或是认为这份狂暴与世间的痛苦与苦难相联系；或是认为其来自于狂野魔法的无情纠缠；或是将其视作内心深处的真我流露。狂暴对野蛮人来说，不仅是点燃战斗狂热的伟力，更是他们与众不同反应力和超乎寻常感知力的源泉。\n野蛮人常常在社群中负责担当守护者或是领导者的职位。他们一头冲进危险，这样他们所保护的人们就不再需要面对危险。这份面对威胁毫不动摇的勇气令野蛮人非常适应冒险生活。",
      "subclasses": [
        {
          "name": "世界树道途",
          "nameEn": "Path of the World Tree",
          "category": "子职",
          "traits": "圣树活力 Vitality of the Tree、灵树枝杈 Branches of the Tree、根击千钧 Battering Roots、世界树之奇旅 Travel along the Tree",
          "desc": "Path of the World Tree 追寻多元宇宙的根系和枝杈 追随世界树道途的野蛮人以狂暴的力量与宇宙之树尤格德拉希尔连接。"
        },
        {
          "name": "兽心道途",
          "nameEn": "Path of Wild Heart",
          "category": "子职",
          "traits": "动物语者 Animal Speaker、兽性狂暴 Rage of the Wilds、兽之形貌 Aspect of the Wilds、自然语者 Nature Speaker、兽力威能 Power of the Wilds",
          "desc": "Path of Wild Heart 与动物世界一同漫步 跟随兽心道途的野蛮人将自身视作动物们的家人。"
        },
        {
          "name": "狂战士道途",
          "nameEn": "Path of the Berserker",
          "category": "子职",
          "traits": "狂怒 Frenzy、无我狂暴 Mindless Rage、报偿 Retaliation、威慑之姿 Intimidating Presence",
          "desc": "Path of the Berserker 以心头强烈的愤怒进入狂暴 那些踏上狂战士道途的野蛮人以暴力的方式直接诠释狂暴。"
        },
        {
          "name": "狂热者道途",
          "nameEn": "Path of the Zealot",
          "category": "子职",
          "traits": "神性之怒 Divine Fury、神之勇者 Warrior of the Gods、专心炽志 Fanatical Focus、狂热威仪 Zealous Presence、神之狂暴 Rage of the Gods",
          "desc": "Path of the Zealot 与神结合的至高愉悦狂暴体验 走上狂热者道途的野蛮人会得到某个神明或某个神系的恩惠。"
        }
      ],
      "casting": {
        "canCast": false,
        "type": "无施法",
        "changeRule": "不具备本职施法特性，无已知法术或准备法术。",
        "cantripRule": "—"
      }
    },
    {
      "name": "吟游诗人",
      "nameEn": "Bard",
      "role": "以音乐、舞蹈和魔法激励人心的表演家",
      "primaryAttr": "魅力",
      "spellType": "升级换法",
      "hitDie": "D8",
      "saveProf": "敏捷与魅力",
      "skillProf": "任选3项（见第一章）",
      "weaponProf": "简易武器",
      "toolProf": "任选3项乐器 （见第六章）",
      "armorProf": "轻甲",
      "equip": "选择A或B：（A）皮甲，2把匕首，你选择的乐器，艺人套组以及19GP；或者（B）90GP 吟游诗人以音乐、舞蹈和诗歌唤起魔法，他们是鼓舞同伴、减轻伤痛、挫敌士气、创造幻象的专家。吟游诗人相信多元宇宙是因言语而化虚为实的，其创生圣言的残响依旧在各个存在位面之间回荡闪烁。诗人的魔法便是尝试利用那些超越任何语言的圣言。 任何事物都可能成为创作新歌曲或是新故事的灵感，因此吟游诗人几乎沉浸于一切事物。他们在各个领域都钻研至深，无论是音乐表演、研习魔法还是单纯地找乐子。 吟游诗人的生活与普通艺人没什么两样，充斥着旅行各地、收集传说、讲述故事然后靠着观众的打赏生活。但渊博的知识与对魔法的运用让吟游诗人与众不同。",
      "subclassCat": "勇气学院、舞蹈学院、逸闻学院、魅心学院",
      "intro": "吟游诗人以音乐、舞蹈和诗歌唤起魔法，他们是鼓舞同伴、减轻伤痛、挫敌士气、创造幻象的专家。吟游诗人相信多元宇宙是因言语而化虚为实的，其创生圣言的残响依旧在各个存在位面之间回荡闪烁。诗人的魔法便是尝试利用那些超越任何语言的圣言。\n任何事物都可能成为创作新歌曲或是新故事的灵感，因此吟游诗人几乎沉浸于一切事物。他们在各个领域都钻研至深，无论是音乐表演、研习魔法还是单纯地找乐子。\n吟游诗人的生活与普通艺人没什么两样，充斥着旅行各地、收集传说、讲述故事然后靠着观众的打赏生活。但渊博的知识与对魔法的运用让吟游诗人与众不同。",
      "subclasses": [
        {
          "name": "勇气学院",
          "nameEn": "College of Valor",
          "category": "子职",
          "traits": "战斗激励 Combat Inspiration、战争训练 Martial Training、额外攻击 Extra Attack、战斗魔法 Battle Magic",
          "desc": "College of Valor 颂歌赞唱旧英杰 勇气学院的吟游诗人是无畏的故事讲述者，他们的故事承载了过往伟大英雄的记忆。"
        },
        {
          "name": "舞蹈学院",
          "nameEn": "College of Dance",
          "category": "子职",
          "traits": "炫目舞步 Dazzling Footwork、鼓舞之移 Inspiring Movement、协同舞步 Tandem Footwork、引导闪避 Leading Evasion",
          "desc": "College of Dance 舞步节律谐宇宙 舞蹈学院的吟游诗人们明白，创生圣言不在演讲或歌唱之中，圣言自天体运动中发出，经芥子虫蠕而流淌。"
        },
        {
          "name": "逸闻学院",
          "nameEn": "College of Lore",
          "category": "子职",
          "traits": "附赠熟练 Bonus Proficiencies、语出惊人 Cutting Words、魔法探秘 Magical Discoveries、超凡技艺 Peerless Skill",
          "desc": "College of Lore 博观觅识深钻法 逸闻学院的吟游诗人从各种渠道——例如奥术著作、神秘仪式甚至乡野故事——收集咒语和秘密。"
        },
        {
          "name": "魅心学院",
          "nameEn": "College of Glamour",
          "category": "子职",
          "traits": "惑心魔法 Beguiling Magic、灵感织衣 Mantle of Inspiration、威仪作锦 Mantle of Majesty、不破威仪 Unbreakable Majesty",
          "desc": "College of Glamour 织魔作惑妖精术 魅心学院的起源要追溯到妖精荒野中的惑心魔法。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "升级换法",
        "changeRule": "准备法术（升级换法）：虽记为准备法术，但替换时机是每获得一个本职等级，不能通过长休重备；准备数量随等级提升。",
        "cantripRule": "每当你获得一个吟游诗人等级时，你都能从你的戏法*中选择其一替换为另一道你所选择的吟游诗人戏法。；*译注：原文无关于法术来源的描述，是否可以替换其他方式学到的戏法有待设计师确认，考虑到法师写法，疑似可以替换其他来源的戏法 法术位Spell Slots。"
      }
    },
    {
      "name": "牧师",
      "nameEn": "Cleric",
      "role": "神祝司祭，施行奇迹",
      "primaryAttr": "感知",
      "spellType": "长休换法",
      "hitDie": "D8",
      "saveProf": "感知与魅力",
      "skillProf": "选择2项：历史、洞悉、医药、游说、宗教",
      "weaponProf": "简易武器 护甲受训Armor Training ｜轻甲、中甲和盾牌 起始装备Starting Equipment ｜选择A或B：（A）链甲衫，盾牌，硬头锤，圣徽，祭司套组以及7GP；或（B）110GP 牧师从诸神的国度引动力量，用以展现奇迹。牧师蒙受一位神灵、一个神系、或是其他不朽存在的祝福——他们能从作为诸神栖身之所的众多外层位面中触及并引导神圣魔法，并驾驭此等伟力来祝福众生，击破强敌。 牧师的力量是神性的赠礼，所以他们经常来往于神殿——其中往往供奉着牧师所信仰的神明，或是给予其魔法能力的其他不朽存在。尽管使用神圣魔法并不需要特定的训练，但牧师仍然需要学习祷告与仪式，并用这些知识帮助自己引导外层位面的伟力。 圣殿或神庙的成员并不全是牧师。许多祭司在神殿中简朴地生活，通过祷告与仪式，而非魔法，来履行其奉献之职。很多凡人自称是宣讲神之话语的使者，而其中只有极少数人才能像真正的牧师一样，驾驭诸神的伟力。",
      "toolProf": "—",
      "armorProf": "轻甲、中甲和盾牌",
      "equip": "选择A或B：（A）链甲衫，盾牌，硬头锤，圣徽，祭司套组以及7GP；或（B）110GP 牧师从诸神的国度引动力量，用以展现奇迹。牧师蒙受一位神灵、一个神系、或是其他不朽存在的祝福——他们能从作为诸神栖身之所的众多外层位面中触及并引导神圣魔法，并驾驭此等伟力来祝福众生，击破强敌。 牧师的力量是神性的赠礼，所以他们经常来往于神殿——其中往往供奉着牧师所信仰的神明，或是给予其魔法能力的其他不朽存在。尽管使用神圣魔法并不需要特定的训练，但牧师仍然需要学习祷告与仪式，并用这些知识帮助自己引导外层位面的伟力。 圣殿或神庙的成员并不全是牧师。许多祭司在神殿中简朴地生活，通过祷告与仪式，而非魔法，来履行其奉献之职。很多凡人自称是宣讲神之话语的使者，而其中只有极少数人才能像真正的牧师一样，驾驭诸神的伟力。",
      "subclassCat": "光明领域、战争领域、生命领域、诡术领域",
      "intro": "牧师从诸神的国度引动力量，用以展现奇迹。牧师蒙受一位神灵、一个神系、或是其他不朽存在的祝福——他们能从作为诸神栖身之所的众多外层位面中触及并引导神圣魔法，并驾驭此等伟力来祝福众生，击破强敌。\n牧师的力量是神性的赠礼，所以他们经常来往于神殿——其中往往供奉着牧师所信仰的神明，或是给予其魔法能力的其他不朽存在。尽管使用神圣魔法并不需要特定的训练，但牧师仍然需要学习祷告与仪式，并用这些知识帮助自己引导外层位面的伟力。\n圣殿或神庙的成员并不全是牧师。许多祭司在神殿中简朴地生活，通过祷告与仪式，而非魔法，来履行其奉献之职。很多凡人自称是宣讲神之话语的使者，而其中只有极少数人才能像真正的牧师一样，驾驭诸神的伟力。",
      "subclasses": [
        {
          "name": "光明领域",
          "nameEn": "Light Domain",
          "category": "子职",
          "traits": "光明领域法术 Light Domain Spells、黎明曙光 Radiance of the Dawn、守御之光 Warding Flare、精通守御之光 Improved Warding Flare、光冕 Corona of Light",
          "desc": "Light Domain 携光而来，逐尽黑暗 光明领域的神圣力量着重于带来炽烈的火炎与启示。"
        },
        {
          "name": "战争领域",
          "nameEn": "War Domain",
          "category": "子职",
          "traits": "导引打击 Guided Strike、战争领域法术 War Domain Spells、战争祭司 War Priest、战神祝福 War God's Blessing、战争化身 Avatar of Battle",
          "desc": "War Domain 激昂气概，击溃仇敌 战争有多种表现形式。"
        },
        {
          "name": "生命领域",
          "nameEn": "Life Domain",
          "category": "子职",
          "traits": "生命门徒 Disciple of Life、生命领域法术 Life Domain Spells、维持生命 Preserve Life、神祝医者 Blessed Healer、极效治疗 Supreme Healing",
          "desc": "Life Domain 抚慰世界，疗愈伤痛 生命领域专精于掌握支撑着多元宇宙众生灵的正能量。"
        },
        {
          "name": "诡术领域",
          "nameEn": "Trickery Domain",
          "category": "子职",
          "traits": "诡术祝福 Blessing of the Trickster、召现分身 Invoke Duplicity、诡术领域法术 Trickery Domain Spells、诡诈换位 Trickster's Transposition、精通分身 Improved Duplicity",
          "desc": "Trickery Domain 挑起闹剧，直面权威 诡术领域提供了欺诈、幻觉与隐匿的魔法。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "长休换法",
        "changeRule": "准备法术：每次完成长休，可将准备列表上的一道或多道法术替换为职业法术表中的法术（法师限法术书内法术）；准备数量随等级提升。",
        "cantripRule": "每当你获得一个牧师等级时，你都能从你的戏法中选择其一替换为另一道你所选择的牧师戏法。"
      }
    },
    {
      "name": "德鲁伊",
      "nameEn": "Druid",
      "role": "原初伟力的自然祭司",
      "primaryAttr": "感知",
      "spellType": "长休换法",
      "hitDie": "D8",
      "saveProf": "智力与感知",
      "skillProf": "选择2项：奥秘、驯兽、洞悉、医药、自然、察觉、宗教、求生",
      "weaponProf": "简易武器",
      "toolProf": "草药工具",
      "armorProf": "轻甲和盾牌",
      "equip": "选择A或B：（A）皮甲，盾牌，镰刀，德鲁伊法器（长棍），探索套组，草药工具以及9GP；或者（B）50GP 德鲁伊的古老结社号令着自然的伟力。德鲁伊们驱使着动物、植物和四大元素的魔法，他们治愈伤害，化身动物，和用元素降下毁灭。 特立独行的德鲁伊视自然高于一切，他们的魔力源于自然本身、自然神祇或兼而有之。他们常会和其他德鲁伊一同举行仪式，这些仪式标志着四季的变换和其他自然的轮回。 德鲁伊关心精妙的生态平衡——它维系了大量动植物的生命，也关心人们和自然和谐共处的需求。德鲁伊通常守卫着圣地或看守着一片未经玷污的自然区域，但当重大的危险出现时，德鲁伊们则会扮演更积极的角色，作为冒险者直面威胁。",
      "subclassCat": "大地结社、星辰结社、月亮结社、海洋结社",
      "intro": "德鲁伊的古老结社号令着自然的伟力。德鲁伊们驱使着动物、植物和四大元素的魔法，他们治愈伤害，化身动物，和用元素降下毁灭。\n特立独行的德鲁伊视自然高于一切，他们的魔力源于自然本身、自然神祇或兼而有之。他们常会和其他德鲁伊一同举行仪式，这些仪式标志着四季的变换和其他自然的轮回。\n德鲁伊关心精妙的生态平衡——它维系了大量动植物的生命，也关心人们和自然和谐共处的需求。德鲁伊通常守卫着圣地或看守着一片未经玷污的自然区域，但当重大的危险出现时，德鲁伊们则会扮演更积极的角色，作为冒险者直面威胁。",
      "subclasses": [
        {
          "name": "大地结社",
          "nameEn": "Circle of the Land",
          "category": "子职",
          "traits": "大地结社法术 Circle of the Land Spells、大地之援 Land's Aid、自然恢复 Natural Recovery、自然守御 Nature's Ward、自然庇护 Nature's Sanctuary",
          "desc": "Circle of the Land 自然世界，颂之以系 大地结社由守护着远古知识与仪式的秘术师和智者们构成。"
        },
        {
          "name": "星辰结社",
          "nameEn": "Circle of the Stars",
          "category": "子职",
          "traits": "星图 Star Map、星耀形态 Starry Form、宇宙预兆 Cosmic Omen、闪烁星座 Twinkling Constellations、灿若繁星 Full of Stars",
          "desc": "Circle of the Stars 群星隐秘，求索驭力 在无法追忆的过去，星辰结社的德鲁伊们便开始记录天穹中的图案，探索星座之间隐藏的秘密。"
        },
        {
          "name": "月亮结社",
          "nameEn": "Circle of the Moon",
          "category": "子职",
          "traits": "结社形态 Circle Forms、月亮结社法术 Circle of the Moon Spells、进阶结社形态 Improved Circle Forms、月光飞步 Moonlight Step、月辉形态 Lunar Form",
          "desc": "Circle of the Moon 荒野卫士，身化兽躯 月亮结社的德鲁伊凭借月亮的魔法让自己改变形态。"
        },
        {
          "name": "海洋结社",
          "nameEn": "Circle of the Sea",
          "category": "子职",
          "traits": "海洋结社法术 Circle of the Sea Spells、瀚海之怒 Wrath of the Sea、水生亲和 Aquatic Affinity、风暴降生 Stormborn、大洋慨赠 Oceanic Gift",
          "desc": "Circle of the Sea 海潮风暴，一体同心 海洋结社的德鲁伊们驱使着世界上海洋和风暴中狂野的自然之力。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "长休换法",
        "changeRule": "准备法术：每次完成长休，可将准备列表上的一道或多道法术替换为职业法术表中的法术（法师限法术书内法术）；准备数量随等级提升。",
        "cantripRule": "每当你获得一个德鲁伊等级时，你都能从你的戏法中选择其一替换为另一道你所选择的德鲁伊戏法。"
      }
    },
    {
      "name": "战士",
      "nameEn": "Fighter",
      "role": "百兵之君，万甲之王",
      "primaryAttr": "力量或敏捷",
      "spellType": "无施法",
      "hitDie": "D10",
      "saveProf": "力量与体质",
      "skillProf": "选择2项：特技、驯兽、运动、历史、洞悉、威吓、游说、察觉、求生",
      "weaponProf": "简易和军用武器 护甲受训Armor Training ｜轻甲、中甲、重甲和盾牌 起始装备Starting Equipment ｜选择A、B或C：（A）链甲，巨剑，链枷，8杆标枪，地城套组以及4GP；或者（B）镶钉皮甲，弯刀，短剑，长弓，20支箭矢，箭袋，地城套组 以及11GP；或者 （C）155GP 战士是诸多战场的主宰者。无论是探险骑士、皇家勇士、亦或者是那些百战精兵、历练老成的佣兵，他们都是战士的一员。他们在盔甲与武器的运用上拥有旁人无与伦比的造诣。战士们对死亡洞若观火，他们既不害怕面对死亡，更不畏惧与死亡抗争。 战士精通百般武艺，一个披坚执锐的战士总是能在各种战斗情况下挥舞最适合的武器。同样，战士也熟稔各式各样的甲胄。在那些最基本的东西之外，每个战士在战斗上也都有着自己的一技之长。一些人熟习射技，一些人会在战斗中同时挥舞两把武器，还有一些则会以魔法来增幅自身的武艺。这种泛用才能与特化领域的相互结合，让战士成为了更优异的作战人员。",
      "toolProf": "—",
      "armorProf": "轻甲、中甲、重甲和盾牌",
      "equip": "选择A、B或C：（A）链甲，巨剑，链枷，8杆标枪，地城套组以及4GP；或者（B）镶钉皮甲，弯刀，短剑，长弓，20支箭矢，箭袋，地城套组 以及11GP；或者 （C）155GP 战士是诸多战场的主宰者。无论是探险骑士、皇家勇士、亦或者是那些百战精兵、历练老成的佣兵，他们都是战士的一员。他们在盔甲与武器的运用上拥有旁人无与伦比的造诣。战士们对死亡洞若观火，他们既不害怕面对死亡，更不畏惧与死亡抗争。 战士精通百般武艺，一个披坚执锐的战士总是能在各种战斗情况下挥舞最适合的武器。同样，战士也熟稔各式各样的甲胄。在那些最基本的东西之外，每个战士在战斗上也都有着自己的一技之长。一些人熟习射技，一些人会在战斗中同时挥舞两把武器，还有一些则会以魔法来增幅自身的武艺。这种泛用才能与特化领域的相互结合，让战士成为了更优异的作战人员。",
      "subclassCat": "勇士、奥法骑士、战斗大师、灵能武士",
      "intro": "战士是诸多战场的主宰者。无论是探险骑士、皇家勇士、亦或者是那些百战精兵、历练老成的佣兵，他们都是战士的一员。他们在盔甲与武器的运用上拥有旁人无与伦比的造诣。战士们对死亡洞若观火，他们既不害怕面对死亡，更不畏惧与死亡抗争。\n战士精通百般武艺，一个披坚执锐的战士总是能在各种战斗情况下挥舞最适合的武器。同样，战士也熟稔各式各样的甲胄。在那些最基本的东西之外，每个战士在战斗上也都有着自己的一技之长。一些人熟习射技，一些人会在战斗中同时挥舞两把武器，还有一些则会以魔法来增幅自身的武艺。这种泛用才能与特化领域的相互结合，让战士成为了更优异的作战人员。",
      "subclasses": [
        {
          "name": "勇士",
          "nameEn": "Champion",
          "category": "子职",
          "traits": "精通重击 Improved Critical、运动健将 Remarkable Athlete、额外战斗风格 Additional Fighting Style、勇战英豪 Heroic Warrior、高效重击 Superior Critical、百折不挠 Survivor",
          "desc": "Champion 勇冠三军彰英豪 在对胜利的不懈追求中，勇士专注于发展自身的武勇。"
        },
        {
          "name": "奥法骑士",
          "nameEn": "Eldritch Knight",
          "category": "子职",
          "traits": "施法 Spellcasting、战争联结 War Bond、战争魔法 War Magic、奥法打击 Eldritch Strike、奥能冲锋 Arcane Charge、精通战争魔法 Improved War Magic",
          "desc": "Eldritch Knight 奥法遍身附剑戟 奥法骑士将所有战士共通的高超武技与对魔法的精妙研究融合贯通。"
        },
        {
          "name": "战斗大师",
          "nameEn": "Battle Master",
          "category": "子职",
          "traits": "卓越战技 Combat Superiority、战争学者 Student of War、料敌机先 Know Your Enemy、精通战技 Improved Combat Superiority、坚韧 Relentless、究极战技 Ultimate Combat Superiority",
          "desc": "Battle Master 战技百般昭武艺 战斗大师是研习战斗技艺的学者，他们勤学代代相传的武术。"
        },
        {
          "name": "灵能武士",
          "nameEn": "Psi Warrior",
          "category": "子职",
          "traits": "灵能力量 Psionic Power、念力精通 Telekinetic Adept、意念守护 Guarded Mind、力场壁垒 Bulwark of Force、念力宗师 Telekinetic Master",
          "desc": "Psi Warrior 灵能庇体显神威 灵能武士唤醒他们心灵中的力量以增强自身的体魄，他们将这种被称为灵能的力量注入于刀兵之中，用念动力鞭笞他们的敌人，并以精神力铸造无形壁垒抵御攻击。"
        }
      ],
      "casting": {
        "canCast": false,
        "type": "无施法",
        "changeRule": "不具备本职施法特性，无已知法术或准备法术。",
        "cantripRule": "—"
      }
    },
    {
      "name": "武僧",
      "nameEn": "Monk",
      "role": "凝意入拳的武术家",
      "primaryAttr": "敏捷和感知",
      "spellType": "无施法",
      "hitDie": "D8",
      "saveProf": "力量与敏捷",
      "skillProf": "选择2项：特技、运动、历史、洞悉、宗教、隐匿",
      "weaponProf": "简易与具有轻型词条的军用武器",
      "toolProf": "选择1种工匠工具或乐器（见第六章）",
      "armorProf": "无",
      "equip": "选择A或B：（A）矛，5把匕首，你在工具熟练中所选择的工匠工具或乐器，探索套组以及11GP；或者（B）50GP 武僧用严格的战斗训练与精神修行究天人之际，通己身之变。不同的武僧会给这股力量赋予不同的概念，或吐纳，或内功，或阳气，或灵明，或真我。无论是打出惊世神功，或是显于灵犀一动，这种力量都是武僧威能的来源。 武僧们积蓄和引导这种力量，创造出诸般非凡乃至超自然的效应。无论是用徒手或兵刃，他们的力量和速度都是同等惊世骇俗。凭着这股奇能，无论什么器物到了他们手中，都能化作取胜的法宝。 许多武僧发现，远离世俗的苦行生活有助于他们肉体与精神的修行。也同样有许多武僧认为投身红尘俗世更有助于修炼出心境与定力。 因此武僧们通常会把冒险看作是一种对身心的淬炼。他们所求的是比杀死怪物与获得宝藏更崇高的道；他们的身体就是克敌制胜的最上妙法。",
      "subclassCat": "命流武者、四象武者、散打武者、暗影武者",
      "intro": "武僧用严格的战斗训练与精神修行究天人之际，通己身之变。不同的武僧会给这股力量赋予不同的概念，或吐纳，或内功，或阳气，或灵明，或真我。无论是打出惊世神功，或是显于灵犀一动，这种力量都是武僧威能的来源。\n武僧们积蓄和引导这种力量，创造出诸般非凡乃至超自然的效应。无论是用徒手或兵刃，他们的力量和速度都是同等惊世骇俗。凭着这股奇能，无论什么器物到了他们手中，都能化作取胜的法宝。\n许多武僧发现，远离世俗的苦行生活有助于他们肉体与精神的修行。也同样有许多武僧认为投身红尘俗世更有助于修炼出心境与定力。\n因此武僧们通常会把冒险看作是一种对身心的淬炼。他们所求的是比杀死怪物与获得宝藏更崇高的道；他们的身体就是克敌制胜的最上妙法。",
      "subclasses": [
        {
          "name": "命流武者",
          "nameEn": "Warrior of Mercy",
          "category": "子职",
          "traits": "夺命之手 Hand of Harm、予命之手 Hand of Healing、操命本事 Implements of Mercy、生死之触 Physician's Touch、生杀予夺 Flurry of Healing and Harm、命极之手 Hand of Ultimate Mercy",
          "desc": "Warrior of Mercy 掌执命流 命流武者操弄着他人的命流之力。"
        },
        {
          "name": "四象武者",
          "nameEn": "Warrior of the Elements",
          "category": "子职",
          "traits": "元素同调 Elemental Attunement、掌控元素 Manipulate Elements、元素爆破拳 Elemental Burst、四象遁术 Stride of the Elements、四象神通 Elemental Epitome",
          "desc": "Warrior of the Elements 身起四象 四象武者挥洒着来自元素位面的力量。"
        },
        {
          "name": "散打武者",
          "nameEn": "Warrior of the Open Hand",
          "category": "子职",
          "traits": "散打技巧 Open Hand Technique、混元体 Wholeness of Body、流星步 Fleet Step、渗透劲 Quivering Palm",
          "desc": "Warrior of the Open Hand 散打随心 散打武者是徒手战斗的大师，他们学习了推离和绊摔的技艺妨敌，并用内力保护自己免受伤害。"
        },
        {
          "name": "暗影武者",
          "nameEn": "Warrior of Shadow",
          "category": "子职",
          "traits": "暗影技艺 Shadow Arts、暗影步 Shadow Step、无影步 Improved Shadow Step、幽影斗篷 Cloak of Shadows",
          "desc": "Warrior of Shadow 暗影藏形 暗影武者习练隐匿与遁术，引导，驾驭来自堕影冥界的力量。"
        }
      ],
      "casting": {
        "canCast": false,
        "type": "无施法",
        "changeRule": "不具备本职施法特性，无已知法术或准备法术。",
        "cantripRule": "—"
      }
    },
    {
      "name": "圣武士",
      "nameEn": "Paladin",
      "role": "献身发愿的无私勇者",
      "primaryAttr": "力量和魅力",
      "spellType": "长休换法",
      "hitDie": "D10",
      "saveProf": "感知与魅力",
      "skillProf": "选择2项：运动、洞悉、威吓、医疗、游说、宗教",
      "weaponProf": "简易和军用武器 护甲受训Armor Training ｜轻甲、中甲、重甲和盾牌 起始装备Starting Equipment ｜选择A或B：（A）链甲，盾牌，长剑，6杆标枪，圣徽，祭司套组以及9GP；或者（B）150GP 圣武士们在各自的誓言下团结一致，对抗毁灭和腐化的力量。他们也许是在神坛前由祭司见证宣誓，或在林中圣地向自然精魄许下承诺，又或是面临绝望与灾难却只有死者见证下立约，所有这些圣武士誓言都是极强的契约。而正是誓言的伟力才让一名虔诚的战士化作身负祝福的勇者。 圣武士经年累月苦练战技，并精通各种武器与护甲。即便如此，其行使的魔法力量还要更甚于其武艺。他们以之治疗伤患，斩杀妄邪，守护清白者和所有为公义而战的同伴。 圣武士的存在本身即决定了其为冒险而生，圣武士们在一线对抗毁灭的身影遍布多元宇宙。如果说军伍之中能够找到的战士寥寥可数，那么能够受到感召的圣武士更是凤毛麟角。而这些勇士们受到感召时，都会义无反顾地放弃所拥有的身份地位，并加入对抗邪恶的战斗中。",
      "toolProf": "—",
      "armorProf": "轻甲、中甲、重甲和盾牌",
      "equip": "选择A或B：（A）链甲，盾牌，长剑，6杆标枪，圣徽，祭司套组以及9GP；或者（B）150GP 圣武士们在各自的誓言下团结一致，对抗毁灭和腐化的力量。他们也许是在神坛前由祭司见证宣誓，或在林中圣地向自然精魄许下承诺，又或是面临绝望与灾难却只有死者见证下立约，所有这些圣武士誓言都是极强的契约。而正是誓言的伟力才让一名虔诚的战士化作身负祝福的勇者。 圣武士经年累月苦练战技，并精通各种武器与护甲。即便如此，其行使的魔法力量还要更甚于其武艺。他们以之治疗伤患，斩杀妄邪，守护清白者和所有为公义而战的同伴。 圣武士的存在本身即决定了其为冒险而生，圣武士们在一线对抗毁灭的身影遍布多元宇宙。如果说军伍之中能够找到的战士寥寥可数，那么能够受到感召的圣武士更是凤毛麟角。而这些勇士们受到感召时，都会义无反顾地放弃所拥有的身份地位，并加入对抗邪恶的战斗中。",
      "subclassCat": "古贤之誓、复仇之誓、奉献之誓、荣耀之誓",
      "intro": "圣武士们在各自的誓言下团结一致，对抗毁灭和腐化的力量。他们也许是在神坛前由祭司见证宣誓，或在林中圣地向自然精魄许下承诺，又或是面临绝望与灾难却只有死者见证下立约，所有这些圣武士誓言都是极强的契约。而正是誓言的伟力才让一名虔诚的战士化作身负祝福的勇者。\n圣武士经年累月苦练战技，并精通各种武器与护甲。即便如此，其行使的魔法力量还要更甚于其武艺。他们以之治疗伤患，斩杀妄邪，守护清白者和所有为公义而战的同伴。\n圣武士的存在本身即决定了其为冒险而生，圣武士们在一线对抗毁灭的身影遍布多元宇宙。如果说军伍之中能够找到的战士寥寥可数，那么能够受到感召的圣武士更是凤毛麟角。而这些勇士们受到感召时，都会义无反顾地放弃所拥有的身份地位，并加入对抗邪恶的战斗中。",
      "subclasses": [
        {
          "name": "古贤之誓",
          "nameEn": "Oath of the Ancients",
          "category": "子职",
          "traits": "自然之怒 Nature's Wrath、古贤之誓法术 Oath of the Ancients Spells、守御灵光 Aura of Warding、不灭哨卫 Undying Sentinel、上古斗士 Elder Champion",
          "desc": "Oath of the Ancients 护生驱暗济世界 古贤之誓存在的时间与最初的精灵一族的历史相仿。"
        },
        {
          "name": "复仇之誓",
          "nameEn": "Oath of Vengeance",
          "category": "子职",
          "traits": "复仇之誓法术 Oath of Vengeance Spells、仇敌誓言 Vow of Enmity、坚韧复仇 Relentless Avenger、复仇之魂 Soul of Vengeance、复仇天使 Avenging Angel",
          "desc": "Oath of Vengeance 铁面无情伏妖魔 复仇之誓，是立誓惩戒那些严重罪行的庄严承诺。"
        },
        {
          "name": "奉献之誓",
          "nameEn": "Oath of Devotion",
          "category": "子职",
          "traits": "奉献之誓法术 Oath of Devotion Spells、圣洁武器 Sacred Weapon、奉献灵光 Aura of Devotion、卫护斩 Smite of Protection、至圣光轮 Holy Nimbus",
          "desc": "Oath of Devotion 当仁不让知行正 奉献之誓让圣武士和正义与秩序的崇高理念连为一体。"
        },
        {
          "name": "荣耀之誓",
          "nameEn": "Oath of Glory",
          "category": "子职",
          "traits": "鼓舞斩 Inspiring Smite、荣耀之誓法术 Oath of Glory Spells、绝伦健将 Peerless Athlete、迅捷灵光 Aura of Alacrity、辉煌防御 Glorious Defense、现世传说 Living Legend",
          "desc": "Oath of Glory 砥身励行蜚声英 对荣耀宣誓的圣武士坚信他们将与同伴命中注定将一起达成英勇的伟业。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "长休换法",
        "changeRule": "准备法术：每次完成长休，可将准备列表上的一道或多道法术替换为职业法术表中的法术（法师限法术书内法术）；准备数量随等级提升。",
        "cantripRule": "每当你获得一个圣武士等级时，你都能从这些戏法中选择其一替换为另一道你所选择的牧师戏法。"
      }
    },
    {
      "name": "游侠",
      "nameEn": "Ranger",
      "role": "充盈着原初魔法的漫游武者",
      "primaryAttr": "敏捷和感知",
      "spellType": "长休换法",
      "hitDie": "D10",
      "saveProf": "力量与敏捷",
      "skillProf": "选择3项：驯兽、运动、洞悉、调查、自然、察觉、隐匿、求生",
      "weaponProf": "简易和军用武器 护甲受训Armor Training ｜轻甲、中甲和盾牌 起始装备Starting Equipment ｜选择A或B：（A）镶钉皮甲，弯刀，短剑，长弓，20支箭矢，箭袋，德鲁伊法器（槲寄生枝条），探索套组以及7GP；或者（B）150GP 无论身处人迹罕至的森林，亦或是广袤无垠的平原，游侠们远离着城市的喧嚣，日复一日地守望着荒野。他们如猎食猛兽般追踪猎物，隐匿于灌木乱石之间，悄步于荒野之上。 凭借自己与自然的深厚联系，游侠们也能自由地驾驭荒野中的原初伟力。他们磨炼着自己的魔法与技艺，只为保护这个世界免受怪物与暴君的肆虐",
      "toolProf": "—",
      "armorProf": "轻甲、中甲和盾牌",
      "equip": "选择A或B：（A）镶钉皮甲，弯刀，短剑，长弓，20支箭矢，箭袋，德鲁伊法器（槲寄生枝条），探索套组以及7GP；或者（B）150GP 无论身处人迹罕至的森林，亦或是广袤无垠的平原，游侠们远离着城市的喧嚣，日复一日地守望着荒野。他们如猎食猛兽般追踪猎物，隐匿于灌木乱石之间，悄步于荒野之上。 凭借自己与自然的深厚联系，游侠们也能自由地驾驭荒野中的原初伟力。他们磨炼着自己的魔法与技艺，只为保护这个世界免受怪物与暴君的肆虐",
      "subclassCat": "妖精漫游者、幽域追猎者、猎人、驯兽师",
      "intro": "无论身处人迹罕至的森林，亦或是广袤无垠的平原，游侠们远离着城市的喧嚣，日复一日地守望着荒野。他们如猎食猛兽般追踪猎物，隐匿于灌木乱石之间，悄步于荒野之上。\n凭借自己与自然的深厚联系，游侠们也能自由地驾驭荒野中的原初伟力。他们磨炼着自己的魔法与技艺，只为保护这个世界免受怪物与暴君的肆虐",
      "subclasses": [
        {
          "name": "妖精漫游者",
          "nameEn": "Fey Wanderer",
          "category": "子职",
          "traits": "哀惧灵袭 Dreadful Strikes、妖精漫游者魔法 Fey Wanderer Magic、妖冶娴都 Otherworldly Glamour、妖思魅缕 Beguiling Twist、精宸所与 Fey Reinforcements、雾行漫游 Misty Wanderer",
          "desc": "Fey Wanderer 驾驭妖精的哀与乐 或来自一位至高妖精的恩惠，或是在妖精荒野中的一次奇遇，你的身侧因那次奇遇而有妖精的魔力缠绕。"
        },
        {
          "name": "幽域追猎者",
          "nameEn": "Gloom Stalker",
          "category": "子职",
          "traits": "恐惧伏击 Dread Ambusher、幽域追猎者魔法 Gloom Stalker Magic、阴影视野 Umbral Sight、钢铁意志 Iron Mind、追猎如风 Stalker's Flurry、如影随行 Shadowy Dodge",
          "desc": "Gloom Stalker 利用阴影魔法制敌 幽域追猎者们以至暗之地为家，驾驭着来自堕影冥界的魔法与潜伏在黑暗中的敌人作战。"
        },
        {
          "name": "猎人",
          "nameEn": "Hunter",
          "category": "子职",
          "traits": "猎人学识 Hunter's Lore、猎杀技艺 Hunter's Prey、防守战术 Defensive Tactics、高阶猎杀技艺 Superior Hunter's Prey、高阶防守战术 Superior Hunter's Defense",
          "desc": "Hunter 保护自然与人民免于毁灭 你追逐猎物直到天涯海角，运用你的猎人的本领去保护自然与人民，使其不受灾祸的毁灭。"
        },
        {
          "name": "驯兽师",
          "nameEn": "Beast Master",
          "category": "子职",
          "traits": "原初行侣 Primal Companion、特效训练 Exceptional Training、兽性狂怒 Bestial Fury、法术共享 Share Spells",
          "desc": "Beast Master 与原始野兽结缘 驯兽师，他们同这片大地有着深刻的共鸣，挥舞着原初魔法与超自然野兽形成了神秘的联系。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "长休换法",
        "changeRule": "准备法术：每次完成长休，可将准备列表上的一道或多道法术替换为职业法术表中的法术（法师限法术书内法术）；准备数量随等级提升。",
        "cantripRule": "每当你获得一个游侠等级时，你都能从这些戏法中选择其一替换为另一道你所选择的德鲁伊戏法。"
      }
    },
    {
      "name": "游荡者",
      "nameEn": "Rogue",
      "role": "专精于潜行与诡计的灵巧大师",
      "primaryAttr": "敏捷",
      "spellType": "无施法",
      "hitDie": "D8",
      "saveProf": "敏捷与智力",
      "skillProf": "选择4项：特技、运动、欺瞒、洞悉、威吓、调查、察觉、游说、巧手、隐匿",
      "weaponProf": "简易武器和具有灵巧或轻型词条的军用武器 护甲受训Armor Training ｜轻甲",
      "toolProf": "盗贼工具 起始装备Starting Equipment ｜ 选择A或B：（A）皮甲，2把匕首，短剑，短弓，20支箭矢，箭袋，盗贼工具，窃贼套组以及8GP；或者（B）100GP 游荡者依靠潜行与诡计来精准打击敌人的弱点，以在任何情况下都能取得上风。他们面对任何问题都能轻松找到应对措施。甚至一些游荡者会学习各类魔法伎俩来补充自己的其他能力。很多游荡者潜心于潜行与欺诈的技艺，而也有一些则更愿意精修例如攀爬、开锁、寻找和解除陷阱等探索地城的本领。 战斗中，游荡者更喜欢用迅捷而不易察觉的方式袭击敌人，而不是仅依靠纯粹的蛮力。比起乱打一气把敌人打到筋疲力尽，他们更喜欢依靠一次精准的攻击来一招制敌。 有些游荡者以犯罪起家，而另一些利用自己的狡黠去打击犯罪。但不管一个游荡者与法律的关系究竟如何，没有哪个普通罪犯或执法者能够与那些最伟大的游荡者们的精妙才华相提并论。",
      "armorProf": "轻甲 工具熟练Tool Proficiencies ｜盗贼工具",
      "equip": "选择A或B：（A）皮甲，2把匕首，短剑，短弓，20支箭矢，箭袋，盗贼工具，窃贼套组以及8GP；或者（B）100GP 游荡者依靠潜行与诡计来精准打击敌人的弱点，以在任何情况下都能取得上风。他们面对任何问题都能轻松找到应对措施。甚至一些游荡者会学习各类魔法伎俩来补充自己的其他能力。很多游荡者潜心于潜行与欺诈的技艺，而也有一些则更愿意精修例如攀爬、开锁、寻找和解除陷阱等探索地城的本领。 战斗中，游荡者更喜欢用迅捷而不易察觉的方式袭击敌人，而不是仅依靠纯粹的蛮力。比起乱打一气把敌人打到筋疲力尽，他们更喜欢依靠一次精准的攻击来一招制敌。 有些游荡者以犯罪起家，而另一些利用自己的狡黠去打击犯罪。但不管一个游荡者与法律的关系究竟如何，没有哪个普通罪犯或执法者能够与那些最伟大的游荡者们的精妙才华相提并论。",
      "subclassCat": "刺客、盗贼、诡术师、魂刃",
      "intro": "游荡者依靠潜行与诡计来精准打击敌人的弱点，以在任何情况下都能取得上风。他们面对任何问题都能轻松找到应对措施。甚至一些游荡者会学习各类魔法伎俩来补充自己的其他能力。很多游荡者潜心于潜行与欺诈的技艺，而也有一些则更愿意精修例如攀爬、开锁、寻找和解除陷阱等探索地城的本领。\n战斗中，游荡者更喜欢用迅捷而不易察觉的方式袭击敌人，而不是仅依靠纯粹的蛮力。比起乱打一气把敌人打到筋疲力尽，他们更喜欢依靠一次精准的攻击来一招制敌。\n有些游荡者以犯罪起家，而另一些利用自己的狡黠去打击犯罪。但不管一个游荡者与法律的关系究竟如何，没有哪个普通罪犯或执法者能够与那些最伟大的游荡者们的精妙才华相提并论。",
      "subclasses": [
        {
          "name": "刺客",
          "nameEn": "Assassin",
          "category": "子职",
          "traits": "暗杀 Assassinate、刺客工具 Assassin's Tools、专业渗透 Infiltration Expertise、淬毒武器 Envenom Weapons、致命袭杀 Death Strike",
          "desc": "Assassin 践行死亡的不法技艺 刺客专注于利用潜行、毒药和伪装来干净利落地歼灭敌人。"
        },
        {
          "name": "盗贼",
          "nameEn": "Thief",
          "category": "子职",
          "traits": "快手 Fast Hands、梁上君子 Second-Story Work、极效潜行 Supreme Sneak、使用魔法装置 Use Magic Device、窃盗本能 Thief's Reflexes",
          "desc": "Thief 追秘猎宝的经典冒险家 飞贼、宝藏猎人、探险家，你是一切经典冒险者形象的缩影。"
        },
        {
          "name": "诡术师",
          "nameEn": "Arcane Trickster",
          "category": "子职",
          "traits": "施法 Spellcasting、法师之手诈术 Mage Hand Legerdemain、诡术伏击 Magical Ambush、万能诡术 Versatile Trickster、法术窃贼 Spell Thief",
          "desc": "Arcane Trickster 利用奥术魔法强化潜行 有些游荡者会通过法术来进一步提高自己早已炉火纯青的潜行技艺，并学习各类魔法花招来辅助自己的行当。"
        },
        {
          "name": "魂刃",
          "nameEn": "Soulknife",
          "category": "子职",
          "traits": "灵能力量 Psionic Power、念刃 Psychic Blades、灵魂之刃 Soul Blades、灵能面纱 Psychic Veil、撕裂心智 Rend Mind",
          "desc": "Soulknife 以念为刃屠戮敌手 魂刃杀手们将意念化作刺杀敌人们的武器，割裂那些阻碍他们的物理和心灵障碍。"
        }
      ],
      "casting": {
        "canCast": false,
        "type": "无施法",
        "changeRule": "不具备本职施法特性，无已知法术或准备法术。",
        "cantripRule": "—"
      }
    },
    {
      "name": "术士",
      "nameEn": "Sorcerer",
      "role": "充盈天生魔法的耀眼魔法师",
      "primaryAttr": "魅力",
      "spellType": "升级换法",
      "hitDie": "D6",
      "saveProf": "体质与魅力",
      "skillProf": "选择2项：奥秘、欺瞒、洞悉、威吓、游说、宗教",
      "weaponProf": "简易武器 护甲受训Armor Training ｜无 起始装备Starting Equipment ｜选择A或B：（A）矛，2把匕首，奥术法器（水晶），地城套组以及28 GP；或者（B）50GP 术士操纵着已经深深刻入他们存在之中的天生法术。一些术士不知道自己力量的起源，另一些则将自己的力量与家族或个人遇到的奇异事件关联起来。巨龙的恩赐，婴儿出生时在场的树精，抑或晴空万里时被闪电劈中，都可能激活术士的天赋。神祇的赠礼，暴露于其他位面的奇异魔法之下，或是朝着现实原理的一瞥，亦可使术士成为术士。无论术士的起源如何，它都会在术士身上留下不可磨灭的印记——一股可传承千秋万代的汹涌魔力。 术士不研究魔法，翻腾的原始魔力是他们与生俱来的一部分。术士需要掌握的必要能力就是学习如何掌控和引导自己的天生魔法，使其有机会发现全新而令人惊异的魔力放出方式。随着术士逐渐精于控制他们的天生魔法，他们自身也与其本源更加协调，发展出与其力量之源相称的独特威能。 术士非常稀少。一些家族每一代只会出现正好一名术士，但更多时候，术法之才的现世只是偶然。拥有此种魔力的人会很快发现它一点都不安稳——术士的魔法在渴求着释放。",
      "toolProf": "—",
      "armorProf": "无",
      "equip": "选择A或B：（A）矛，2把匕首，奥术法器（水晶），地城套组以及28 GP；或者（B）50GP 术士操纵着已经深深刻入他们存在之中的天生法术。一些术士不知道自己力量的起源，另一些则将自己的力量与家族或个人遇到的奇异事件关联起来。巨龙的恩赐，婴儿出生时在场的树精，抑或晴空万里时被闪电劈中，都可能激活术士的天赋。神祇的赠礼，暴露于其他位面的奇异魔法之下，或是朝着现实原理的一瞥，亦可使术士成为术士。无论术士的起源如何，它都会在术士身上留下不可磨灭的印记——一股可传承千秋万代的汹涌魔力。 术士不研究魔法，翻腾的原始魔力是他们与生俱来的一部分。术士需要掌握的必要能力就是学习如何掌控和引导自己的天生魔法，使其有机会发现全新而令人惊异的魔力放出方式。随着术士逐渐精于控制他们的天生魔法，他们自身也与其本源更加协调，发展出与其力量之源相称的独特威能。 术士非常稀少。一些家族每一代只会出现正好一名术士，但更多时候，术法之才的现世只是偶然。拥有此种魔力的人会很快发现它一点都不安稳——术士的魔法在渴求着释放。",
      "subclassCat": "时械术法、狂野术法、畸变术法、龙族术法",
      "intro": "术士操纵着已经深深刻入他们存在之中的天生法术。一些术士不知道自己力量的起源，另一些则将自己的力量与家族或个人遇到的奇异事件关联起来。巨龙的恩赐，婴儿出生时在场的树精，抑或晴空万里时被闪电劈中，都可能激活术士的天赋。神祇的赠礼，暴露于其他位面的奇异魔法之下，或是朝着现实原理的一瞥，亦可使术士成为术士。无论术士的起源如何，它都会在术士身上留下不可磨灭的印记——一股可传承千秋万代的汹涌魔力。\n术士不研究魔法，翻腾的原始魔力是他们与生俱来的一部分。术士需要掌握的必要能力就是学习如何掌控和引导自己的天生魔法，使其有机会发现全新而令人惊异的魔力放出方式。随着术士逐渐精于控制他们的天生魔法，他们自身也与其本源更加协调，发展出与其力量之源相称的独特威能。\n术士非常稀少。一些家族每一代只会出现正好一名术士，但更多时候，术法之才的现世只是偶然。拥有此种魔力的人会很快发现它一点都不安稳——术士的魔法在渴求着释放。",
      "subclasses": [
        {
          "name": "时械术法",
          "nameEn": "Clockwork Sorcery",
          "category": "子职",
          "traits": "时械法术 Clockwork Spells、归复平衡 Restore Balance、律令之壁 Bastion of Law、序列意识 Trance of Order、时械矩阵 Clockwork Cavalcade",
          "desc": "Clockwork Sorcery 引导寰宇的秩序之力 一股源自宇宙本身的秩序力量，从机械境或其他与之类似的钟表般高效的存在位面之中产生，并扩散到你的灵魂之中，使你充满了魔力。"
        },
        {
          "name": "狂野术法",
          "nameEn": "Wild Magic Sorcery",
          "category": "子职",
          "traits": "狂野魔法浪涌 Wild Magic Surge、混乱之潮 Tide of Chaos、扭曲幸运 Bend Luck、受控混沌 Controlled Chaos、驯服浪涌 Tamed Surge",
          "desc": "Wild Magic Sorcery 释放混沌魔力 你的天生魔法来源于创生秩序之下的混沌。"
        },
        {
          "name": "畸变术法",
          "nameEn": "Aberrant Sorcery",
          "category": "子职",
          "traits": "灵能法术 Psionic Spells、传心谈话 Telepathic Speech、灵能术法 Psionic Sorcery、心灵防御 Psychic Defenses、血肉启示 Revelation in Flesh、扭曲内爆 Warping Implosion",
          "desc": "Aberrant Sorcery 操弄非自然的灵能力量 某种异界的影响曾经用它的卷须将你的意识缠绕裹拢，给予了你灵能之力。"
        },
        {
          "name": "超魔法选项",
          "nameEn": "Metamagic Options",
          "category": "额外选项",
          "traits": "",
          "desc": "Metamagic Options 你的超魔法特性可以选择以下的选项。"
        },
        {
          "name": "龙族术法",
          "nameEn": "Draconic Sorcery",
          "category": "子职",
          "traits": "龙族体魄 Draconic Resilience、龙族法术 Draconic Spells、元素亲和 Elemental Affinity、龙翼 Dragon Wings、龙族伙伴 Dragon Companion",
          "desc": "Draconic Sorcery 吐纳巨龙魔法 你的天生魔法来自于巨龙的赠礼。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "升级换法",
        "changeRule": "准备法术（升级换法）：虽记为准备法术，但替换时机是每获得一个本职等级，不能通过长休重备；准备数量随等级提升。",
        "cantripRule": "每当你获得一个术士等级时，你都能将通过此特性知晓的其中一个戏法替换为另一个你所选择的术士戏法。"
      }
    },
    {
      "name": "魔契师",
      "nameEn": "Warlock",
      "role": "自异界魔契中汲取力量的玄秘学者",
      "primaryAttr": "魅力",
      "spellType": "升级换法",
      "hitDie": "D8",
      "saveProf": "感知与魅力",
      "skillProf": "选择2项：奥秘、欺瞒、历史、威吓、调查、自然或宗教",
      "weaponProf": "简易武器 护甲受训Armor Training ｜轻甲 起始装备Starting Equipment ｜选择A或B：（A）皮甲，镰刀，2把匕首，奥术法器（法球），书（隐秘学识），学者套组以及15GP；或者（B）100GP 魔契师追寻那些隐于多元宇宙结构之中的知识。钻研能够召出异界存在之力的禁忌祈唤、或是寻找能够感知到如此存在之力量的特殊地点，是魔契师们开启研习魔法力量的主要途径。之后，他们很快就会尝试同某个强大的宗主签下具有约束力的契约。魔契师们会从诸如天使、至高妖精、恶魔、魔鬼、鬼婆、或来自遥远国度的异界实体等类似存在那里收集远古的知识，并利用这些奥术秘密来增进自己的力量。 大多数魔契师将自己的宗主视为一种资源，一种获取魔法力量的渠道。但也有一些魔契师会仰慕、崇敬甚至爱上其宗主；另一些则不情愿地为宗主服务；甚至还有些魔契师会在驭使宗主所赐之力的同时，致力于反抗其宗主。 一旦契约达成，魔契师对知识和力量的渴望便不再是仅靠学习就能满足的了。大多数魔契师都会进一步投身于对更强大的力量与更深奥的知识的追求之中，使魔契师们最终踏上冒险的道路。",
      "toolProf": "—",
      "armorProf": "轻甲",
      "equip": "选择A或B：（A）皮甲，镰刀，2把匕首，奥术法器（法球），书（隐秘学识），学者套组以及15GP；或者（B）100GP 魔契师追寻那些隐于多元宇宙结构之中的知识。钻研能够召出异界存在之力的禁忌祈唤、或是寻找能够感知到如此存在之力量的特殊地点，是魔契师们开启研习魔法力量的主要途径。之后，他们很快就会尝试同某个强大的宗主签下具有约束力的契约。魔契师们会从诸如天使、至高妖精、恶魔、魔鬼、鬼婆、或来自遥远国度的异界实体等类似存在那里收集远古的知识，并利用这些奥术秘密来增进自己的力量。 大多数魔契师将自己的宗主视为一种资源，一种获取魔法力量的渠道。但也有一些魔契师会仰慕、崇敬甚至爱上其宗主；另一些则不情愿地为宗主服务；甚至还有些魔契师会在驭使宗主所赐之力的同时，致力于反抗其宗主。 一旦契约达成，魔契师对知识和力量的渴望便不再是仅靠学习就能满足的了。大多数魔契师都会进一步投身于对更强大的力量与更深奥的知识的追求之中，使魔契师们最终踏上冒险的道路。",
      "subclassCat": "天界宗主、旧日支配者宗主、至高妖精宗主、邪魔宗主",
      "intro": "魔契师追寻那些隐于多元宇宙结构之中的知识。钻研能够召出异界存在之力的禁忌祈唤、或是寻找能够感知到如此存在之力量的特殊地点，是魔契师们开启研习魔法力量的主要途径。之后，他们很快就会尝试同某个强大的宗主签下具有约束力的契约。魔契师们会从诸如天使、至高妖精、恶魔、魔鬼、鬼婆、或来自遥远国度的异界实体等类似存在那里收集远古的知识，并利用这些奥术秘密来增进自己的力量。\n大多数魔契师将自己的宗主视为一种资源，一种获取魔法力量的渠道。但也有一些魔契师会仰慕、崇敬甚至爱上其宗主；另一些则不情愿地为宗主服务；甚至还有些魔契师会在驭使宗主所赐之力的同时，致力于反抗其宗主。\n一旦契约达成，魔契师对知识和力量的渴望便不再是仅靠学习就能满足的了。大多数魔契师都会进一步投身于对更强大的力量与更深奥的知识的追求之中，使魔契师们最终踏上冒险的道路。",
      "subclasses": [
        {
          "name": "天界宗主",
          "nameEn": "Celestial Patron",
          "category": "子职",
          "traits": "天界法术 Celestial Spells、治愈之光 Healing Light、光耀之魂 Radiant Soul、天界韧性 Celestial Resilience、灼光复仇 Searing Vengeance",
          "desc": "Celestial Patron 呼唤天堂诸界之伟力 你的契约从众上层位面，极乐永驻之地处取得力量。"
        },
        {
          "name": "旧日支配者宗主",
          "nameEn": "Great Old One Patron",
          "category": "子职",
          "traits": "旧日支配者法术 Great Old One Spells、唤醒心灵 Awakened Mind、心灵法术 Psychic Spells、锐眼斗士 Clairvoyant Combatant、骇异恶咒 Eldritch Hex、思维之盾 Thought Shield、创造奴仆 Create Thrall",
          "desc": "Great Old One Patron 洞见不可名状的存在与知识 当你选择此子职时，你可能缚身遥远国度中的不可名状之存在，或是只在传说中出现过的失落古神——诸如受缚之神萨瑞兹顿 Thatizdun, the Chained God；归来者扎贡 Zargon, the Returner；乌黯之饥渴哈达 Hadar, the Dark Hunger；或是伟大克苏鲁 Great Cthulhu。"
        },
        {
          "name": "至高妖精宗主",
          "nameEn": "Archfey Patron",
          "category": "子职",
          "traits": "至高妖精法术 Archfey Spells、妖精步伐 Steps of the Fey、雾遁 Misty Escape、斗转星移 Beguiling Defenses、醉心魔法 Bewitching Magic",
          "desc": "Archfey Patron 与喜怒无常的妖精交易 你的契约从妖精荒野，神秘的妖精国度处取得力量。"
        },
        {
          "name": "邪魔宗主",
          "nameEn": "Fiend Patron",
          "category": "子职",
          "traits": "邪魔法术 Fiend Spells、黑暗赐福 Dark One's Blessing、黑暗强运 Dark One's Own Luck、邪魔体魄 Fiendish Resilience、直坠噩梦 Hurl Through Hell",
          "desc": "Fiend Patron 与下层位面之物签订契约 你的契约从众下层位面——诸类邪魔之乡那里取得力量。"
        },
        {
          "name": "魔能祈唤选项",
          "nameEn": "Eldritch Invocation Options",
          "category": "额外选项",
          "traits": "",
          "desc": "Eldritch Invocation Options 以下是你魔能祈唤特性的选项，依首字母顺序排列： （注：为方便使用，不全书内采用了要求等级-首字母排序） 幽影护甲 Armor of Shadows 你能对自身无需法术位地施展法师护甲 Mage Armor。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "升级换法",
        "changeRule": "准备法术（升级换法）：虽记为准备法术，但替换时机是每获得一个本职等级，不能通过长休重备；准备数量随等级提升。",
        "cantripRule": "每当你获得一个魔契师等级，你都能从此特性的戏法中选择其一替换为另一道你所选择的魔契师戏法。"
      }
    },
    {
      "name": "法师",
      "nameEn": "Wizard",
      "role": "学术派奥术施法者",
      "primaryAttr": "智力",
      "spellType": "长休换法",
      "hitDie": "D6",
      "saveProf": "智力与感知",
      "skillProf": "选择2项：奥秘、历史、洞悉、调查、医疗、自然、宗教",
      "weaponProf": "简易武器 护甲受训Armor Training ｜无 起始装备Starting Equipment ｜选择A或B：（A）2把匕首，奥术法器（长棍），长袍，法术书，学者套组以及5GP；或（B）55GP 法师以他们对魔法内在运作机理的详尽研究而著称。他们施展的法术既可以化为爆焰、电弧，亦可以进行微妙的欺瞒与壮丽转化。他们的魔法可以从其他存在位面咒唤怪物、预见未来、或形成防护屏障。他们最强大的法术可以将一种物质转化为另一种，从天空召来流星，抑或打开通往其他世界的大门。 大多数法师将魔法当作学术研究。他们研究魔法的理论基础，特别是诸法术学派的分类。在此基础上，像毕格比Bigby，塔莎Tasha，魔邓肯Mordenkainen和悠兰德Yolande等著名法师还发明了他们的标志性法术，这些法术至今仍在被多元宇宙各处的施法者使用。 贤者或讲师可能是法师最接近平凡的生活。其他法师则充当提供有偿服务的顾问，在军队中服役，或是致力于以犯罪与支配为生。 然而，即使是最不喜冒险的法师也会因知识的诱惑走出安全的实验室和图书馆，一头扎进失落的城市和遗迹。大多数法师相信他们古代文明的同行知晓失落于时间长河中的魔法之秘，而发现这些秘密则会解锁通往力量之路，当代的任何魔法都无法与之匹敌。",
      "toolProf": "—",
      "armorProf": "无",
      "equip": "选择A或B：（A）2把匕首，奥术法器（长棍），长袍，法术书，学者套组以及5GP；或（B）55GP 法师以他们对魔法内在运作机理的详尽研究而著称。他们施展的法术既可以化为爆焰、电弧，亦可以进行微妙的欺瞒与壮丽转化。他们的魔法可以从其他存在位面咒唤怪物、预见未来、或形成防护屏障。他们最强大的法术可以将一种物质转化为另一种，从天空召来流星，抑或打开通往其他世界的大门。 大多数法师将魔法当作学术研究。他们研究魔法的理论基础，特别是诸法术学派的分类。在此基础上，像毕格比Bigby，塔莎Tasha，魔邓肯Mordenkainen和悠兰德Yolande等著名法师还发明了他们的标志性法术，这些法术至今仍在被多元宇宙各处的施法者使用。 贤者或讲师可能是法师最接近平凡的生活。其他法师则充当提供有偿服务的顾问，在军队中服役，或是致力于以犯罪与支配为生。 然而，即使是最不喜冒险的法师也会因知识的诱惑走出安全的实验室和图书馆，一头扎进失落的城市和遗迹。大多数法师相信他们古代文明的同行知晓失落于时间长河中的魔法之秘，而发现这些秘密则会解锁通往力量之路，当代的任何魔法都无法与之匹敌。",
      "subclassCat": "塑能师、幻术师、防护师、预言师",
      "intro": "法师以他们对魔法内在运作机理的详尽研究而著称。他们施展的法术既可以化为爆焰、电弧，亦可以进行微妙的欺瞒与壮丽转化。他们的魔法可以从其他存在位面咒唤怪物、预见未来、或形成防护屏障。他们最强大的法术可以将一种物质转化为另一种，从天空召来流星，抑或打开通往其他世界的大门。\n大多数法师将魔法当作学术研究。他们研究魔法的理论基础，特别是诸法术学派的分类。在此基础上，像毕格比Bigby，塔莎Tasha，魔邓肯Mordenkainen和悠兰德Yolande等著名法师还发明了他们的标志性法术，这些法术至今仍在被多元宇宙各处的施法者使用。\n贤者或讲师可能是法师最接近平凡的生活。其他法师则充当提供有偿服务的顾问，在军队中服役，或是致力于以犯罪与支配为生。\n然而，即使是最不喜冒险的法师也会因知识的诱惑走出安全的实验室和图书馆，一头扎进失落的城市和遗迹。大多数法师相信他们古代文明的同行知晓失落于时间长河中的魔法之秘，而发现这些秘密则会解锁通往力量之路，当代的任何魔法都无法与之匹敌。",
      "subclasses": [
        {
          "name": "塑能师",
          "nameEn": "Evoker",
          "category": "子职",
          "traits": "塑能学者 Evocation Savant、强力戏法 Potent Cantrip、法术塑形 Sculpt Spells、强效塑能 Empowered Evocation、超限导能 Overchannel",
          "desc": "Evoker 创造炸裂的元素特效 你专注于研习以魔力创造威力惊人的元素力量，诸如苦寒、灼焰、惊雷、汲电和烈酸。"
        },
        {
          "name": "幻术师",
          "nameEn": "Illusionist",
          "category": "子职",
          "traits": "幻术学者 Illusion Savant、强化幻术 Improved Illusions、魅影生灵 Phantasmal Creatures、幻影化形 Illusory Self、亦真亦幻 Illusory Reality",
          "desc": "Illusionist 编织精妙的欺瞒法术 你专精于能扰乱感官、迷惑心灵的魔法，而你创造的幻象足够以假乱真。"
        },
        {
          "name": "防护师",
          "nameEn": "Abjurer",
          "category": "子职",
          "traits": "防护学者 Abjuration Savant、奥术守御 Arcane Ward、投射守御 Projected Ward、破法者 Spell Breaker、法术抗性 Spell Resistance",
          "desc": "Abjurer 保卫同伴，放逐仇敌 你对魔法的研究集中在阻挡、驱逐和保护的法术上——结束有害影响、消除邪恶影响和保护弱者。"
        },
        {
          "name": "预言师",
          "nameEn": "Diviner",
          "category": "子职",
          "traits": "预言学者 Divination Savant、预兆 Portent、专业预言 Expert Divination、天眼通 The Third Eye、高等预兆 Greater Portent",
          "desc": "Diviner 探究多元宇宙之秘 那些寻求对过去、现在和未来有更清晰了解的人会寻求预言师的建议。"
        }
      ],
      "casting": {
        "canCast": true,
        "type": "长休换法",
        "changeRule": "准备法术：每次完成长休，可将准备列表上的一道或多道法术替换为职业法术表中的法术（法师限法术书内法术）；准备数量随等级提升。",
        "cantripRule": "每当你完成一次长休时，你都能从此特性的戏法中选择其一替换为另一道你所选择的法师戏法。"
      }
    }
  ]
};
