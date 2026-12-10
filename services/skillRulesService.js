/**
 * 技能熟练规则服务（纯逻辑）
 *
 * 依据 D&D 5e / 5.5e 规则，把「谁能给哪些技能」拆成若干名额（slot）：
 *  - 起始职业：本职技能表内自选 N 项（各职业数量不同）
 *  - 兼职职业：仅吟游诗人 / 游侠 / 游荡者兼职时各授予本职列表内 1 项
 *  - 子职：吟游诗人「逸闻学院」授予任意 3 项
 *  - 专长：「蓄势待发（Skilled）」授予任意 3 项
 *  - 种族：部分种族自动获得固定技能，或授予任意 / 指定池内选择
 *  - 背景：固定两项，自动获得且不占名额
 *
 * 名额之间不可互相挪用：职业列表内的技能不能占用「任意」名额以外的其它职业名额。
 */

var SKF = require('../data/skillFeatData')
var SD = require('../data/skillProfData')

/** 各职业本职可选技能数量 */
var CLASS_SKILL_COUNT = {
  '野蛮人': 2,
  '吟游诗人': 3,
  '牧师': 2,
  '德鲁伊': 2,
  '战士': 2,
  '武僧': 2,
  '圣武士': 2,
  '游侠': 3,
  '游荡者': 4,
  '术士': 2,
  '魔契师': 2,
  '魔契师（邪术师）': 2,
  '法师': 2,
  '奇械师': 2
}

/** 兼职进入该职业时额外授予的本职技能名额 */
var MULTICLASS_SKILL_GRANT = { '吟游诗人': 1, '游侠': 1, '游荡者': 1 }

/** 子职授予的任意技能名额（保留兼容；子职限定池见 skillProfData） */
var SUBCLASS_ANY = { '逸闻学院': 3 }

/** 专长授予的任意技能/工具名额（此处只计技能） */
var FEAT_ANY = { '蓄势待发': 3 }

/** 种族自动获得的固定技能（不占名额） */
var RACE_AUTO = {
  '2014': { '精灵': ['perception'], '半兽人': ['intimidation'] },
  '2024': {}
}

/** 种族授予的任意自选名额 */
var RACE_ANY = {
  '2014': { '半精灵': 2, '人类': 1 },
  '2024': { '人类': 1 }
}

/** 种族授予的「指定池内选择」名额 */
var RACE_POOL = {
  '2024': { '精灵': { count: 1, pool: ['insight', 'perception', 'survival'] } }
}

/** SKF 数据表里的职业名（2024「魔契师」归一为「魔契师（邪术师）」） */
function skfClass(name) {
  return name === '魔契师' ? '魔契师（邪术师）' : name
}

/** 技能名 → { name, attr } */
var SKILL_MAP = {}
SKF.skills.forEach(function (s) { SKILL_MAP[s.key] = s })

function skillName(key) {
  return SKILL_MAP[key] ? SKILL_MAP[key].name : key
}

var KEY_BY_NAME = {}
SKF.skills.forEach(function (s) { KEY_BY_NAME[s.name] = s.key })

/** 技能中文名 → key（页面选择存的是中文名，规则计算用 key） */
function keyOf(name) {
  return KEY_BY_NAME[name] || name
}

/**
 * 计算技能名额方案。
 * @param {Array} classes [{ name, level, subclass }]
 * @param {Object} opts { edition, background, feats: [名称], race }
 * @returns {{slots:Array, auto:Array, autoSources:Object, limit:number, notes:Array}}
 *   slot = { id, label, count, pool: null | [key], note }
 */
function plan(classes, opts) {
  var o = opts || {}
  var edition = o.edition === '2024' ? '2024' : '2014'
  var list = classes || []
  var slots = []
  var auto = []
  var autoSources = {}
  var notes = []

  function addAuto(key, source) {
    if (!key || auto.indexOf(key) > -1) return
    auto.push(key)
    autoSources[key] = source
  }

  // 起始职业
  if (list.length) {
    var main = list[0]
    var mainKey = skfClass(main.name)
    var count = CLASS_SKILL_COUNT[mainKey] || 0
    var pool = SD.classPool(edition, mainKey) || (SKF.classSkills[mainKey] || []).slice()
    if (count > 0 && pool.length) {
      slots.push({
        id: 'class0',
        label: mainKey,
        count: count,
        pool: pool,
        note: '起始职业本职技能表'
      })
    }
  }

  // 兼职职业（仅部分职业授予 1 项）
  list.slice(1).forEach(function (c, i) {
    var grant = MULTICLASS_SKILL_GRANT[skfClass(c.name)] || 0
    if (!grant) return
    var pool = SD.classPool(edition, skfClass(c.name)) || (SKF.classSkills[skfClass(c.name)] || []).slice()
    if (!pool.length) return
    slots.push({
      id: 'class' + (i + 1),
      label: c.name + '（兼职）',
      count: grant,
      pool: pool,
      note: '兼职进入该职业时授予'
    })
  })

  // 子职：按 skillProfData 的配置（任意 / 指定池）
  list.forEach(function (c, i) {
    var grant = c.subclass ? SD.subclassGrant(edition, c.subclass) : null
    if (!grant) {
      // 未收录时回落到旧表（仅任意名额）
      var n = c.subclass ? SUBCLASS_ANY[c.subclass] : 0
      if (!n) return
      grant = { count: n, pool: null, note: '子职授予任意技能' }
    }
    slots.push({
      id: 'subclass' + i,
      label: c.subclass,
      count: grant.count,
      pool: grant.pool ? grant.pool.slice() : null,
      note: grant.note || '子职授予技能',
      source: 'subclass',
      className: c.name
    })
    notes.push(c.subclass + '：' + (grant.note || ('授予 ' + grant.count + ' 项技能熟练')))
  })

  // 职业特性额外授予（如 2024 野蛮人 3 级「原初学识」）
  list.forEach(function (c, i) {
    var bonus = SD.classBonusGrant(edition, c.name, c.level)
    if (!bonus) return
    slots.push({
      id: 'classbonus' + i,
      label: c.name + '·' + bonus.feature,
      count: bonus.count,
      pool: bonus.pool ? bonus.pool.slice() : null,
      note: bonus.note,
      source: 'classbonus',
      className: c.name
    })
    notes.push(c.name + '「' + bonus.feature + '」：' + bonus.note)
  })

  // 专长
  ;(o.feats || []).forEach(function (f) {
    var n = FEAT_ANY[f] || 0
    if (!n) return
    slots.push({ id: 'feat', label: f, count: n, pool: null, note: '专长授予任意技能' })
    notes.push('专长「' + f + '」授予任意 ' + n + ' 项技能熟练')
  })

  // 种族：自动熟练
  var raceAuto = (RACE_AUTO[edition] || {})[o.race] || []
  raceAuto.forEach(function (k) { addAuto(k, '种族·' + o.race) })
  if (raceAuto.length) notes.push(o.race + ' 自带 ' + raceAuto.map(skillName).join('、') + ' 熟练')

  // 种族：自选名额
  var raceAny = (RACE_ANY[edition] || {})[o.race] || 0
  if (raceAny) {
    // 2014 人类只有「变体人类」才有自选技能，标注清楚避免误读
    var raceLabel = (edition === '2014' && o.race === '人类') ? '人类（变体）' : o.race
    slots.push({ id: 'race', label: raceLabel, count: raceAny, pool: null, note: '种族授予任意技能' })
    notes.push(raceLabel + ' 授予任意 ' + raceAny + ' 项技能熟练' +
      (edition === '2014' && o.race === '人类' ? '（标准人类无此熟练）' : ''))
  }
  var racePool = (RACE_POOL[edition] || {})[o.race] || null
  if (racePool) {
    slots.push({
      id: 'race',
      label: o.race,
      count: racePool.count,
      pool: racePool.pool.slice(),
      note: '种族指定池内选择'
    })
    notes.push(o.race + ' 可在 ' + racePool.pool.map(skillName).join('、') + ' 中选择 ' + racePool.count + ' 项')
  }

  // 背景：固定两项，自动获得
  var bg = o.background ? SKF.backgrounds.filter(function (b) { return b.name === o.background })[0] : null
  if (bg && bg.skills) {
    bg.skills.forEach(function (k) { addAuto(k, '背景·' + bg.name) })
  }

  var limit = 0
  slots.forEach(function (s) { limit += s.count })

  return { slots: slots, auto: auto, autoSources: autoSources, limit: limit, notes: notes }
}

/**
 * 把已选技能分配到各名额，并记录每个技能落在哪个名额。
 * 优先占「限定池」名额，任意名额兜底。
 * @returns {{ usage:Array, map:Object, unassigned:Array }}
 */
function allocate(planObj, keys) {
  var usage = planObj.slots.map(function () { return 0 })
  var map = {}
  var unassigned = []
  ;(keys || []).forEach(function (k) {
    var placed = false
    for (var i = 0; i < planObj.slots.length; i++) {
      var s = planObj.slots[i]
      if (s.pool && s.pool.indexOf(k) < 0) continue
      if (usage[i] >= s.count) continue
      usage[i] += 1
      map[k] = i
      placed = true
      break
    }
    if (!placed) unassigned.push(k)
  })
  return { usage: usage, map: map, unassigned: unassigned }
}

/** 兼容旧接口：只返回名额使用情况 */
function assign(planObj, keys) {
  var res = allocate(planObj, keys)
  return { usage: res.usage, unassigned: res.unassigned }
}

/** 是否还能选择某个技能（未超名额 / 不越出可选池） */
function canTake(planObj, keys, key) {
  if ((planObj.auto || []).indexOf(key) > -1) {
    return { ok: false, reason: 'auto', autoSource: planObj.autoSources[key] || '' }
  }
  if ((keys || []).indexOf(key) > -1) return { ok: true }
  // 是否存在能容纳该技能的池子
  var hasPool = false
  for (var i = 0; i < planObj.slots.length; i++) {
    var s = planObj.slots[i]
    if (!s.pool || s.pool.indexOf(key) > -1) { hasPool = true; break }
  }
  if (!hasPool) return { ok: false, reason: 'pool' }
  var res = assign(planObj, (keys || []).concat([key]))
  if (res.unassigned.length) {
    return { ok: false, reason: 'full', unassigned: res.unassigned }
  }
  return { ok: true }
}

/** 清理超出名额 / 已由背景种族自动提供的选择，返回 { kept, removed } */
function sanitize(planObj, keys) {
  var kept = []
  var removed = []
  ;(keys || []).forEach(function (k) {
    if ((planObj.auto || []).indexOf(k) > -1) { removed.push(k); return }
    if (canTake(planObj, kept, k).ok) kept.push(k)
    else removed.push(k)
  })
  return { kept: kept, removed: removed }
}

/** 名额使用情况文本，如「战士 2/2 · 逸闻学院 1/3」 */
function usageText(planObj, keys) {
  var res = assign(planObj, keys || [])
  var parts = []
  planObj.slots.forEach(function (s, i) {
    parts.push(s.label + ' ' + res.usage[i] + '/' + s.count)
  })
  return parts.join(' · ')
}

module.exports = {
  CLASS_SKILL_COUNT: CLASS_SKILL_COUNT,
  MULTICLASS_SKILL_GRANT: MULTICLASS_SKILL_GRANT,
  SUBCLASS_ANY: SUBCLASS_ANY,
  FEAT_ANY: FEAT_ANY,
  RACE_AUTO: RACE_AUTO,
  RACE_ANY: RACE_ANY,
  RACE_POOL: RACE_POOL,
  skfClass: skfClass,
  skillName: skillName,
  keyOf: keyOf,
  plan: plan,
  allocate: allocate,
  assign: assign,
  canTake: canTake,
  sanitize: sanitize,
  usageText: usageText
}
