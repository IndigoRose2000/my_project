/**
 * 角色建卡本地存储（Storage，不依赖数据库 / 不依赖登录）
 * 结构：{ v: 1, edition, name, level, levelIndex, selections, abilities, featUsedThisLevel }
 * 仅持久化用户勾选项与基础输入，主题偏好仍由 app.js 独立管理。
 */
var KEY = 'dnd_character_build'
var VERSION = 1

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
    selections: emptySelections(),
    abilities: defaultAbilities(),
    featUsedThisLevel: 0
  }
}

function normalize(raw) {
  var d = defaultState()
  if (!raw || typeof raw !== 'object') return d

  if (raw.edition === '2014' || raw.edition === '2024') d.edition = raw.edition
  if (typeof raw.name === 'string') d.name = raw.name
  if (typeof raw.levelIndex === 'number' && raw.levelIndex >= 0 && raw.levelIndex <= 19) {
    d.levelIndex = Math.floor(raw.levelIndex)
    d.level = d.levelIndex + 1
  }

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
    if (!raw || raw.v !== VERSION) return null
    return normalize(raw)
  } catch (e) {
    return null
  }
}

function save(state) {
  if (!state) return false
  var payload = {
    v: VERSION,
    edition: state.edition || '2014',
    name: typeof state.name === 'string' ? state.name : '',
    level: Number(state.level) || 1,
    levelIndex: Number(state.levelIndex) || 0,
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
  defaultState: defaultState
}
