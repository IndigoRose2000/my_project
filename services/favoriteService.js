/**
 * 收藏服务（本地存储，不依赖数据库 / 不依赖登录）
 *
 * 存储结构：{ v: 1, ids: [法术 id, ...] }
 * 以法术 id（合并后的唯一序号）为键，2014/2024 两版共用同一条收藏。
 */
var KEY = 'dnd_spell_favorites'
var VERSION = 1

function empty() {
  return { v: VERSION, ids: [] }
}

function readAll() {
  try {
    var raw = wx.getStorageSync(KEY)
    if (!raw) return empty()
    var data = typeof raw === 'string' ? JSON.parse(raw) : raw
    if (!data || !Array.isArray(data.ids)) return empty()
    // 只保留合法整数 id，防止脏数据
    data.ids = data.ids.filter(function (x) { return typeof x === 'number' && x >= 0 })
    return { v: VERSION, ids: data.ids }
  } catch (e) {
    return empty()
  }
}

function writeAll(data) {
  try {
    wx.setStorageSync(KEY, data)
    return true
  } catch (e) {
    return false
  }
}

/** 收藏 id 列表（按收藏先后） */
function list() {
  return readAll().ids.slice()
}

function count() {
  return readAll().ids.length
}

function has(id) {
  return readAll().ids.indexOf(id) > -1
}

function add(id) {
  if (typeof id !== 'number') return false
  var data = readAll()
  if (data.ids.indexOf(id) > -1) return true
  data.ids.unshift(id)
  return writeAll(data)
}

function remove(id) {
  var data = readAll()
  var i = data.ids.indexOf(id)
  if (i < 0) return true
  data.ids.splice(i, 1)
  return writeAll(data)
}

/** 返回切换后的状态：true=已收藏 */
function toggle(id) {
  if (has(id)) {
    remove(id)
    return false
  }
  add(id)
  return true
}

function clear() {
  return writeAll(empty())
}

module.exports = {
  KEY: KEY,
  list: list,
  count: count,
  has: has,
  add: add,
  remove: remove,
  toggle: toggle,
  clear: clear
}
