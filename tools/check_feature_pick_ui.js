// 冒烟测试：职业特性「分支下拉」——全职业扫一遍构建、打开、写入、存档往返
// 用法：node tools/check_feature_pick_ui.js [2014|2024]
global.Page = function (o) { module.__page = o }
global.getApp = function () { return { globalData: { theme: 'dark' } } }
var store = {}
global.wx = {
  getStorageSync: function (k) { return store[k] },
  setStorageSync: function (k, v) { store[k] = v },
  removeStorageSync: function (k) { delete store[k] },
  showToast: function () {}
}
require('../sub/character/character.js')
var page = module.__page
var CHAR = { '2014': require('../sub/data/characterData'), '2024': require('../sub/data/characterData2024') }
var ST = require('../sub/services/characterStore')

function make(ed, cls, sub, lv, skill) {
  var inst = Object.create(page)
  inst.data = {
    edition: ed, level: lv, levelIndex: lv - 1,
    classes: [{ name: cls, level: lv, subclass: sub || '' }],
    selections: { race: '', class: cls, background: '', subclass: sub || '', feat: [], spell: [], skill: skill || [], featureChoice: {} },
    abilities: [], classSubRanges: [[]], classSubIndex: [-1], classSum: lv,
    featureGroups: [], rows: [], feats: [], featFreeMode: false
  }
  inst.setData = function (o, cb) { Object.keys(o).forEach(function (k) { inst.data[k] = o[k] }); if (cb) cb.call(inst) }
  inst._saveState = function () {}
  inst.buildFeatureGroups()
  return inst
}

var only = process.argv[2] || ''
var issues = []
var totalPicks = 0

;['2014', '2024'].forEach(function (ed) {
  if (only && only !== ed) return
  CHAR[ed].classes.forEach(function (c) {
    var subs = (c.subclasses || []).map(function (s) { return s.name }).filter(function (n) {
      return n !== '魔能祈唤' && n !== '魔能祈唤选项'
    })
    var cases = [''].concat(subs)
    cases.forEach(function (sub) {
      var p = make(ed, c.name, sub, 20, ['隐匿', '游说', '表演', '巧手', '察觉', '生存'])
      var items = (p.data.featureGroups[0] || {}).items || []
      items.filter(function (it) { return it.pick }).forEach(function (it) {
        totalPicks++
        if (!it.pickText) issues.push(ed + ' ' + c.name + '/' + sub + ' ' + it.name + '：没有提示文案')
        if (it.pickNeed > 1 && !/待选|已选/.test(it.pickText)) issues.push(ed + ' ' + c.name + ' ' + it.name + '：多选文案异常 ' + it.pickText)
        if (!sub && it.pickBound) return
        p.openFeatureChoice({ currentTarget: { dataset: { gidx: 0, fid: it.fid } } })
        var pk = p.data.picker || {}
        if (!pk.show) issues.push(ed + ' ' + c.name + '/' + sub + ' ' + it.name + '：弹窗未打开')
        else if (!pk.items || pk.items.length < 2) issues.push(ed + ' ' + c.name + '/' + sub + ' ' + it.name + '：选项不足')
      })
    })
  })
})

// 写入 + 存档往返（吟游诗人专精 4 项）
var p = make('2014', '吟游诗人', '', 12, ['隐匿', '游说'])
var t = p.data.featureGroups[0].items.filter(function (it) { return /专精/.test(it.name) })[0]
p.openFeatureChoice({ currentTarget: { dataset: { gidx: 0, fid: t.fid } } })
if (!p.data.picker.multi) issues.push('专精 未进入多选模式')
p.onPickerConfirm({ detail: { labels: ['隐匿', '游说', '表演', '巧手'] } })
var back = p.data.featureGroups[0].items.filter(function (it) { return it.fid === t.fid })[0]
if (!/已选 4\/4/.test(back.pickText)) issues.push('专精 写入后文案异常：' + back.pickText)
ST.save({ edition: '2014', name: 't', classes: p.data.classes, selections: p.data.selections, abilities: p.data.abilities })
var reload = ST.load('2014')
if (!reload.selections.featureChoice['吟游诗人|专精']) issues.push('featureChoice 未持久化')
if (!Array.isArray(reload.selections.featureChoice['吟游诗人|专精'])) issues.push('featureChoice 未按数组存储')

console.log('构建了下拉的特性条目：' + totalPicks)
if (issues.length) {
  console.log('\n问题 ' + issues.length + ' 条：')
  issues.forEach(function (s) { console.log('  - ' + s) })
  process.exit(1)
}
console.log('OK')
