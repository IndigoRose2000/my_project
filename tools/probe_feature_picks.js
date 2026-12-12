// 排查工具：列出所有被识别为「有分支选项」的职业特性，检查选项质量
// 用法：node tools/probe_feature_picks.js [2014|2024]
global.getApp = function () { return { globalData: { theme: 'dark' } } }
var CF = require('../sub/data/classFeatureData')
var FP = require('../sub/services/featurePick')
var FT = require('../sub/services/featureText')
var SKF = require('../sub/data/skillFeatData')

var only = process.argv[2] || ''
var total = 0
var bound = 0

function run(ed) {
  if (only && only !== ed) return
  ;['main', 'sub'].forEach(function (kind) {
    var group = CF[kind][ed] || {}
    Object.keys(group).forEach(function (cls) {
      var subs = kind === 'sub' ? group[cls] : { '': group[cls] }
      var subNames = Object.keys((CF.sub[ed] || {})[cls] || {})
      var mainMerged = FT.mergeFeatureList((CF.main[ed] || {})[cls] || [])
      Object.keys(subs).forEach(function (sub) {
        var merged = FT.mergeFeatureList(subs[sub] || [])
        var all = mainMerged.concat(merged)
        merged.forEach(function (f) {
          var pick = FP.parsePick({
            edition: ed, cls: cls, sub: sub, name: f.name, desc: f.desc,
            lv: f.lv, lvs: f.lvs, level: 20, allDesc: f.descAll || f.desc, siblings: all, subclasses: subNames,
            proficient: SKF.skills.slice(0, 4).map(function (s) { return s.name })
          })
          if (!pick) return
          total++
          if (pick.bound) bound++
          console.log('--- ' + ed + ' ' + cls + (sub ? '/' + sub : '') + ' L' + f.lv + ' ' + f.name +
            '  →  ' + pick.mode + ' x' + pick.count + ' (' + pick.title + ')' + (pick.bound ? ' [子职]' : ''))
          console.log('    ' + pick.options.map(function (o) { return o.name }).join(' | '))
        })
      })
    })
  })
}

run('2014')
run('2024')
console.log('\n识别到 ' + total + ' 条，其中子职绑定 ' + bound + ' 条')
