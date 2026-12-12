/**
 * 兼职规则服务（数据来源：DND5e CHM《玩家手册·自定义选项·兼职》/《玩家手册2024·创建角色·兼职》，
 * 已整理进 data/DND2014职业特点.xlsx 与 DND2024职业特点.xlsx 的「兼职规则」工作表）
 *
 * 纯数据 + 纯函数，不依赖 wx API，可在建卡页 / 人物详细页 / Node 校验脚本中复用。
 * 结构：classes = [{ name, level, subclass }]，总等级 = 各职业等级之和。
 */

// 职业主属性（界面展示用；兼职先决请看下面的 PREREQ 表）
var PRIMARY_ATTR = {
  '野蛮人': '力量', '吟游诗人': '魅力', '牧师': '感知', '德鲁伊': '感知',
  '战士': '力量或敏捷', '武僧': '敏捷与感知', '圣武士': '力量与魅力', '游侠': '敏捷与感知',
  '游荡者': '敏捷', '术士': '魅力', '魔契师': '魅力', '魔契师（邪术师）': '魅力', '法师': '智力',
  '奇械师': '智力'
}

/**
 * 兼职先决条件（2014 PHB「兼职先决条件」表 / 2024 XPHB「先决」）。
 * 两版门槛一致：新职业与现有职业的主要属性均需 ≥13。
 *   kind: 'all' = 表内属性全部达标（且）   'any' = 满足其一即可（或）
 *   list: [属性 key, 门槛]
 * 只有一个职业（战士）是「或」，其余要么单项、要么两项「且」。
 */
var PREREQ = {
  '野蛮人': { kind: 'all', list: [['str', 13]] },              // 力量 13
  '吟游诗人': { kind: 'all', list: [['cha', 13]] },            // 魅力 13
  '牧师': { kind: 'all', list: [['wis', 13]] },                // 感知 13
  '德鲁伊': { kind: 'all', list: [['wis', 13]] },              // 感知 13
  '战士': { kind: 'any', list: [['str', 13], ['dex', 13]] },   // 力量 13 或 敏捷 13
  '武僧': { kind: 'all', list: [['dex', 13], ['wis', 13]] },   // 敏捷 13 且 感知 13
  '圣武士': { kind: 'all', list: [['str', 13], ['cha', 13]] }, // 力量 13 且 魅力 13
  '游侠': { kind: 'all', list: [['dex', 13], ['wis', 13]] },   // 敏捷 13 且 感知 13
  '游荡者': { kind: 'all', list: [['dex', 13]] },              // 敏捷 13
  '术士': { kind: 'all', list: [['cha', 13]] },                // 魅力 13
  '魔契师': { kind: 'all', list: [['cha', 13]] },              // 魅力 13
  '魔契师（邪术师）': { kind: 'all', list: [['cha', 13]] },    // 魅力 13
  '法师': { kind: 'all', list: [['int', 13]] },                // 智力 13
  '奇械师': { kind: 'all', list: [['int', 13]] }               // 智力 13（TCE）
}

// 兼容旧命名（早期导出）
var PREREQ_2014 = PREREQ

// 兼职熟练项表（2014 版 PHB 表；2024 版改在各职业描述中给出，此处沿用同一表作为速查）
var MULTICLASS_PROF = {
  '野蛮人': '盾牌、简易武器、军用武器',
  '吟游诗人': '轻甲、一项自选技能、一种自选乐器',
  '牧师': '轻甲、中甲、盾牌',
  '德鲁伊': '轻甲、中甲、盾牌（不使用铁质护甲或盾牌）',
  '战士': '轻甲、中甲、盾牌、简易武器、军用武器',
  '武僧': '简易武器、短剑',
  '圣武士': '轻甲、中甲、盾牌、简易武器、军用武器',
  '游侠': '轻甲、中甲、盾牌、简易武器、军用武器、该职业技能熟练项择一',
  '游荡者': '轻甲、该职业技能熟练项择一、盗贼工具',
  '术士': '无',
  '魔契师': '轻甲、简易武器',
  '魔契师（邪术师）': '轻甲、简易武器',
  '法师': '无'
}

// 施法职业分类
var FULL_CASTERS = { '吟游诗人': true, '牧师': true, '德鲁伊': true, '术士': true, '法师': true }
var HALF_CASTERS = { '圣武士': true, '游侠': true, '奇械师': true }
var PACT_CASTERS = { '魔契师': true, '魔契师（邪术师）': true }
// 对外暴露（供建卡页筛选法表职业）
var FULL_CASTER_SET = FULL_CASTERS
var HALF_CASTER_SET = HALF_CASTERS

// 兼职施法者法术位表：索引 = 施法等级 1..20，值 = [1环..9环]
var SLOT_TABLE = [
  [2, 0, 0, 0, 0, 0, 0, 0, 0], // 1
  [3, 0, 0, 0, 0, 0, 0, 0, 0], // 2
  [4, 2, 0, 0, 0, 0, 0, 0, 0], // 3
  [4, 3, 0, 0, 0, 0, 0, 0, 0], // 4
  [4, 3, 2, 0, 0, 0, 0, 0, 0], // 5
  [4, 3, 3, 0, 0, 0, 0, 0, 0], // 6
  [4, 3, 3, 1, 0, 0, 0, 0, 0], // 7
  [4, 3, 3, 2, 0, 0, 0, 0, 0], // 8
  [4, 3, 3, 3, 1, 0, 0, 0, 0], // 9
  [4, 3, 3, 3, 2, 0, 0, 0, 0], // 10
  [4, 3, 3, 3, 2, 1, 0, 0, 0], // 11
  [4, 3, 3, 3, 2, 1, 0, 0, 0], // 12
  [4, 3, 3, 3, 2, 1, 1, 0, 0], // 13
  [4, 3, 3, 3, 2, 1, 1, 0, 0], // 14
  [4, 3, 3, 3, 2, 1, 1, 1, 0], // 15
  [4, 3, 3, 3, 2, 1, 1, 1, 0], // 16
  [4, 3, 3, 3, 2, 1, 1, 1, 1], // 17
  [4, 3, 3, 3, 3, 1, 1, 1, 1], // 18
  [4, 3, 3, 3, 3, 2, 1, 1, 1], // 19
  [4, 3, 3, 3, 3, 2, 2, 1, 1]  // 20
]

/** 职业名归一：魔契师（邪术师）→ 魔契师，便于查表 */
function normClass(name) {
  if (name === '魔契师（邪术师）') return '魔契师'
  return name || ''
}

/** 属性数组（[{key,value}]）转 {str:..} */
function abilityMap(abilities) {
  var m = {}
  ;(abilities || []).forEach(function (a) {
    if (a && a.key) m[a.key] = Number(a.value) || 10
  })
  return m
}

/** 角色总等级 = 各职业等级之和 */
function totalLevel(classes) {
  var n = 0
  ;(classes || []).forEach(function (c) { n += Math.max(0, Number(c.level) || 0) })
  return n
}

/**
 * 校验兼职先决条件。
 * 规则（2014 PHB / 2024 XPHB 同）：获得新职业时，新职业与现有职业的主要属性都要 ≥13；
 * 其中战士为「力量 13 或 敏捷 13」，武僧 / 圣武士 / 游侠为两项属性「且」。
 * 返回 { ok:boolean, issues:[{ name, need, mode, role, missing, text }] }
 * 说明：第一个职业不做先决校验；从第 2 个职业起，逐级校验新职业与此前所有职业。
 */
function checkPrerequisites(classes, abilities, edition) {
  var am = abilityMap(abilities)
  var list = classes || []
  var failed = {}
  var order = []

  function test(clsName, role, target) {
    var req = prereqOf(clsName)
    if (!req) return
    var miss = missingOf(req, am)
    if (!miss.length) return
    if (failed[clsName]) return
    var brief = prereqBrief(clsName)
    failed[clsName] = {
      name: clsName,
      need: brief,
      mode: prereqMode(clsName),
      role: role || '',
      target: target || '',
      missing: miss,
      text: clsName + (role ? '（' + role + (target ? '·加入' + target : '') + '）' : '') + ' 需 ' + brief
    }
    order.push(clsName)
  }

  for (var i = 1; i < list.length; i++) {
    var newName = normClass(list[i].name)
    test(newName, '新职业')
    for (var j = 0; j < i; j++) test(normClass(list[j].name), '现有职业', newName)
  }

  var issues = order.map(function (k) { return failed[k] })
  return { ok: issues.length === 0, issues: issues }
}

function abilityLabel(key) {
  var map = { str: '力量', dex: '敏捷', con: '体质', int: '智力', wis: '感知', cha: '魅力' }
  return map[key] || key
}

/** 某职业的兼职先决（职业名已归一） */
function prereqOf(name) {
  return PREREQ[normClass(name)] || null
}

/** 先决形态：single=单一属性 / either=任一属性（或）/ both=两项属性（且） */
function prereqMode(name) {
  var r = prereqOf(name)
  if (!r) return ''
  if (r.kind === 'any') return 'either'
  return r.list.length > 1 ? 'both' : 'single'
}

/** 先决条件文本：力量 13 / 力量 13 或 敏捷 13 / 敏捷 13 且 感知 13 */
function prereqBrief(name) {
  var r = prereqOf(name)
  if (!r) return ''
  return r.list.map(function (p) { return abilityLabel(p[0]) + ' ' + p[1] })
    .join(r.kind === 'any' ? ' 或 ' : ' 且 ')
}

/** 先决形态说明，用于界面提示 */
function prereqNote(name) {
  var m = prereqMode(name)
  if (m === 'either') return '任一属性达标即可'
  if (m === 'both') return '两项属性都要达标'
  if (m === 'single') return '单一属性达标即可'
  return ''
}

/** 列出未达标的属性中文名；「或」类（战士）只要有任一项达标就算通过 */
function missingOf(req, am) {
  if (!req) return []
  var low = []
  ;(req.list || []).forEach(function (p) {
    var v = am[p[0]]
    if (v === undefined || v === null) v = 10
    if (Number(v) < p[1]) low.push(abilityLabel(p[0]))
  })
  if (req.kind === 'any') {
    return low.length === req.list.length ? low : []
  }
  return low
}

/**
 * 计算复合施法等级与法术位。
 * 规则：全施法职业全额；半施法（圣武士/游侠/奇械师）等级折半（2014 向下取整 / 2024 向上取整）；
 *       奥法骑士（战士）/诡术师（游荡者）子职按 1/3 向下取整。魔契师契约魔法单独计。
 * 返回 { casterLevel, slots:[9], pactLevel, hasSpellcasting, hasPact, detail:string }
 */
function calcSpellcasting(classes, edition) {
  var casterLevel = 0
  var pactLevel = 0
  var hasSpell = false
  var hasPact = false
  var parts = []
  var is2024 = edition === '2024'
  // 只算真正有等级的条目，用于判断「单职业」情形
  var liveCount = (classes || []).filter(function (c) { return (Number(c.level) || 0) > 0 }).length

  ;(classes || []).forEach(function (c) {
    var name = normClass(c.name)
    var lv = Math.max(0, Number(c.level) || 0)
    var sub = c.subclass || ''
    if (FULL_CASTERS[name]) {
      casterLevel += lv
      hasSpell = true
      parts.push(name + lv + '（全额）')
    } else if (HALF_CASTERS[name]) {
      // 2024 与奇械师：折半向上取整；2014 圣武士/游侠单职业按本职表（等同向上），
      // 仅兼职时按 PHB「多个职业」规则向下取整
      var up = is2024 || name === '奇械师' || liveCount === 1
      var half = up ? Math.ceil(lv / 2) : Math.floor(lv / 2)
      casterLevel += half
      hasSpell = true
      parts.push(name + lv + '→' + half + '（折半' + (up ? '向上' : '向下') + '取整）')
    } else if (PACT_CASTERS[name]) {
      pactLevel += lv
      hasPact = true
      parts.push(name + lv + '（契约魔法，单独计）')
    } else if ((name === '战士' && sub === '奥法骑士') || (name === '游荡者' && sub === '诡术师')) {
      var third = Math.floor(lv / 3)
      casterLevel += third
      hasSpell = true
      parts.push(name + '/' + sub + lv + '→' + third + '（1/3）')
    }
  })

  var slots = casterLevel > 0 && casterLevel <= 20 ? SLOT_TABLE[casterLevel - 1].slice() : [0, 0, 0, 0, 0, 0, 0, 0, 0]
  // 契约魔法：法术位环阶 = min(5, ⌈等级/2⌉)；法术位数量 1/2/3/4 分别在 1/2/11/17 级
  var pactSlotLevel = pactLevel > 0 ? Math.min(5, Math.ceil(pactLevel / 2)) : 0
  var pactSlotCount = pactLevel >= 17 ? 4 : pactLevel >= 11 ? 3 : pactLevel >= 2 ? 2 : (pactLevel >= 1 ? 1 : 0)
  return {
    casterLevel: casterLevel,
    slots: slots,
    pactLevel: pactLevel,
    pactSlots: pactSlotCount,
    pactSlotLevel: pactSlotLevel,
    hasSpellcasting: hasSpell,
    hasPact: hasPact,
    detail: parts.join(' + ')
  }
}

/* ------------------------------------------------------------------ *
 * 可装配法术（准备/已知数量）
 *
 * 2014：吟游诗人/术士/魔契师/游侠按「已知法术」表；牧师/德鲁伊/圣武士/法师按「施法属性调整值 + 本职等级」；
 *       奥法骑士/诡术师按子职 1/3 施法表。已知法术升级换 1 道；准备法术长休可重备。
 * 2024：所有施法职业改为职业表「Prepared Spells」列；吟游诗人/术士/魔契师升级换 1 道，
 *       牧师/德鲁伊/法师长休可全部重备，圣武士/游侠长休换 1 道，奥法骑士/诡术师升级换 1 道。
 * 数据来源：DND5e PHB / DND2024 PHB（D&D Beyond 职业表、5.5e 免费规则「Spell Preparation by Class」表）。
 * ------------------------------------------------------------------ */

// 2014 已知法术数量表（索引 = 本职等级）
var KNOWN_2014 = {
  '吟游诗人': [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
  '术士': [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
  '魔契师': [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  '游侠': [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
  '奥法骑士': [0, 0, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11],
  '诡术师': [0, 0, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11]
}

// 2024 Prepared Spells 数量表（索引 = 本职等级）
var PREPARED_2024 = {
  '吟游诗人': [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  '牧师': [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  '德鲁伊': [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  '圣武士': [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15],
  '游侠': [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15],
  '术士': [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22],
  '魔契师': [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  '法师': [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25],
  '奥法骑士': [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13],
  '诡术师': [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13]
}

var CAST_ABILITY = {
  '吟游诗人': 'cha', '牧师': 'wis', '德鲁伊': 'wis', '圣武士': 'cha', '游侠': 'wis',
  '术士': 'cha', '魔契师': 'cha', '法师': 'int', '奥法骑士': 'int', '诡术师': 'int'
}
var CHANGE_TEXT = {
  level: '升级时更换 1 道',
  longRestAny: '每次长休可全部重备',
  longRestOne: '每次长休可更换 1 道'
}
var CHANGE_2024 = {
  '吟游诗人': 'level', '术士': 'level', '魔契师': 'level', '奥法骑士': 'level', '诡术师': 'level',
  '牧师': 'longRestAny', '德鲁伊': 'longRestAny', '法师': 'longRestAny',
  '圣武士': 'longRestOne', '游侠': 'longRestOne'
}

/**
 * 计算每个施法职业可装配（准备/已知）的法术数量。
 * 兼职时按各职业独立计算再求和；子职施法（奥法骑士/诡术师）按子职表单独计算。
 * 返回 { total, classes:[{ name, level, count, mode, change, changeText, ability, detail }] }
 */
function spellPreparation(classes, abilities, edition) {
  var am = abilityMap(abilities)
  var out = []
  ;(classes || []).forEach(function (c) {
    var name = normClass(c.name)
    var sub = c.subclass || ''
    var lv = Math.max(0, Number(c.level) || 0)
    if (lv < 1) return
    var key = ''
    if ((name === '战士' && sub === '奥法骑士') || (name === '游荡者' && sub === '诡术师')) key = sub
    else if (PREPARED_2024[name] || KNOWN_2014[name] || CAST_ABILITY[name]) key = name
    else return

    var count = 0
    var mode = ''
    var change = ''
    var detail = ''
    if (edition === '2024' && PREPARED_2024[key]) {
      count = PREPARED_2024[key][Math.min(lv, 20) - 1] || 0
      mode = '准备法术'
      change = CHANGE_2024[key] || 'level'
      detail = '按 2024 ' + key + ' 职业表（本职 ' + lv + ' 级）'
    } else if (edition !== '2024' && KNOWN_2014[key]) {
      count = KNOWN_2014[key][Math.min(lv, 20) - 1] || 0
      mode = '已知法术'
      change = 'level'
      detail = '按 2014 ' + key + ' 已知法术表（本职 ' + lv + ' 级）'
    } else if (edition !== '2024' && CAST_ABILITY[key]) {
      var ab = CAST_ABILITY[key]
      var mod = Math.floor(((am[ab] || 10) - 10) / 2)
      count = Math.max(1, lv + mod)
      mode = '准备法术'
      change = 'longRestAny'
      detail = abilityLabel(ab) + '调整值 ' + (mod >= 0 ? '+' + mod : mod) + ' + ' + key + '等级 ' + lv
    } else {
      return
    }
    if (count <= 0) return
    out.push({
      name: c.name,
      key: key,
      level: lv,
      count: count,
      mode: mode,
      change: change,
      changeText: CHANGE_TEXT[change] || '',
      ability: CAST_ABILITY[key] || '',
      detail: detail
    })
  })
  var total = 0
  out.forEach(function (x) { total += x.count })
  return { total: total, classes: out }
}

/** 熟练加值：按角色总等级（1-4 +2 / 5-8 +3 / 9-12 +4 / 13-16 +5 / 17-20 +6） */
function proficiencyBonus(classes) {
  var lv = totalLevel(classes)
  if (lv >= 17) return 6
  if (lv >= 13) return 5
  if (lv >= 9) return 4
  if (lv >= 5) return 3
  return 2
}

/** 兼职熟练项汇总（仅列出第 2 个及以后职业获得的熟练项） */
function multiclassProficiencies(classes) {
  var out = []
  ;(classes || []).slice(1).forEach(function (c) {
    var p = MULTICLASS_PROF[normClass(c.name)]
    if (p && p !== '无') out.push({ name: c.name, text: p })
  })
  return out
}

/**
 * 特性冲突处理：给出兼职时的特殊规则提示。
 * 返回 [{ title, text }]
 */
function featureConflicts(classes, edition) {
  var out = []
  var list = classes || []
  if (list.length < 2) return out

  var names = list.map(function (c) { return normClass(c.name) })
  var count = function (n) { return names.filter(function (x) { return x === n }).length }

  // 额外攻击：多职业不叠加，最多两次
  var extraSources = ['野蛮人', '战士', '武僧', '游侠', '圣武士'].filter(function (n) { return count(n) > 0 })
  if (extraSources.length > 1) {
    out.push({ title: '额外攻击', text: '多个职业提供额外攻击时不叠加，每回合最多攻击两次（战士高等额外攻击等特性另有说明者除外）。' })
  }

  // 无甲防御：不重复获得
  var unarmored = ['野蛮人', '武僧'].filter(function (n) { return count(n) > 0 })
  if (unarmored.length > 1) {
    out.push({ title: '无甲防御', text: '已具有无甲防御时，不能以其他职业升级再次获得；只能保留一种计算方式。' })
  }

  // 引导神力：次数不叠加
  if (count('牧师') > 0 && count('圣武士') > 0) {
    out.push({ title: '引导神力', text: '次数按已达到对应等级的职业计算，不因兼职叠加；每次使用可从两种职业的引导神力效应中选择其一。' })
  }

  // 护甲等级（2024）：多种算法择一
  if (edition === '2024' && (count('武僧') > 0 || count('术士') > 0 || count('野蛮人') > 0)) {
    out.push({ title: '护甲等级', text: '若有多种护甲等级计算方式（如无甲防御、龙族体魄），只能同时采用其中一种。' })
  }

  // 契约魔法 + 施法互通
  if (hasPact(nameList(list)) && hasNormalCaster(nameList(list))) {
    out.push({ title: '契约魔法互通', text: '可用契约魔法法术位施展其他施法职业已知/准备的法术，也可用施法法术位施展魔契师法术。' })
  }
  return out
}

function nameList(classes) {
  return (classes || []).map(function (c) { return normClass(c.name) })
}
function hasPact(names) { return names.some(function (n) { return !!PACT_CASTERS[n] }) }
function hasNormalCaster(names) {
  return names.some(function (n) { return FULL_CASTERS[n] || HALF_CASTERS[n] })
}

/** 兼职范例说明（用于界面提示） */
function guideText(edition) {
  var common = '先决：新职业与现有职业的主要属性都需 ≥13（多数职业只看一项；战士力量或敏捷任一；武僧/圣武士/游侠需两项都达标）。'
  return edition === '2024'
    ? '2 级起可用新职业等级代替当前职业等级。' + common + '圣武士/游侠施法等级折半向上取整。'
    : '2 级起可兼职，只能获得首次职业的起始装备。' + common + '经验与熟练加值按总等级计算。'
}

module.exports = {
  PREREQ: PREREQ,
  PREREQ_2014: PREREQ_2014,
  MULTICLASS_PROF: MULTICLASS_PROF,
  PRIMARY_ATTR: PRIMARY_ATTR,
  SLOT_TABLE: SLOT_TABLE,
  FULL_CASTER_SET: FULL_CASTER_SET,
  HALF_CASTER_SET: HALF_CASTER_SET,
  normClass: normClass,
  abilityMap: abilityMap,
  abilityLabel: abilityLabel,
  prereqOf: prereqOf,
  prereqBrief: prereqBrief,
  prereqMode: prereqMode,
  prereqNote: prereqNote,
  totalLevel: totalLevel,
  checkPrerequisites: checkPrerequisites,
  calcSpellcasting: calcSpellcasting,
  spellPreparation: spellPreparation,
  proficiencyBonus: proficiencyBonus,
  multiclassProficiencies: multiclassProficiencies,
  featureConflicts: featureConflicts,
  guideText: guideText
}
