/**
 * 把小程序当前的数据结构导出为「可复用数据表」的中间 JSON。
 *
 *   node tools/export_dnd_data.js
 *   → D:/dnd_XCX/project/.sheet-materials/<时间戳>/dnd_data.json
 *
 * 每一张表都是 { sheet, columns: [...], rows: [[...]], note }，Python 端只负责排版。
 * 列顺序即 xlsx 列顺序；行内元素一律为字符串（空串代表空单元格）。
 */
var fs = require('fs')
var path = require('path')

/* ---------------- 运行环境桩（featureText / featurePick 依赖） ---------------- */
global.getApp = function () { return { globalData: {} } }
global.wx = { getStorageSync: function () {}, setStorageSync: function () {}, showToast: function () {} }

var ROOT = path.resolve(__dirname, '..')
function req(p) { return require(path.join(ROOT, p)) }

var FT = req('sub/services/featureText')
var FP = req('sub/services/featurePick')
var CF = req('sub/data/classFeatureData')
var SCALE = req('sub/data/featureScaleData')
var FSPELL = req('sub/data/featureSpellData')
var CD14 = req('sub/data/characterData')
var CD24 = req('sub/data/characterData2024')
var SPELLS = req('sub/data/spells')
var SPELL_META = req('sub/data/meta')
var SPELL_DLC = req('sub/data/spellsDlc')
var EQUIP = req('sub/data/equipment')
var SKF = req('sub/data/skillFeatData')
var SKP = req('sub/data/skillProfData')
var MAGIC = req('sub/data/magicItems')
var RACEBRANCH = req('sub/data/raceBranchData')
var BRIEF = req('sub/services/featureBrief')
var PICK_CURATED = FP.curatedList ? FP.curatedList() : null

/* ---------------- 工具 ---------------- */
var T = {}
var bad = []

function table(key, sheet, columns, rows, note) {
  var clean = rows.map(function (r) {
    return r.map(function (c) {
      if (c === null || c === undefined) return ''
      if (Array.isArray(c)) c = c.join('、')
      var s = String(c)
      if (s.indexOf('\ufffd') >= 0) bad.push(key)
      return s.replace(/\r\n?/g, '\n')
    })
  })
  T[key] = { sheet: sheet, columns: columns, rows: clean, note: note || '' }
}

function yn(b) { return b ? '是' : '否' }
function dash(s) { return (s === undefined || s === null || s === '') ? '—' : String(s) }

/* ---------------- 1. 法术 ---------------- */
var SPELL_COLS = ['法术ID', '版本', '中文名', '英文名', '拼音', '环阶', '环阶数', '学派', '施法时间', '施法距离',
  '成分', '持续时间', '伤害类型', '伤害', '作用区域', '豁免', '戏法强化', '升环', '职业', '仪式', '专注', '描述']

function spellRow(id, ed, n, p, py) {
  return [id, ed, n, p.nameEn, py || '', p.level, p.levelNum, p.school, p.castTime, p.range,
    p.components, p.duration, p.damageType, p.damage, p.area, p.save, p.upgrade, p.upcast,
    p.classes, yn(p.isRitual === true || p.isRitual === 'True'), yn(p.isConcentration === true || p.isConcentration === 'True'), p.desc]
}

var spellMain = []
SPELLS.spells.forEach(function (s) {
  ;['2014', '2024'].forEach(function (ed) {
    var p = s.editions[ed]
    if (p) spellMain.push(spellRow(s.key, ed, s.name, p, s.py))
  })
})
table('spell_main', '01_法术', SPELL_COLS, spellMain,
  '一行 = 一个法术的一个版本。同一法术两版内容独立成行，用「法术ID」串起来。来源 sub/data/spells.js（393 个法术）')

var spellDlc = []
SPELL_DLC.spells.forEach(function (s) {
  Object.keys(s.editions).forEach(function (k) {
    var p = s.editions[k]
    var row = spellRow(s.id, k === 'base' ? 'DLC' : k, s.name, p, s.py)
    // 在「职业」列后插入来源信息
    row.splice(19, 0, s.dlc, s.dlcName, (s.dlcSet || []).join('、'))
    spellDlc.push(row)
  })
})
table('spell_dlc', '02_法术_DLC',
  SPELL_COLS.slice(0, 19).concat(['来源代码', '来源书名', '来源集合']).concat(SPELL_COLS.slice(19)),
  spellDlc, '扩展书 / 第三方 / 模组新增法术。来源 sub/data/spellsDlc.js（175 条）')

// 统计
var statDims = {
  '环阶': {}, '学派': {}, '伤害类型': {}, '职业': {}, '仪式': {}, '专注': {}
}
var seen = {}
SPELLS.spells.forEach(function (s) {
  ;['2014', '2024'].forEach(function (ed) {
    var p = s.editions[ed]
    if (!p) return
    var k = s.key + '|' + ed
    if (seen[k]) return
    seen[k] = 1
    ;[['环阶', p.level], ['学派', p.school], ['伤害类型', p.damageType || '无'], ['仪式', yn(p.isRitual === true || p.isRitual === 'True')], ['专注', yn(p.isConcentration === true || p.isConcentration === 'True')]].forEach(function (kv) {
      statDims[kv[0]][kv[1]] = statDims[kv[0]][kv[1]] || { '2014': 0, '2024': 0 }
      statDims[kv[0]][kv[1]][ed]++
    })
    String(p.classes || '').split('、').forEach(function (c) {
      if (!c) return
      statDims['职业'][c] = statDims['职业'][c] || { '2014': 0, '2024': 0 }
      statDims['职业'][c][ed]++
    })
  })
})
var ORDER_LEVEL = ['戏法', '一环', '二环', '三环', '四环', '五环', '六环', '七环', '八环', '九环']
var statRows = []
Object.keys(statDims).forEach(function (dim) {
  var obj = statDims[dim]
  var keys = Object.keys(obj)
  if (dim === '环阶') keys.sort(function (a, b) { return ORDER_LEVEL.indexOf(a) - ORDER_LEVEL.indexOf(b) })
  else if (dim === '职业') keys.sort(function (a, b) { return (obj[b]['2014'] + obj[b]['2024']) - (obj[a]['2014'] + obj[a]['2024']) })
  else keys.sort(function (a, b) { return (obj[b]['2014'] + obj[b]['2024']) - (obj[a]['2014'] + obj[a]['2024']) })
  keys.forEach(function (k) {
    statRows.push([dim, k, obj[k]['2014'], obj[k]['2024'], obj[k]['2014'] + obj[k]['2024']])
  })
})
table('spell_stats', '03_法术统计', ['统计维度', '取值', '2014 条数', '2024 条数', '合计'], statRows,
  '按环阶 / 学派 / 伤害类型 / 职业 / 仪式 / 专注交叉统计（仅主表 393 个法术，不含 DLC）')

// 版本差异
var DIFF_FIELDS = [['level', '环阶'], ['school', '学派'], ['castTime', '施法时间'], ['range', '施法距离'],
  ['components', '成分'], ['duration', '持续时间'], ['damageType', '伤害类型'], ['damage', '伤害'],
  ['area', '作用区域'], ['save', '豁免'], ['upgrade', '强化'], ['upcast', '升环'], ['classes', '职业'],
  ['isRitual', '仪式'], ['isConcentration', '专注'], ['desc', '描述']]
var diffRows = []
var diffSummary = []
SPELLS.spells.forEach(function (s) {
  var a = s.editions['2014'], b = s.editions['2024']
  if (!a || !b) return
  var changed = []
  DIFF_FIELDS.forEach(function (f) {
    var va = String(a[f[0]] === undefined ? '' : a[f[0]])
    var vb = String(b[f[0]] === undefined ? '' : b[f[0]])
    if (va !== vb) {
      changed.push(f[1])
      diffRows.push([s.key, s.name, s.nameEn, f[1], dash(va), dash(vb), ''])
    }
  })
  if (changed.length) diffSummary.push([s.key, s.name, s.nameEn, changed.join('、'), changed.length])
})
table('spell_diff', '04_版本差异', ['法术ID', '中文名', '英文名', '差异字段', '2014 内容', '2024 内容', '备注'], diffRows,
  '只列出 2014 / 2024 两版内容不同的法术字段，逐字段对照；文本较长（如描述）会整段对比')
table('spell_diff2', '05_差异汇总', ['法术ID', '中文名', '英文名', '差异字段清单', '差异字段数'], diffSummary,
  '每个法术两版共有几处不同；只有 1 个版本的法术见 01_法术 的版本列')

/* ---------------- 2. 职业与特性 ---------------- */
function classesOf(ed) { return ed === '2014' ? CD14.classes : CD24.classes }

var clsRows = []
;['2014', '2024'].forEach(function (ed) {
  classesOf(ed).forEach(function (c) {
    var ca = c.casting || {}
    clsRows.push([ed, c.name, c.nameEn, dash(c.role), dash(c.primaryAttr), dash(c.spellType), dash(c.hitDie),
      dash(c.saveProf), dash(c.skillProf), dash(c.weaponProf), dash(c.toolProf), dash(c.armorProf),
      dash(c.equip), dash(c.subclassCat), yn(ca.canCast), dash(ca.type), dash(c.intro)])
  })
})
table('cls_main', '01_职业', ['版本', '职业', '英文名', '定位', '主属性', '施法类型', '生命骰', '豁免熟练', '技能熟练',
  '武器熟练', '工具熟练', '护甲熟练', '初始装备', '子职称谓', '可施法', '施法体系', '职业简介'], clsRows,
  '12 个职业 × 2 版。施法细节见「07_等级与施法」')

var subRows = []
;['2014', '2024'].forEach(function (ed) {
  classesOf(ed).forEach(function (c) {
    (c.subclasses || []).forEach(function (s) {
      var sc = (SKF.subclassCaster || {})[s.name]
      var caster = ''
      if (sc) caster = sc.ringType === 'third' ? '1/3 施法者（' + sc.spellClass + '法表）' : (sc.spellClass + ' 施法（气）')
      subRows.push([ed, c.name, s.name, s.nameEn, dash(s.category), dash(s.traits), caster, dash(s.desc)])
    })
  })
})
table('cls_sub', '02_子职', ['版本', '职业', '子职', '英文名', '类别', '特性概览', '施法者类型', '简介'], subRows,
  '子职清单与特性名一览。子职特性的正文在「03_职业特性」按「子职」列筛选')

var featRows = []
var briefRows = []
var seenBrief = {}
function collectFeat(ed) {
  var main = CF.main[ed] || {}
  var subs = CF.sub[ed] || {}
  Object.keys(main).forEach(function (cls) {
    (main[cls] || []).forEach(function (f) {
      var brief = FT.briefOf(ed, cls, '', f.name, f.desc) || ''
      var curated = BRIEF[ed + '|' + cls + '||' + f.name]
      featRows.push([ed, cls, '', f.lv, f.name, dash(f.en), dash(f.cat), dash(f.limit),
        curated ? '手写' : (brief ? '自动' : ''), dash(brief), dash(f.desc)])
      if (curated && !seenBrief[ed + '|' + cls + '||' + f.name]) {
        seenBrief[ed + '|' + cls + '||' + f.name] = 1
        briefRows.push([ed, cls, '', f.name, curated])
      }
    })
  })
  Object.keys(subs).forEach(function (cls) {
    Object.keys(subs[cls] || {}).forEach(function (sub) {
      (subs[cls][sub] || []).forEach(function (f) {
        var brief = FT.briefOf(ed, cls, sub, f.name, f.desc) || ''
        var curated = BRIEF[ed + '|' + cls + '|' + sub + '|' + f.name]
        featRows.push([ed, cls, sub, f.lv, f.name, dash(f.en), dash(f.cat), dash(f.limit),
          curated ? '手写' : (brief ? '自动' : ''), dash(brief), dash(f.desc)])
        var bk = ed + '|' + cls + '|' + sub + '|' + f.name
        if (curated && !seenBrief[bk]) { seenBrief[bk] = 1; briefRows.push([ed, cls, sub, f.name, curated]) }
      })
    })
  })
}
collectFeat('2014')
collectFeat('2024')
table('cls_feat', '03_职业特性', ['版本', '职业', '子职', '等级', '特性', '英文名', '类别', '限制', '摘要来源', '摘要', '描述'],
  featRows, '「子职」列为空 = 主职特性。摘要来源：手写 = featureBrief.js 人工凝练；自动 = 规则凝练；描述为原书全文')

table('feat_brief', '04_特性摘要', ['版本', '职业', '子职', '特性', '摘要'], briefRows,
  '人工凝练的简短摘要（sub/services/featureBrief.js，约 105 条）。改这里即可回写该 js')

// 分支选择
var pickRows = []
var boundSeen = {}
function collectPick(ed, cls, sub, list) {
  var subsOfCls = Object.keys(((CF.sub[ed] || {})[cls] || {}))
  var mainMerged = FT.mergeFeatureList(((CF.main[ed] || {})[cls] || []))
  var subMerged = sub ? FT.mergeFeatureList(((CF.sub[ed] || {})[cls] || {})[sub] || []) : []
  var siblings = mainMerged.concat(subMerged)
  // 用合并后的列表：同名特性在多个等级重复获得时，lvs 才有全部等级（专精 3/10 级）
  FT.mergeFeatureList(list).forEach(function (f) {
    var allDesc = f.descAll || f.desc
    var info = FP.parsePick({
      edition: ed, cls: cls, sub: sub, name: f.name, desc: f.desc, allDesc: allDesc,
      lv: f.lv, lvs: f.lvs || [f.lv], level: 20, siblings: siblings,
      subclasses: subsOfCls, proficient: []
    })
    if (!info) return
    // 与页面一致：同一职业的「选子职」类特性只留最早一条
    if (info.bound) {
      var bk2 = ed + '|' + cls
      if (boundSeen[bk2]) return
      boundSeen[bk2] = 1
    }
    var base = FP.parsePick({
      edition: ed, cls: cls, sub: sub, name: f.name, desc: f.desc, allDesc: allDesc,
      lv: f.lv, lvs: f.lvs || [f.lv], level: Number(f.lv) || 1, siblings: siblings,
      subclasses: subsOfCls, proficient: []
    })
    var src = '自动'
    if (PICK_CURATED) {
      var hitC = PICK_CURATED.some(function (c) {
        return c.ed === ed && c.cls === cls && (c.sub || '') === (sub || '') && c.name === f.name
      })
      if (hitC) src = '手写'
    }
    info.options.forEach(function (o) {
      // 表格里没有角色技能，去掉「未熟练」标记，只留属性
      var od = String(o.desc || '').replace(/ ?[·・] ?未熟练/g, '').replace(/（尚未熟练）/g, '').replace(/ ?[·・] ?已熟练/g, '')
      pickRows.push([ed, cls, sub, f.name, f.lv, info.title || '', info.bound === 'subclass' ? '由子职决定' : '',
        base ? base.count : '', info.count, info.mode === 'multi' ? '多选' : '单选',
        o.name, dash(o.en), dash(od), src])
    })
  })
}
;['2014', '2024'].forEach(function (ed) {
  var main = CF.main[ed] || {}, subs = CF.sub[ed] || {}
  Object.keys(main).forEach(function (cls) { collectPick(ed, cls, '', main[cls] || []) })
  Object.keys(subs).forEach(function (cls) {
    Object.keys(subs[cls] || {}).forEach(function (sub) { collectPick(ed, cls, sub, subs[cls][sub] || []) })
  })
})
table('cls_pick', '05_特性分支', ['版本', '职业', '子职', '特性', '等级', '选择标题', '绑定', '名额(获得时)', '名额(20级)',
  '模式', '选项', '选项英文', '选项说明', '识别来源'], pickRows,
  '一行 = 一个选项。同一特性的选项「名额」相同；「绑定=由子职决定」表示选项就是子职本身（奥术传承 / 神圣领域等），应到子职里选')

// 资源表（1-20 级展开）
var resRows = []
Object.keys(SCALE).forEach(function (ed) {
  var byCls = SCALE[ed] || {}
  Object.keys(byCls).forEach(function (cls) {
    (byCls[cls] || []).forEach(function (r) {
      var vals = []
      for (var lv = 1; lv <= 20; lv++) {
        var v = ''
        if (r.tier) {
          v = ''
          r.tier.forEach(function (t) { if (lv >= t[0]) v = t[1] })
        } else if (r.fn) {
          try { v = r.fn(lv, {}) } catch (e) { v = '' }
        } else if (r.modKey) {
          v = '属性调整值（至少 ' + (r.min || 1) + '）'
        }
        vals.push(v)
      }
      resRows.push([ed, cls, r.sub || '', r.name, dash(r.note)].concat(vals))
    })
  })
})
var RES_COLS = ['版本', '职业', '子职', '资源', '备注']
for (var i = 1; i <= 20; i++) RES_COLS.push('Lv' + i)
table('cls_res', '06_职业资源', RES_COLS, resRows,
  '职业资源随等级的值（气点 / 狂暴次数 / 偷袭骰 / 卓越骰等），Lv1~Lv20 逐级展开')

// 授予法术
var fsRows = []
;['2014', '2024'].forEach(function (ed) {
  ;(FSPELL[ed] || []).forEach(function (g) {
    (g.spells || []).forEach(function (s) {
      fsRows.push([ed, '职业特性', g.cls, dash(g.sub), dash(g.feature), g.mode === 'always' ? '始终准备' : '法表扩展',
        s.name, s.ringNum, s.atLv])
    })
  })
})
;['2014', '2024'].forEach(function (ed) {
  ;((FSPELL.race || {})[ed] || []).forEach(function (g) {
    (g.spells || []).forEach(function (s) {
      fsRows.push([ed, '种族', g.race, dash(g.sub), '种族天生法术', '始终准备', s.name, s.ringNum, s.atLv])
    })
  })
})
table('cls_spell', '07_特性授予法术', ['版本', '来源', '职业/种族', '子职/血系', '特性', '模式', '法术', '环阶', '获得等级'], fsRows,
  '职业特性 / 子职 / 种族授予的固定法术。「始终准备」不占准备位；「法表扩展」进可选列表')

// 等级与施法规则
var ruleRows = []
;['2014', '2024'].forEach(function (ed) {
  classesOf(ed).forEach(function (c) {
    var ca = c.casting || {}
    var asi = ((SKF.asiLevels || {})[ed] || {})[c.name] || ((SKF.asiLevels || {})[ed] || {})['魔契师（邪术师）'] || []
    var subLv = ((SKF.subclassLevel || {})[ed] || {})[c.name] || ((SKF.subclassLevel || {})[ed] || {})['魔契师（邪术师）'] || ''
    var epic = ((SKF.epicBoonLevel || {})[ed]) || ''
    ruleRows.push([ed, c.name, asi.join('、'), subLv, epic, dash(ca.changeRule), dash(ca.cantripRule)])
  })
})
table('cls_rule', '08_等级与施法', ['版本', '职业', '属性值提升等级', '子职选择等级', '传奇恩惠等级', '换法规则', '戏法规则'], ruleRows,
  '建卡与升级规则参数：属性值提升（ASI）等级、子职起始等级、法术更换规则')

/* ---------------- 3. 种族与背景 ---------------- */
var raceRows = []
;['2014', '2024'].forEach(function (ed) {
  ;(ed === '2014' ? CD14.races : CD24.races).forEach(function (r) {
    raceRows.push([ed, r.name, r.nameEn, dash(r.type), dash(r.size), dash(r.speed), dash(r.darkvision),
      dash(r.asi), dash(r.resist), dash(r.saveAdv), dash(r.innateSpell), dash(r.prof), dash(r.subraceNote),
      dash(r.role), dash(r.intro)])
  })
})
table('race_main', '01_种族', ['版本', '种族', '英文名', '生物类型', '体型', '速度', '黑暗视觉', '属性加值',
  '伤害抗性', '豁免优势', '天生法术', '熟练', '子种族', '定位', '简介'], raceRows, '9（2014）/ 10（2024）个种族')

var rtRows = []
;['2014', '2024'].forEach(function (ed) {
  ;(ed === '2014' ? CD14.races : CD24.races).forEach(function (r) {
    (r.traits || []).forEach(function (t) {
      rtRows.push([ed, t.race, dash(t.subrace), t.trait, dash(t.nameEn), dash(t.category), dash(t.effect), dash(t.limit), dash(t.level)])
    })
  })
})
table('race_trait', '02_种族特性', ['版本', '种族', '子种族', '特性', '英文名', '类别', '效果', '限制', '获得等级'], rtRows,
  '一行 = 一个种族特性。子种族为空 = 通用特性')

var rsRows = []
;['2014', '2024'].forEach(function (ed) {
  ;(ed === '2014' ? CD14.races : CD24.races).forEach(function (r) {
    (r.subraces || []).forEach(function (s) {
      rsRows.push([ed, s.race, s.name, dash(s.nameEn), dash(s.category), dash(s.asi), dash(s.lv1), dash(s.lv3), dash(s.lv5), dash(s.dmg), dash(s.desc)])
    })
  })
})
table('race_sub', '03_子种族', ['版本', '种族', '子种族', '英文名', '类别', '属性加值', '1级', '3级', '5级', '伤害', '说明'], rsRows,
  '亚种属性与分级能力。「伤害」列对龙裔有意义（吐息伤害类型）')

var dragonRows = Object.keys(RACEBRANCH.DRAGON || {}).map(function (name) {
  var d = RACEBRANCH.DRAGON[name]
  return [name, dash(d.dmg), dash(d.shape2014), dash(d.save2014), dash(RACEBRANCH.breathText(name, '2024'))]
})
table('race_dragon', '04_龙裔吐息', ['龙种', '伤害类型', '2014 吐息形状', '2014 豁免', '2024 吐息（形状 / 豁免）'], dragonRows,
  '龙裔选龙种后的具体数值（data/raceBranchData.js）。2024 版形状每次喷吐时任选、统一敏捷豁免')

var bgRows = (SKF.backgrounds || []).map(function (b) {
  return ['通用', b.name, b.nameEn, (b.skills || []).map(function (k) {
    return (SKP.SKILL_DESC[k] && SKP.SKILL_DESC[k].name) || k
  }).join('、'), dash(b.feat), dash(b.desc)]
})
table('bg_main', '05_背景', ['版本', '背景', '英文名', '技能熟练', '专长', '说明'], bgRows,
  '13 个背景（data/skillFeatData.js backgrounds）。「专长」为 2024 起源专长口径')

/* ---------------- 4. 技能与专长 ---------------- */
var skillRows = SKP.SKILL_ORDER.map(function (k, i) {
  var d = SKP.SKILL_DESC[k] || {}
  return [i + 1, k, dash(d.name), dash(d.nameEn), dash(d.attr), dash(d.desc14), dash(d.desc24)]
})
table('skill_main', '01_技能', ['序号', 'key', '技能', '英文名', '关联属性', '2014 用法描述', '2024 用法描述'], skillRows,
  '18 项技能。「key」是与职业技能池、背景联动的标识，勿改')

var poolRows = []
;['2014', '2024'].forEach(function (ed) {
  var pools = (SKP.CLASS_POOLS || {})[ed] || {}
  Object.keys(pools).forEach(function (cls) {
    var p = pools[cls] || {}
    var names = (p.pool || []).map(function (k) { return (SKP.SKILL_DESC[k] && SKP.SKILL_DESC[k].name) || k })
    var clsDef = classesOf(ed).filter(function (c) { return c.name === cls })[0] || {}
    poolRows.push([ed, cls, dash(clsDef.skillProf), p.any ? '任意技能' : '限定列表', names.join('、'), (p.pool || []).join('、')])
  })
})
table('skill_pool', '02_职业技能池', ['版本', '职业', '可选数量（原文）', '池类型', '技能池（中文）', '技能池（key）'], poolRows,
  '建卡时本职技能熟练的可选范围。池类型=任意技能表示全 18 项任选')

var subSkillRows = []
;['2014', '2024'].forEach(function (ed) {
  ;((SKP.SUBCLASS_SKILLS || {})[ed] || []).forEach(function (x) {
    var names = x.pool ? x.pool.map(function (k) { return (SKP.SKILL_DESC[k] && SKP.SKILL_DESC[k].name) || k }).join('、') : '任意技能'
    subSkillRows.push([ed, x.className, x.subclass, x.count, names, dash(x.note)])
  })
})
table('skill_sub', '03_子职技能授予', ['版本', '职业', '子职', '数量', '可选范围', '说明'], subSkillRows,
  '子职额外授予的技能熟练（知识领域、自然领域、逸闻学院等）')

var bonusRows = []
;['2014', '2024'].forEach(function (ed) {
  ;((SKP.CLASS_BONUS_SKILLS || {})[ed] || []).forEach(function (x) {
    var names = x.pool ? x.pool.map(function (k) { return (SKP.SKILL_DESC[k] && SKP.SKILL_DESC[k].name) || k }).join('、') : '任意技能'
    bonusRows.push([ed, x.className, x.level, dash(x.feature), x.count, names, dash(x.note)])
  })
})
table('skill_bonus', '04_职业加成技能', ['版本', '职业', '获得等级', '来源特性', '数量', '可选范围', '说明'], bonusRows,
  '职业特性额外给的技能熟练（如 2024 野蛮人「原初学识」）')

function featTable(ed, list, sheet, note) {
  var rows = list.map(function (f) {
    var from = ((SKF.featSource || {})[f.name] || {}).from || []
    return [f.name, f.nameEn, dash(f.cat), dash(f.prereq), dash(f.level), dash(f.attrBonus), dash(f.desc), from.join('、')]
  })
  table('feat_' + ed, sheet, ['专长', '英文名', '类别', '前提', '等级', '属性加值', '效果描述', '可获职业'], rows, note)
}
featTable('2014', SKF.feats2014 || [], '05_专长_2014', '2014 版专长（43 条）：通用 / 战斗专长')
featTable('2024', SKF.feats2024 || [], '06_专长_2024', '2024 版专长（65 条）：起源 10 + 通用 43 + 传奇恩惠 12')

/* ---------------- 5. 装备 ---------------- */
var wRows = []
EQUIP.weapons.forEach(function (w) {
  ;['2014', '2024'].forEach(function (ed) {
    var e = w.editions[ed]
    if (!e) return
    wRows.push([w.id, ed, w.name, w.nameEn, w.py, dash(e.category), dash(e.range), dash(e.damage), dash(e.damageType),
      dash(e.price), dash(e.weight), dash(e.propertyText), dash(e.mastery),
      yn(e.reach), yn(e.twoHanded), yn(e.finesse), yn(e.light), yn(e.heavy), yn(e.thrown), yn(e.ammunition), yn(e.loading),
      yn(e.versatile), yn(e.special)])
  })
})
table('eq_weapon', '01_武器', ['ID', '版本', '名称', '英文名', '拼音', '分类', '远近', '伤害', '伤害类型', '价格', '重量',
  '属性', '精通', '触及', '双手', '灵巧', '轻型', '重型', '投掷', '弹药', '装填', '双手变体', '特殊'], wRows,
  '39 种武器 × 2 版。布尔列用于筛「灵巧武器」「重型武器」等')

var aRows = []
EQUIP.armors.forEach(function (a) {
  ;['2014', '2024'].forEach(function (ed) {
    var e = a.editions[ed]
    if (!e) return
    aRows.push([a.id, ed, a.name, a.nameEn, a.py, dash(e.category), dash(e.ac), dash(e.strength), dash(e.stealth), dash(e.weight), dash(e.price)])
  })
})
table('eq_armor', '02_护甲', ['ID', '版本', '名称', '英文名', '拼音', '分类', 'AC', '力量需求', '隐匿劣势', '重量', '价格'], aRows,
  '13 种护甲 / 盾牌 × 2 版')

var gRows = []
EQUIP.gear.forEach(function (g) {
  ;['2014', '2024'].forEach(function (ed) {
    var e = g.editions[ed]
    if (!e) return
    gRows.push([g.id, ed, g.name, g.nameEn, g.py, dash(e.price), dash(e.weight), yn(e.isPack), dash(e.desc)])
  })
})
table('eq_gear', '03_冒险用品', ['ID', '版本', '名称', '英文名', '拼音', '价格', '重量', '是否套装', '说明'], gRows,
  '冒险用品 / 工具 / 套装。2024 只收录有变化的条目')

table('eq_wprop', '04_武器属性', ['属性', '说明'], (EQUIP.weaponProps || []).map(function (x) { return [x.name, x.desc] }),
  '武器属性关键词手册（轻型 / 灵巧 / 重型 …）')
table('eq_mastery', '05_武器精通', ['精通', '说明'], (EQUIP.mastery || []).map(function (x) { return [x.name, x.desc] }),
  '2024 武器精通词条（缓速 / 推击 / 迅击 …）')
table('eq_anote', '06_护甲说明', ['条目', '说明'], (EQUIP.armorNotes || []).map(function (x) { return [x.name, x.desc] }),
  '护甲与盾牌相关规则补充')

/* ---------------- 6. 魔法物品 ---------------- */
var miRows = []
MAGIC.items.forEach(function (m) {
  ;['2014', '2024'].forEach(function (ed) {
    var e = m.editions[ed]
    if (!e) return
    miRows.push([m.id, ed, m.name, m.nameEn, m.py, m.src, dash(m.cat), dash(e.rarity), dash(e.attune), dash(e.price), yn(m.srd), dash(m.desc)])
  })
})
table('mi_main', '01_魔法物品', ['ID', '版本', '名称', '英文名', '拼音', '来源代码', '分类', '稀有度', '需同调', '价格', 'SRD', '描述'], miRows,
  '一行 = 一个物品的一个版本。来源代码见「02_来源」')

table('mi_src', '02_来源', ['代码', '名称', '简称'], (MAGIC.sources || []).map(function (s) { return [s.code, s.name, s.short] }),
  '魔法物品来源书代号（DMG=城主指南，其余为扩展书）')

var miCatRows = []
;(MAGIC.categories || []).forEach(function (c) {
  var n14 = MAGIC.items.filter(function (m) { return m.cat === c && m.editions['2014'] }).length
  var n24 = MAGIC.items.filter(function (m) { return m.cat === c && m.editions['2024'] }).length
  miCatRows.push(['分类', c, n14, n24, n14 + n24])
})
;(MAGIC.rarities || []).forEach(function (r) {
  var n14 = MAGIC.items.filter(function (m) { return m.editions['2014'] && m.editions['2014'].rarity === r }).length
  var n24 = MAGIC.items.filter(function (m) { return m.editions['2024'] && m.editions['2024'].rarity === r }).length
  miCatRows.push(['稀有度', r, n14, n24, n14 + n24])
})
table('mi_stat', '03_分类与稀有度', ['维度', '取值', '2014 条数', '2024 条数', '合计'], miCatRows, '魔法物品的分类与稀有度分布')

/* ---------------- 输出 ---------------- */
var ts = new Date()
function pad(n) { return (n < 10 ? '0' : '') + n }
var stamp = ts.getFullYear() + pad(ts.getMonth() + 1) + pad(ts.getDate()) + '_' + pad(ts.getHours()) + pad(ts.getMinutes()) + pad(ts.getSeconds())
var outDir = path.join('D:/dnd_XCX/project/.sheet-materials', stamp)
fs.mkdirSync(outDir, { recursive: true })

function lc(n) { return (n < 10 ? '0' : '') + n }
var meta = {
  generatedAt: ts.getFullYear() + '-' + lc(ts.getMonth() + 1) + '-' + lc(ts.getDate()) + ' ' +
    lc(ts.getHours()) + ':' + lc(ts.getMinutes()) + ':' + lc(ts.getSeconds()),
  source: 'project_dnd_wx 静态数据（主包 services/ + 分包 sub/）',
  tables: Object.keys(T).map(function (k) {
    return { key: k, sheet: T[k].sheet, cols: T[k].columns.length, rows: T[k].rows.length, note: T[k].note }
  })
}
fs.writeFileSync(path.join(outDir, 'dnd_data.json'), JSON.stringify({ meta: meta, tables: T }, null, 0), 'utf8')

console.log('目录：' + outDir)
meta.tables.forEach(function (t) {
  console.log('  ' + t.sheet.padEnd(16, ' ') + String(t.rows).padStart(6, ' ') + ' 行 × ' + String(t.cols).padStart(2, ' ') + ' 列   ' + t.key)
})
if (bad.length) {
  var uniq = {}
  bad.forEach(function (k) { uniq[k] = (uniq[k] || 0) + 1 })
  console.log('\n含替换字符(U+FFFD)的单元格：' + JSON.stringify(uniq))
} else {
  console.log('\n编码检查：无 U+FFFD 替换字符')
}
