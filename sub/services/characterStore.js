/**
 * 角色建卡本地存储（Storage，不依赖数据库 / 不依赖登录）
 * 结构 v3：{ v:3, edition, name, level, levelIndex, classes:[{name,level,subclass}],
 *            selections, abilities, featFreeMode, featUsedThisLevel }
 *   - 按版本分键缓存：`dnd_character_build_2014` / `dnd_character_build_2024`，
 *     切换 5e / 5.5e 时分别读回各自的记录，互不覆盖（旧 v2 单存档会自动迁移）。
 *   - classes 为多职业（兼职）真相源；selections.class / selections.subclass 保留为「主职业/主子职」
 *     以兼容旧逻辑与人物详细页，二者在页面写入时保持同步（= classes[0]）。
 *   - 总等级 level = 各职业 level 之和。
 *   - featFreeMode：专长「自由模式」开关（规则外，忽略属性提升名额，随存档保留）。
 * 仅持久化用户勾选项与基础输入，主题偏好仍由 app.js 独立管理。
 */
var KEY_PREFIX = 'dnd_character_build'
var KEY_LEGACY = 'dnd_character_build'   // v2 及更早：单档，无版本后缀
var KEY_EDITION = 'dnd_character_edition' // 上次停留的版本，用于启动时恢复
var VERSION = 3

function normEdition(ed) {
  return ed === '2024' ? '2024' : '2014'
}

/** 版本对应的存储键 */
function keyOf(edition) {
  return KEY_PREFIX + '_' + normEdition(edition)
}

function defaultAbilities() {
  return [
    { key: 'str', label: '力量', short: 'STR', value: 10 },
    { key: 'dex', label: '敏捷', short: 'DEX', value: 10 },
    { key: 'con', label: '体质', short: 'CON', value: 10 },
    { key: 'int', label: '智力', short: 'INT', value: 10 },
    { key: 'wis', label: '感知', short: 'WIS', value: 10 },
    { key: 'cha', label: '魅力', short: 'CHA', value: 10 }
  ]
}

function emptySelections() {
  return { race: '', raceOption: '', class: '', background: '', subclass: '', feat: [], spell: [], skill: [], featureChoice: {} }
}

function defaultState() {
  return {
    edition: '2014',
    name: '',
    level: 1,
    levelIndex: 0,
    classes: [],
    selections: emptySelections(),
    abilities: defaultAbilities(),
    featFreeMode: false,
    featUsedThisLevel: 0
  }
}

/** 由主职业/子职构造默认 classes（单职业） */
function classesFromLegacy(className, subclass, level) {
  if (!className) return []
  return [{ name: className, level: Math.max(1, Number(level) || 1), subclass: subclass || '' }]
}

function normalize(raw) {
  var d = defaultState()
  if (!raw || typeof raw !== 'object') return d

  if (raw.edition === '2014' || raw.edition === '2024') d.edition = raw.edition
  if (typeof raw.name === 'string') d.name = raw.name

  var s = raw.selections
  if (s && typeof s === 'object') {
    ['race', 'raceOption', 'class', 'background', 'subclass'].forEach(function (k) {
      if (typeof s[k] === 'string') d.selections[k] = s[k]
    })
    ;['feat', 'spell', 'skill'].forEach(function (k) {
      if (Array.isArray(s[k])) {
        d.selections[k] = s[k].filter(function (x) { return typeof x === 'string' })
      }
    })
    // 职业特性的分支选择：{ '职业|特性名': ['选项', …] }（旧存档可能是单个字符串，统一为数组）
    if (s.featureChoice && typeof s.featureChoice === 'object') {
      var fc = {}
      Object.keys(s.featureChoice).forEach(function (k) {
        var v = s.featureChoice[k]
        var arr = typeof v === 'string' ? [v] : (Array.isArray(v) ? v : [])
        arr = arr.filter(function (x) { return typeof x === 'string' && x })
        if (arr.length) fc[k] = arr
      })
      d.selections.featureChoice = fc
    }
  }

  // 多职业：优先使用 classes；否则从旧的单职业 + 总等级迁移
  if (Array.isArray(raw.classes) && raw.classes.length) {
    d.classes = raw.classes.filter(function (c) {
      return c && typeof c.name === 'string' && c.name
    }).map(function (c) {
      return {
        name: c.name,
        level: Math.min(20, Math.max(1, Math.floor(Number(c.level) || 1))),
        subclass: typeof c.subclass === 'string' ? c.subclass : ''
      }
    })
  } else if (d.selections.class) {
    d.classes = classesFromLegacy(d.selections.class, d.selections.subclass, raw.level || 1)
  }

  // 总等级：以 classes 求和为准；无 classes 时回落旧 levelIndex
  var sum = 0
  d.classes.forEach(function (c) { sum += c.level })
  if (sum > 0) {
    d.level = Math.min(20, sum)
    d.levelIndex = d.level - 1
  } else if (typeof raw.levelIndex === 'number' && raw.levelIndex >= 0 && raw.levelIndex <= 19) {
    d.levelIndex = Math.floor(raw.levelIndex)
    d.level = d.levelIndex + 1
  }

  // 主职业/子职同步为 classes[0]
  if (d.classes.length) {
    d.selections.class = d.classes[0].name
    d.selections.subclass = d.classes[0].subclass || ''
  }

  if (Array.isArray(raw.abilities)) {
    var defaults = defaultAbilities()
    d.abilities = defaults.map(function (base) {
      var found = raw.abilities.filter(function (a) { return a && a.key === base.key })[0]
      // 3 = 掷骰法的最低值；30 = 规则上限
      if (found && typeof found.value === 'number' && found.value >= 3 && found.value <= 30) {
        base.value = Math.floor(found.value)
      }
      return base
    })
  }

  if (typeof raw.featUsedThisLevel === 'number' && raw.featUsedThisLevel >= 0) {
    d.featUsedThisLevel = Math.floor(raw.featUsedThisLevel)
  }
  // 专长自由模式（规则外便利项）随存档保留
  d.featFreeMode = !!raw.featFreeMode
  return d
}

function readRaw(key) {
  try {
    var raw = wx.getStorageSync(key)
    if (!raw) return null
    if (typeof raw === 'string') raw = JSON.parse(raw)
    if (!raw) return null
    if (raw.v !== VERSION && raw.v !== VERSION - 1 && raw.v !== 1) return null
    return raw
  } catch (e) {
    return null
  }
}

/** 迁移 v2 单存档：只把属于该版本的记录搬到分版本键下 */
function migrateLegacy(edition) {
  var raw = readRaw(KEY_LEGACY)
  if (!raw) return null
  var st = normalize(raw)
  if (normEdition(st.edition) !== normEdition(edition)) return null
  try {
    st.edition = normEdition(edition)
    save(st)
    wx.removeStorageSync(KEY_LEGACY)
  } catch (e) {}
  return st
}

/** 读取指定版本的建卡记录；无记录返回 null */
function load(edition) {
  var ed = normEdition(edition)
  var raw = readRaw(keyOf(ed))
  if (raw) {
    var st = normalize(raw)
    st.edition = ed
    return st
  }
  return migrateLegacy(ed)
}

function save(state) {
  if (!state) return false
  var ed = normEdition(state.edition)
  var classes = Array.isArray(state.classes) ? state.classes : []
  var sum = 0
  classes.forEach(function (c) { sum += Math.max(1, Number(c.level) || 1) })
  var payload = {
    v: VERSION,
    edition: ed,
    name: typeof state.name === 'string' ? state.name : '',
    level: sum || (Number(state.level) || 1),
    levelIndex: (sum || (Number(state.level) || 1)) - 1,
    classes: classes,
    selections: state.selections || emptySelections(),
    abilities: state.abilities || defaultAbilities(),
    featFreeMode: !!state.featFreeMode,
    featUsedThisLevel: Number(state.featUsedThisLevel) || 0
  }
  try {
    wx.setStorageSync(keyOf(ed), payload)
    wx.setStorageSync(KEY_EDITION, ed)
    return true
  } catch (e) {
    return false
  }
}

/** 清空指定版本的记录（不传则两版都清） */
function clear(edition) {
  try {
    if (edition) {
      wx.removeStorageSync(keyOf(edition))
    } else {
      wx.removeStorageSync(keyOf('2014'))
      wx.removeStorageSync(keyOf('2024'))
    }
    wx.removeStorageSync(KEY_LEGACY)
    return true
  } catch (e) {
    return false
  }
}

/** 上次停留的版本（无指针时回落到旧单档所属版本） */
function lastEdition() {
  try {
    var ed = wx.getStorageSync(KEY_EDITION)
    if (ed === '2024' || ed === '2014') return ed
    var legacy = readRaw(KEY_LEGACY)
    if (legacy && (legacy.edition === '2024' || legacy.edition === '2014')) return legacy.edition
    return ''
  } catch (e) {
    return ''
  }
}

function saveEdition(edition) {
  try {
    wx.setStorageSync(KEY_EDITION, normEdition(edition))
    return true
  } catch (e) {
    return false
  }
}

module.exports = {
  KEY: KEY_PREFIX,
  VERSION: VERSION,
  keyOf: keyOf,
  load: load,
  save: save,
  clear: clear,
  lastEdition: lastEdition,
  saveEdition: saveEdition,
  defaultState: defaultState,
  classesFromLegacy: classesFromLegacy
}
