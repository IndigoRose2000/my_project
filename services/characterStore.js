/**
 * 角色建卡本地存储（Storage，不依赖数据库 / 不依赖登录）
 * 结构 v2：{ v:2, edition, name, level, levelIndex, classes:[{name,level,subclass}],
 *            selections, abilities, featUsedThisLevel }
 *   - classes 为多职业（兼职）真相源；selections.class / selections.subclass 保留为「主职业/主子职」
 *     以兼容旧逻辑与人物详细页，二者在页面写入时保持同步（= classes[0]）。
 *   - 总等级 level = 各职业 level 之和。
 * 仅持久化用户勾选项与基础输入，主题偏好仍由 app.js 独立管理。
 */
var KEY = 'dnd_character_build'
var VERSION = 2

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
  return { race: '', class: '', background: '', subclass: '', feat: [], spell: [], skill: [] }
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
    ['race', 'class', 'background', 'subclass'].forEach(function (k) {
      if (typeof s[k] === 'string') d.selections[k] = s[k]
    })
    ;['feat', 'spell', 'skill'].forEach(function (k) {
      if (Array.isArray(s[k])) {
        d.selections[k] = s[k].filter(function (x) { return typeof x === 'string' })
      }
    })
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
      if (found && typeof found.value === 'number' && found.value >= 8 && found.value <= 30) {
        base.value = Math.floor(found.value)
      }
      return base
    })
  }

  if (typeof raw.featUsedThisLevel === 'number' && raw.featUsedThisLevel >= 0) {
    d.featUsedThisLevel = Math.floor(raw.featUsedThisLevel)
  }
  return d
}

function load() {
  try {
    var raw = wx.getStorageSync(KEY)
    if (!raw) return null
    if (typeof raw === 'string') raw = JSON.parse(raw)
    if (!raw) return null
    // v1 存档也可迁移（无 v 字段但含 selections 的旧数据）
    if (raw.v !== VERSION && raw.v !== 1) return null
    return normalize(raw)
  } catch (e) {
    return null
  }
}

function save(state) {
  if (!state) return false
  var classes = Array.isArray(state.classes) ? state.classes : []
  var sum = 0
  classes.forEach(function (c) { sum += Math.max(1, Number(c.level) || 1) })
  var payload = {
    v: VERSION,
    edition: state.edition || '2014',
    name: typeof state.name === 'string' ? state.name : '',
    level: sum || (Number(state.level) || 1),
    levelIndex: (sum || (Number(state.level) || 1)) - 1,
    classes: classes,
    selections: state.selections || emptySelections(),
    abilities: state.abilities || defaultAbilities(),
    featUsedThisLevel: Number(state.featUsedThisLevel) || 0
  }
  try {
    wx.setStorageSync(KEY, payload)
    return true
  } catch (e) {
    return false
  }
}

function clear() {
  try {
    wx.removeStorageSync(KEY)
    return true
  } catch (e) {
    return false
  }
}

module.exports = {
  KEY: KEY,
  VERSION: VERSION,
  load: load,
  save: save,
  clear: clear,
  defaultState: defaultState,
  classesFromLegacy: classesFromLegacy
}
