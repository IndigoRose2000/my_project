// 人物建卡页：博德之门风格的类目 / 选项式建卡界面（静态数据，不依赖云服务）
// 数据来源：data/characterData.js（2014 职业特点 / 种族指南）、data/characterData2024.js（2024 版）、data/skillFeatData.js（技能专长）
var svc = require('../../services/spellService')
var CHAR2014 = require('../../data/characterData')
var CHAR2024 = require('../../data/characterData2024')
var SKF = require('../../data/skillFeatData')
var store = require('../../services/characterStore')
var MC = require('../../services/multiclassService')
var SR = require('../../services/skillRulesService')
var SD = require('../../data/skillProfData')
var CF = require('../data/classFeatureData')
var FSD = require('../data/featureSpellData')
var RB = require('../../data/raceBranchData')
var FT = require('../../services/featureText')
var FP = require('../../services/featurePick')
var entry = require('../../services/entryGuard')
var app = getApp()

// 类目顺序：属性 → 种族 → 种族特性 → 职业 → 子职 → 职业特性 → 背景 → 专长 → 法术
// 技能熟练不再是独立步骤，改在「职业」类目下按职业分组选择
var CATEGORIES = [
  { key: 'ability', label: '属性', icon: '◉' },
  { key: 'race', label: '种族', icon: '◈' },
  { key: 'raceFeature', label: '种族特性', title: '种族特性', icon: '◇' },
  { key: 'class', label: '职业', icon: '⚔' },
  { key: 'subclass', label: '子职', icon: '❖' },
  { key: 'feature', label: '职业特性', title: '职业特性', icon: '✹' },
  { key: 'background', label: '背景', icon: '✦' },
  { key: 'feat', label: '专长', icon: '✧' },
  { key: 'spell', label: '法术', icon: '✵' }
]

// 属性：最低 3（掷骰法最低值），最高 30（不设点数购买扣费）
var ABILITY_MIN = 3
var ABILITY_MAX = 30

// 种族：直接用参考数据（按版本分别构建）
function buildRaces(ch) {
  return ch.races.map(function (r) {
    var attrs = []
    if (r.asi) attrs.push('属性：' + r.asi)
    if (r.size) attrs.push(r.size)
    if (r.speed) attrs.push('速度 ' + r.speed)
    if (r.darkvision && r.darkvision !== '—') attrs.push('黑暗视觉 ' + r.darkvision)
    return { name: r.name, desc: attrs.join(' · '), data: r }
  })
}

// 职业：直接用参考数据（按版本分别构建）
function buildClasses(ch) {
  return ch.classes.map(function (c) {
    var attrs = []
    if (c.primaryAttr) attrs.push('主属性 ' + c.primaryAttr)
    if (c.hitDie) attrs.push('生命骰 ' + c.hitDie)
    if (c.spellType) attrs.push(c.spellType)
    // 兼职先决：单一属性 / 任一属性（战士）/ 两项属性（武僧·圣武士·游侠）
    var need = MC.prereqBrief(c.name)
    if (need) attrs.push('兼职需 ' + need)
    return { name: c.name, desc: attrs.join(' · '), data: c }
  })
}

var RACES_BY_EDITION = { '2014': buildRaces(CHAR2014), '2024': buildRaces(CHAR2024) }
var CLASSES_BY_EDITION = { '2014': buildClasses(CHAR2014), '2024': buildClasses(CHAR2024) }

// 当前版本的种族 / 职业 / 角色数据
function charData(edition) {
  return edition === '2024' ? CHAR2024 : CHAR2014
}
function racesOf(edition) {
  return RACES_BY_EDITION[edition] || RACES_BY_EDITION['2014']
}
function classesOf(edition) {
  return CLASSES_BY_EDITION[edition] || CLASSES_BY_EDITION['2014']
}

// 只有真正的子职才进「子职」列表：魔契师的「魔能祈唤」是祈唤选项，不是子职
var NOT_SUBCLASS = ['魔能祈唤', '魔能祈唤选项']
function subclassesOf(clsData) {
  var list = (clsData && clsData.subclasses) || []
  return list.filter(function (s) {
    return NOT_SUBCLASS.indexOf(s.name) < 0 && NOT_SUBCLASS.indexOf((s.name || '').replace(/选项$/, '')) < 0
  })
}

// 背景：用技能专长数据（含熟练技能）
var BACKGROUNDS = SKF.backgrounds.map(function (b) {
  var skillNames = b.skills.map(function (k) {
    var s = SKF.skills.filter(function (x) { return x.key === k })[0]
    return s ? s.name : k
  })
  return { name: b.name, desc: '熟练：' + skillNames.join('、') + (b.desc ? ' · ' + b.desc : '') }
})

// 专长：按版本取清单（2014 / 2024 的专长、前置条件与属性提升不同），带推荐职业
function featsOf(edition) {
  return SKF.featsOf(edition).map(function (f) {
    var src = SKF.featSource[f.name]
    var from = src && src.from ? (src.from.indexOf('*') > -1 ? '' : src.from.join('、')) : ''
    var cat = f.cat && f.cat !== '通用' ? f.cat + ' · ' : ''
    var note = f.cat === '起源' ? '（起源专长：通常由背景给予）' : ''
    var desc = cat + f.desc + note + (from ? '　推荐：' + from : '')
    return { name: f.name, desc: desc, prereq: f.prereq, attrBonus: f.attrBonus, cat: f.cat || '' }
  })
}

function abilityModifier(v) {
  var m = Math.floor((v - 10) / 2)
  return m >= 0 ? '+' + m : '' + m
}

/* ------------------------------------------------------------------ *
 * 法术环位解锁规则（按职业 + 等级）
 * ------------------------------------------------------------------ */
var FULL_CASTER_LEVEL = { 0: 1, 1: 1, 2: 3, 3: 5, 4: 7, 5: 9, 6: 11, 7: 13, 8: 15, 9: 17 }
var HALF_CASTER_LEVEL = { 1: 2, 2: 5, 3: 9, 4: 13, 5: 17 }
// 1/3 施法者（奥法骑士、诡术师）：1 环 3 级、2 环 7 级、3 环 13 级、4 环 19 级
var THIRD_CASTER_LEVEL = { 1: 3, 2: 7, 3: 13, 4: 19 }

var HALF_CASTERS = { '圣武士': true, '游侠': true, '奇械师': true }
var SPELL_CLASS_NAMES = ['牧师', '魔契师', '法师', '吟游诗人', '术士', '德鲁伊', '奇械师', '游侠', '圣武士']

var CLASS_TO_SPELL_CLASS = {
  '魔契师（邪术师）': '魔契师',
  '魔契师': '魔契师'
}

function spellClassName(clsName) {
  return CLASS_TO_SPELL_CLASS[clsName] || clsName
}

// 查 SKF（技能/专长/ASI/子职门槛）表所用的职业名：2024 版「魔契师」归一为 SKF 的「魔契师（邪术师）」
function skfClassName(clsName) {
  if (clsName === '魔契师') return '魔契师（邪术师）'
  return clsName
}

// 子职解锁等级（按版本）：2014 牧师 1 / 德鲁伊 2 / 法师 2 / 术士 1 / 魔契师 1；2024 全职业统一 3 级
function subclassLevelOf(clsName, edition) {
  var table = SKF.subclassLevel[edition] || SKF.subclassLevel['2014']
  var lv = table[skfClassName(clsName)]
  return lv === undefined ? 3 : lv
}

/* ------------------------------------------------------------------ *
 * 职业特性（狂暴 / 至圣斩 / 引导神力 等）数据查询
 * 数据源：sub/data/classFeatureData.js（由职业特点表 + 子职 HTML 生成）
 * ------------------------------------------------------------------ */

// 两版职业命名差异：2014 邪术师在子职表里写作「邪术师」，职业表写作「魔契师（邪术师）」
function featureKeyList(clsName) {
  if (clsName === '魔契师（邪术师）' || clsName === '魔契师') {
    return ['魔契师（邪术师）', '魔契师', '邪术师']
  }
  return [clsName]
}

function pickKey(obj, keys) {
  if (!obj) return null
  for (var i = 0; i < keys.length; i++) {
    if (obj[keys[i]]) return keys[i]
  }
  return null
}

// 某职业的本职特性列表（按版本）
function classFeatures(edition, clsName) {
  var group = CF.main[edition] || CF.main['2014']
  var k = pickKey(group, featureKeyList(clsName))
  return k ? group[k] : []
}

// 某职业 + 子职的特性列表（按版本）
function subclassFeatures(edition, clsName, subName) {
  if (!subName) return []
  var group = CF.sub[edition] || CF.sub['2014']
  var k = pickKey(group, featureKeyList(clsName))
  if (!k) return []
  var subs = group[k]
  return subs[subName] || []
}

// 把特性列表折叠为弹窗文本：同名同文合并等级，同名不同文分行列出
function _collapseFeatures(feats) {
  var order = []
  var byName = {}
  ;(feats || []).forEach(function (f) {
    if (!byName[f.name]) {
      byName[f.name] = []
      order.push(f.name)
    }
    byName[f.name].push(f)
  })
  return order.map(function (name) {
    var list = byName[name]
    var en = list[0].en || ''
    var descs = []
    list.forEach(function (f) {
      var d = FT.formatDescLines(f.desc) || ''
      var hit = descs.filter(function (x) { return x.text === d })[0]
      if (hit) hit.lvs.push(f.lv)
      else descs.push({ text: d, lvs: [f.lv] })
    })
    return descs.map(function (d, i) {
      var lvText = d.lvs.join('、')
      var head = name + (i === 0 && en ? ' ' + en : '') + '（第' + lvText + '级）'
      return head + '：' + d.text
    }).join('\n')
  }).filter(Boolean).join('\n')
}

// 选项型伪子职（魔能祈唤 / 超魔法选项）→ 对应本职特性名
var PSEUDO_SUB_FEAT = {
  '魔能祈唤': '魔能祈唤',
  '魔能祈唤选项': '魔能祈唤',
  '超魔法选项': '超魔法'
}

// 判断某职业在指定等级能否使用某环位法术
function canUseLevel(clsName, level, levelNum) {
  var sc = spellClassName(clsName)
  if (SPELL_CLASS_NAMES.indexOf(sc) < 0) return false
  var table = HALF_CASTERS[sc] ? HALF_CASTER_LEVEL : FULL_CASTER_LEVEL
  var need = table[levelNum]
  if (need === undefined) return false
  return level >= need
}

// 某职业在指定等级可用的最高环位
function maxRing(clsName, level) {
  var sc = spellClassName(clsName)
  if (SPELL_CLASS_NAMES.indexOf(sc) < 0) return -1
  var table = HALF_CASTERS[sc] ? HALF_CASTER_LEVEL : FULL_CASTER_LEVEL
  var max = -1
  for (var ring in table) {
    if (Object.prototype.hasOwnProperty.call(table, ring)) {
      if (level >= table[ring] && Number(ring) > max) max = Number(ring)
    }
  }
  return max
}

Page({
  data: {
    statusStyle: '',
    topStyle: '',
    isLandscape: false,
    isWide: false,
    theme: 'dark',
    edition: '2014',

    name: '',
    level: 1,
    levelRange: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
    levelIndex: 0,

    categories: CATEGORIES,
    activeCat: 'ability',
    activeLabel: '属性',
    // 统一选择弹窗（替代原生 picker；kind = level / spellRing / spellSchool / subclass / raceBranch）
    picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0, multi: false, limit: 0, picked: [] },
    // 种族特性分组（特性类目顶部）
    raceFeatureGroup: null,
    rows: [],
    spellQuery: '',
    spellOptions: [],
    spellHint: '',
    // 法术筛选：环位 / 学派 / 顺序倒序
    spellRingRange: ['全部环位'],
    spellRingIndex: 0,
    spellSchoolRange: ['全部学派'],
    spellSchoolIndex: 0,
    spellDesc: false,
    // 可装配法术上限（按职业规则计算）与已占用数量
    spellLimit: 0,
    spellCount: 0,
    spellLimitText: '',
    spellLimitDetail: '',

    // 技能熟练：全部技能（含来源属性），按职业/子职/专长/种族/背景规则限制
    skillOptions: [],
    skillHint: '',
    skillLimit: 0,
    skillCount: 0,
    skillUsage: '',
    // 职业下方的分职业技能选择区
    classSkillGroups: [],
    // 背景 / 种族自动获得的固定技能（只读灰框）
    autoSkillList: [],
    // 技能详情弹窗
    skillDetail: null,

    // 职业特性（按职业 + 子职，按等级展示）：[{ name, level, items:[...], ... }]
    featureGroups: [],
    // 职业特性头部徽标：已获得 / 总计
    featureAcquired: 0,
    featureTotal: 0,

    // 多职业（兼职）列表：[{ name, level, subclass }]，总等级 = 各职业等级之和
    classes: [],
    classSum: 0,
    classPrereq: { ok: true, issues: [] },

    selections: {
      race: '', class: '', background: '', subclass: '', feat: [], spell: [], skill: [],
      featureChoice: {}
    },
    abilities: [
      { key: 'str', label: '力量', short: 'STR', value: 10 },
      { key: 'dex', label: '敏捷', short: 'DEX', value: 10 },
      { key: 'con', label: '体质', short: 'CON', value: 10 },
      { key: 'int', label: '智力', short: 'INT', value: 10 },
      { key: 'wis', label: '感知', short: 'WIS', value: 10 },
      { key: 'cha', label: '魅力', short: 'CHA', value: 10 }
    ],

    // 是否已解锁专长（任意职业达到首个属性提升等级即可，不要求恰好在该等级）
    isAsiLevel: false,
    // 本轮是否新到 2024 的 19 级传奇恩惠门槛（徽标提示用）
    isEpicBoonLevel: false,
    // 规则名额：各职业「已达到」的属性提升等级数 + 传奇恩惠数之和
    featCapacity: 0,
    // 已选专长数
    featCount: 0,
    // 专长已用数（与 featCount 同步，兼容旧存档字段）
    featUsedThisLevel: 0,
    // 自由模式：忽略规则名额，可直接选/取消任意专长（规则外，仅工具便利）
    featFreeMode: false,
    // 专长名额说明
    featHint: '',
    // 专长名额条标题
    featBarTitle: '专长未解锁',
    // 子职是否已解锁
    subclassUnlocked: false,
    // 当前等级提示
    levelNote: '',

    // 兼职规则派生信息
    mcGuide: '',
    mcCaster: null,
    mcProficiencies: [],
    mcConflicts: [],
    mcSlots: [],
    mcSlotText: '',
    mcProfBonus: 2,
    // 每个职业的子职名称列表（与 classes 顺序一致），供 picker 使用
    classSubRanges: [],
    classSubIndex: [],

    chips: [],
    scrollTop: 0,
    showTop: false,
    // 选项详情弹窗数据（title/subtitle/sections）
    detail: null
  },

  onLoad: function () {
    // 入口兜底：非主页冷启动一律回主页
    if (entry.guardHome()) return
    this.computeLayout()
    this.applyTheme()
    // 恢复上次停留的版本，再读该版本自己的缓存（5e / 5.5e 分开存，互不覆盖）
    var ed = store.lastEdition() || this.data.edition
    this.setData({ edition: ed })
    var saved = store.load(ed)
    if (saved) this._applySaved(saved, ed)
    this._rebuildAll()
  },

  /** 把某版本的记录写入页面状态（无记录时用默认值） */
  _applySaved: function (saved, edition) {
    var d = store.defaultState()
    var st = saved || d
    this.setData({
      edition: edition,
      name: st.name || '',
      level: st.level || 1,
      levelIndex: (st.level || 1) - 1,
      classes: st.classes || [],
      selections: st.selections || d.selections,
      abilities: (st.abilities || d.abilities).map(function (a) {
        a.mod = abilityModifier(a.value)
        return a
      }),
      featFreeMode: !!st.featFreeMode,
      featUsedThisLevel: st.featUsedThisLevel || 0,
      detail: null,
      spellQuery: '',
      scrollTop: 0,
      showTop: false
    })
  },

  /** 载入记录后统一重算派生数据 */
  _rebuildAll: function () {
    this.refreshMulticlass()
    // 旧存档里可能存有超出名额的技能，载入后先按规则校正
    this._syncSkillSelection()
    this.buildSpellOptions(this.data.spellQuery)
    this.buildSkillOptions()
    this.buildRaceFeatures()
    this.buildFeatureGroups()
    this.buildRows()
    this.refreshLevelGates()
    this.syncPreview()
  },

  onShow: function () {
    this.applyTheme()
  },

  onResize: function () {
    this.computeLayout()
  },

  applyTheme: function () {
    this.setData({ theme: app.getTheme() })
  },

  /* ================================================================== *
   * 兼职（Multiclassing）
   * classes = [{ name, level, subclass }]；总等级 = 各职业等级之和。
   * 主职业 = classes[0]，与 selections.class / selections.subclass 保持同步。
   * ================================================================== */

  /** 由 classes 派生总等级、主职业字段、先决校验、施法/熟练项/冲突提示 */
  refreshMulticlass: function () {
    var classes = this.data.classes || []
    var sum = MC.totalLevel(classes)
    var prereq = MC.checkPrerequisites(classes, this.data.abilities, this.data.edition)
    var caster = MC.calcSpellcasting(classes, this.data.edition)
    var main = classes.length ? classes[0] : null
    var self = this
    var subRanges = []
    var subIndex = []
    classes.forEach(function (c) {
      var clsData = classesOf(self.data.edition).filter(function (x) { return x.name === c.name })[0]
      var subs = subclassesOf(clsData && clsData.data)
      subRanges.push(subs.map(function (s) { return s.name }))
      var si = -1
      for (var i = 0; i < subs.length; i++) { if (subs[i].name === c.subclass) { si = i; break } }
      subIndex.push(si)
    })

    // 法术位可读文本
    var slotLv = ['1环', '2环', '3环', '4环', '5环', '6环', '7环', '8环', '9环']
    var slotText = caster.slots.map(function (n, i) {
      return n > 0 ? slotLv[i] + '×' + n : null
    }).filter(Boolean).join(' · ')

    var sel = this.data.selections
    var nextSel = {}
    for (var k in sel) {
      if (Object.prototype.hasOwnProperty.call(sel, k)) nextSel[k] = Array.isArray(sel[k]) ? sel[k].slice() : sel[k]
    }
    nextSel.class = main ? main.name : ''
    nextSel.subclass = main ? (main.subclass || '') : ''

    var patch = {
      classSum: sum,
      selections: nextSel,
      classPrereq: prereq,
      mcGuide: MC.guideText(this.data.edition),
      mcCaster: caster,
      mcSlots: caster.slots,
      mcProficiencies: MC.multiclassProficiencies(classes),
      mcConflicts: MC.featureConflicts(classes, this.data.edition),
      mcSlotText: slotText,
      mcProfBonus: MC.proficiencyBonus(classes),
      classSubRanges: subRanges,
      classSubIndex: subIndex
    }
    // 有职业时，等级严格等于各职业等级之和；无职业时保留用户已选等级
    if (sum > 0) {
      patch.level = sum
      patch.levelIndex = Math.max(0, Math.min(19, sum - 1))
    }
    this.setData(patch)
  },

  /** 点击「职业」类目中的职业：主职业未定则设为主职业，否则加入兼职列表 */
  onPickClass: function (e) {
    var name = e.currentTarget.dataset.name
    if (!name) return
    var classes = (this.data.classes || []).slice()
    var idx = -1
    for (var i = 0; i < classes.length; i++) {
      if (classes[i].name === name) { idx = i; break }
    }
    var self = this

    // 已是主职业：取消（清空）
    if (idx === 0) {
      wx.showModal({
        title: '移除主职业',
        content: '移除「' + name + '」将清空所有已选职业，确定继续？',
        confirmColor: '#D4AF37',
        success: function (res) {
          if (!res.confirm) return
          self.setData({ classes: [] }, function () { self._afterClassChange() })
        }
      })
      return
    }
    // 已在兼职列表：取消该兼职
    if (idx > 0) {
      wx.showModal({
        title: '移除兼职',
        content: '移除兼职职业「' + name + '」？其等级将归并到主职业。',
        confirmColor: '#D4AF37',
        success: function (res) {
          if (!res.confirm) return
          var removed = classes.splice(idx, 1)[0]
          classes[0].level = Math.min(20, (Number(classes[0].level) || 1) + (Number(removed.level) || 1))
          self.setData({ classes: classes }, function () { self._afterClassChange() })
        }
      })
      return
    }
    // 新增职业：等级 1，需保证总等级不超过 20
    if (classes.length === 0) {
      // 首个职业继承当前已选等级（默认 1）
      classes.push({ name: name, level: Math.max(1, Math.min(20, Number(this.data.level) || 1)), subclass: '' })
    } else {
      var sum = MC.totalLevel(classes)
      if (sum >= 20) {
        wx.showToast({ title: '总等级已达 20 级上限', icon: 'none' })
        return
      }
      classes.push({ name: name, level: 1, subclass: '' })
    }
    this.setData({ classes: classes }, function () {
      self._afterClassChange()
      // 先决不满足时给出提示
      var prereq = self.data.classPrereq
      if (!prereq.ok) {
        var last = prereq.issues[prereq.issues.length - 1]
        wx.showToast({ title: last.text || (last.name + ' 需 ' + last.need), icon: 'none', duration: 2600 })
      }
    })
  },

  /** 调整某职业的等级（兼职）：主职业吸收差额，保持总等级不变 */
  onClassLevelDelta: function (e) {
    var idx = Number(e.currentTarget.dataset.index)
    var delta = Number(e.currentTarget.dataset.delta)
    var classes = (this.data.classes || []).slice()
    if (idx < 0 || idx >= classes.length) return
    var target = classes[idx]
    var newLv = (Number(target.level) || 1) + delta
    if (newLv < 1 || newLv > 20) return

    if (idx === 0) {
      // 主职业升降：余额全部落到最后一个兼职职业；若无兼职则直接改总等级
      if (classes.length === 1) {
        classes[0].level = newLv
        if (MC.totalLevel(classes) > 20) return
      } else {
        var others = MC.totalLevel(classes) - (Number(classes[0].level) || 1)
        var maxMain = 20 - others
        if (newLv > maxMain) {
          wx.showToast({ title: '总等级不能超过 20', icon: 'none' })
          return
        }
        classes[0].level = newLv
        this.setData({ classes: classes, level: MC.totalLevel(classes) }, function () {
          this._afterClassChange({ skipLevelSync: true })
        })
        return
      }
    } else {
      // 兼职职业升降：主职业反向调整以保持总等级
      var main = classes[0]
      var mainNew = (Number(main.level) || 1) - delta
      if (mainNew < 1) {
        wx.showToast({ title: '主职业等级不足，无法再分配', icon: 'none' })
        return
      }
      target.level = newLv
      main.level = mainNew
    }

    this.setData({ classes: classes }, function () { this._afterClassChange() })
  },

  /** 修改某职业子职：picker 触发，data-index 指定职业 */
  onClassSubclassChange: function (e) {
    var idx = Number(e.currentTarget.dataset.index)
    var classes = (this.data.classes || []).slice()
    if (idx < 0 || idx >= classes.length) return
    var cls = classes[idx]
    // 该职业在子职等级解锁前不允许选择
    var subLv = subclassLevelOf(cls.name, this.data.edition)
    if ((Number(cls.level) || 1) < subLv) {
      wx.showToast({ title: cls.name + ' 需达 ' + subLv + ' 级选子职', icon: 'none' })
      return
    }
    var clsData = classesOf(this.data.edition).filter(function (c) { return c.name === cls.name })[0]
    var subs = subclassesOf(clsData && clsData.data)
    var pick = subs[Number(e.detail.value)]
    if (!pick) return
    classes[idx].subclass = pick.name
    this.setData({ classes: classes }, function () { this._afterClassChange() })
  },

  /** 职业变化后的统一收尾：重算派生、法术、技能、门槛、预览、持久化 */
  _afterClassChange: function (opts) {
    opts = opts || {}
    this.refreshMulticlass()
    // 职业/兼职变化会改变技能名额与可选池，剔除不再合法的选择
    this._syncSkillSelection()
    this.buildSpellOptions(this.data.spellQuery)
    this.buildSkillOptions()
    this.buildFeatureGroups()
    this.buildRows()
    this.refreshLevelGates()
    this.syncPreview()
    this._saveState()
  },

  // 版本切换：5e(2014) / 5.5e(2024)。切换后重载种族/职业/子职/法术与技能推荐
  onEdition: function (e) {
    var ed = e.currentTarget.dataset.ed
    if (ed !== '2014' && ed !== '2024') return
    if (ed === this.data.edition) return
    var self = this
    // 切走前先写入当前版本的缓存，切回时再原样读回
    this._saveState()
    store.saveEdition(ed)
    var saved = store.load(ed)
    this._applySaved(saved, ed)
    this.setData({ edition: ed }, function () {
      self._rebuildAll()
      self._saveState()
      wx.showToast({
        title: saved
          ? (ed === '2014' ? '已载入 5e 记录' : '已载入 5.5e 记录')
          : (ed === '2014' ? '5e 暂无记录' : '5.5e 暂无记录'),
        icon: 'none',
        duration: 1500
      })
    })
  },

  computeLayout: function () {
    var info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    var menu = wx.getMenuButtonBoundingClientRect ? wx.getMenuButtonBoundingClientRect() : null
    var statusBar = info.statusBarHeight || 20
    var ww = info.windowWidth || 0
    var wh = info.windowHeight || 0
    // 顶部右侧留给小程序胶囊按钮，避免自定义控件被遮挡
    var rightGap = menu && menu.left ? (ww - menu.left + 8) : 16
    this.setData({
      statusStyle: 'padding-top:' + statusBar + 'px;',
      topStyle: 'padding-right:' + rightGap + 'px;',
      isLandscape: ww > wh,
      isWide: ww >= 600,
      // 小屏（如 iPhone SE 320pt）收紧栏宽与间距
      isNarrow: ww > 0 && ww < 360,
      windowWidth: ww,
      windowHeight: wh
    })
  },

  /** 把当前建卡状态写入本地 Storage（不覆盖主题偏好） */
  _saveState: function () {
    store.save({
      edition: this.data.edition,
      name: this.data.name,
      level: this.data.level,
      levelIndex: this.data.levelIndex,
      classes: this.data.classes,
      selections: this.data.selections,
      abilities: this.data.abilities,
      featFreeMode: !!this.data.featFreeMode,
      featUsedThisLevel: this.data.featUsedThisLevel
    })
  },

  /** 重置角色卡：二次确认后清空「当前版本」的 Storage 与页面状态（另一个版本不受影响） */
  onReset: function () {
    var self = this
    var ed = this.data.edition
    wx.showModal({
      title: '重置角色卡',
      content: '将清空「' + (ed === '2024' ? '5.5e' : '5e') + '」这一版的已选项、名称、等级与属性。\n另一版本（' + (ed === '2024' ? '5e' : '5.5e') + '）的记录会保留，确定继续？',
      confirmText: '重置',
      confirmColor: '#D4AF37',
      success: function (res) {
        if (!res.confirm) return
        store.clear(ed)
        var d = store.defaultState()
        self.setData({
          edition: ed,
          name: d.name,
          level: d.level,
          levelIndex: d.levelIndex,
          classes: [],
          selections: d.selections,
          abilities: d.abilities,
          featFreeMode: false,
          featUsedThisLevel: 0,
          activeCat: 'ability',
          activeLabel: '属性',
          spellQuery: '',
          spellHint: '',
          detail: null,
          scrollTop: 0,
          showTop: false
        }, function () {
          self.refreshMulticlass()
          self.buildSpellOptions('')
          self.buildSkillOptions()
          self.buildRaceFeatures()
          self.buildFeatureGroups()
          self.buildRows()
          self.refreshLevelGates()
          self.syncPreview()
        })
      }
    })
  },

  goBack: function () {
    wx.navigateBack()
  },

  /** 把当前建卡要点复制到剪贴板，便于玩家及时记录（本地缓存可能丢失） */
  copyBuild: function () {
    var d = this.data
    var s = d.selections || {}
    var lines = []
    lines.push('【DND ' + (d.edition === '2024' ? '5.5e' : '5e') + ' 建卡记录】')
    if (d.name) lines.push('姓名：' + d.name)
    lines.push('等级：' + (d.level || 1))
    var cls = (d.classes || []).map(function (c) {
      return c.name + ' ' + c.level + (c.subclass ? '（' + c.subclass + '）' : '')
    }).join(' + ')
    if (cls) lines.push('职业：' + cls)
    if (s.race) lines.push('种族：' + s.race)
    if (s.background) lines.push('背景：' + s.background)
    lines.push('属性：' + (d.abilities || []).map(function (a) {
      return a.short + ' ' + a.value
    }).join(' / '))
    if ((s.skill || []).length) lines.push('技能熟练：' + s.skill.join('、'))
    if ((s.feat || []).length) lines.push('专长：' + s.feat.join('、'))
    if ((s.spell || []).length) lines.push('法术（' + s.spell.length + '）：' + s.spell.join('、'))
    if (d.featFreeMode) lines.push('（专长为自由模式，名额按工具忽略规则）')

    wx.setClipboardData({
      data: lines.join('\n'),
      success: function () {
        wx.showToast({ title: '已复制，可粘贴保存', icon: 'none', duration: 1800 })
      },
      fail: function () {
        wx.showToast({ title: '复制失败，请截图记录', icon: 'none' })
      }
    })
  },

  // 跳转到角色详细页
  goDetail: function () {
    wx.navigateTo({ url: '/sub/character-detail/character-detail' })
  },

  /* ---------------- 名称 / 等级 ---------------- */

  onName: function (e) {
    var self = this
    this.setData({ name: e.detail.value || '' }, function () {
      self.syncPreview()
      self._saveState()
    })
  },

  /* ---------------- 统一选择弹窗（替代原生 picker） ---------------- */

  openLevelPicker: function () {
    var lv = Number(this.data.level) || 1
    this.setData({
      picker: {
        show: true,
        title: '角色等级',
        subtitle: '1 ~ 20 级；兼职时等于各职业等级之和',
        items: this.data.levelRange,
        active: Math.max(0, Math.min(19, lv - 1)),
        kind: 'level',
        id: 0
      }
    })
  },

  openSpellRingPicker: function () {
    this.setData({
      picker: {
        show: true,
        title: '法术环位',
        subtitle: '只列出当前职业与等级可用的环位',
        items: this.data.spellRingRange,
        active: this.data.spellRingIndex,
        kind: 'spellRing',
        id: 0
      }
    })
  },

  openSpellSchoolPicker: function () {
    this.setData({
      picker: {
        show: true,
        title: '法术学派',
        subtitle: '',
        items: this.data.spellSchoolRange,
        active: this.data.spellSchoolIndex,
        kind: 'spellSchool',
        id: 0
      }
    })
  },

  openSubclassPicker: function (e) {
    var idx = Number(e.currentTarget.dataset.index)
    var classes = this.data.classes || []
    var cls = classes[idx]
    if (!cls) return
    var ranges = (this.data.classSubRanges || [])[idx] || []
    if (!ranges.length) {
      // 兜底：职业变更还没跑过（如刚载入存档）时按数据源现算
      var clsData = classesOf(this.data.edition).filter(function (x) { return x.name === cls.name })[0]
      ranges = subclassesOf(clsData && clsData.data).map(function (s) { return s.name })
    }
    if (!ranges.length) {
      wx.showToast({ title: '该职业暂无可选子职', icon: 'none' })
      return
    }
    var subLv = subclassLevelOf(cls.name, this.data.edition)
    if ((Number(cls.level) || 1) < subLv) {
      wx.showToast({ title: cls.name + ' 需达 ' + subLv + ' 级选子职', icon: 'none' })
      return
    }
    var active = (this.data.classSubIndex || [])[idx]
    if (typeof active !== 'number' || active < 0) active = ranges.indexOf(cls.subclass || '')
    this.setData({
      picker: {
        show: true,
        title: '选择子职',
        subtitle: cls.name + ' · LV ' + cls.level,
        items: ranges,
        active: active,
        kind: 'subclass',
        id: idx
      }
    })
  },

  onPickerSelect: function (e) {
    var p = this.data.picker
    var idx = Number(e.detail.index)
    this.closePicker()
    if (isNaN(idx) || idx < 0) return
    if (p.kind === 'level') this.onLevelChange({ detail: { value: idx } })
    else if (p.kind === 'spellRing') this.onSpellRing({ detail: { value: idx } })
    else if (p.kind === 'spellSchool') this.onSpellSchool({ detail: { value: idx } })
    else if (p.kind === 'subclass') this.onClassSubclassChange({ currentTarget: { dataset: { index: p.id } }, detail: { value: idx } })
    else if (p.kind === 'raceBranch') this.applyRaceBranch(idx)
    else if (p.kind === 'featureChoice') {
      var choice = (p.items && p.items[idx] && p.items[idx].label) || ''
      this.applyFeatureChoice(p.key, [choice])
    }
  },

  /** 多选弹窗点「确定」：整组结果一次写入 */
  onPickerConfirm: function (e) {
    var p = this.data.picker
    var labels = (e.detail && e.detail.labels) || []
    this.closePicker()
    if (p.kind !== 'featureChoice') return
    this.applyFeatureChoice(p.key, labels)
  },

  closePicker: function () {
    this.setData({ picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0, multi: false, limit: 0, picked: [] } })
  },

  onPickerClose: function () {
    this.closePicker()
  },

  onLevelChange: function (e) {
    var idx = Number(e.detail.value)
    if (isNaN(idx) || idx < 0 || idx > 19) return
    var target = idx + 1
    var classes = (this.data.classes || []).slice()
    if (classes.length) {
      // 调整总等级：差额落到主职业，兼职职业等级保持不变
      var otherSum = MC.totalLevel(classes) - (Number(classes[0].level) || 1)
      var mainLevel = target - otherSum
      if (mainLevel < 1) {
        wx.showToast({ title: '兼职等级已超过目标等级', icon: 'none' })
        return
      }
      classes[0].level = Math.min(20, mainLevel)
      if (MC.totalLevel(classes) !== target) {
        wx.showToast({ title: '请先调整兼职职业等级', icon: 'none' })
        return
      }
      this.setData({ classes: classes }, function () { this._afterClassChange() })
    } else {
      this.setData({ levelIndex: idx, level: target }, function () {
        this.buildSpellOptions(this.data.spellQuery)
        this.buildRows()
        this.refreshLevelGates()
        this.syncPreview()
        this._saveState()
      })
    }
  },

  /* ---------------- 等级门槛 ---------------- */

  // 根据职业列表 + 等级，刷新各门槛标记（兼职按各职业自身等级判断）
  refreshLevelGates: function () {
    var classes = this.data.classes || []
    var edition = this.data.edition
    var level = this.data.level
    var asiTable = SKF.asiLevels[edition] || SKF.asiLevels['2014']
    var boonLevel = (SKF.epicBoonLevel && SKF.epicBoonLevel[edition]) || 0
    var freeMode = !!this.data.featFreeMode

    // 专长名额：只要职业等级 >= 某属性提升等级，该名额即算到手（不要求在恰好等级操作）
    // 2024：19 级起另有一个传奇恩惠（Epic Boon）名额，同样达到即计入
    var cap = 0
    var isBoon = false
    var nextAsiList = []
    classes.forEach(function (c) {
      var skfCls = skfClassName(c.name)
      var asiLevels = asiTable[skfCls] || []
      var lv = Number(c.level) || 1
      asiLevels.forEach(function (l) { if (lv >= l) cap += 1 })
      if (boonLevel && lv >= boonLevel) { cap += 1; isBoon = true }
      var next = asiLevels.filter(function (l) { return l > lv })[0]
      if (next) nextAsiList.push(c.name + ' ' + next + ' 级')
    })
    var isAsi = cap > 0

    // 子职：所有已选职业都达到自身门槛才算全部解锁（兼职任一职业未达仍提示）
    var subUnlocked = classes.length > 0
    classes.forEach(function (c) {
      var subLv = subclassLevelOf(c.name, edition)
      if ((Number(c.level) || 1) < subLv) subUnlocked = false
    })

    var used = (this.data.selections.feat || []).length
    var left = cap - used
    var over = used - cap
    var hint = ''
    if (!classes.length) {
      hint = '先选择职业，名额随属性提升等级自动累加'
    } else if (freeMode) {
      hint = '自由模式：不受规则名额限制，可随时增删任意专长（规则外，仅作工具便利）'
      if (cap && over > 0) hint += '；已超出规则名额 ' + over + ' 个'
    } else if (cap > 0 && over > 0) {
      hint = '已选 ' + used + ' 个，超出规则名额 ' + over + ' 个（' + cap + ' 个）；可取消多余专长，或重新开启自由模式'
    } else if (cap > 0 && left > 0) {
      hint = '规则名额 ' + used + ' / ' + cap + '，还可添加 ' + left + ' 个；也可用属性提升代替'
    } else if (cap > 0) {
      hint = '规则名额 ' + used + ' / ' + cap + ' 已用满，如需继续可开启自由模式'
    } else {
      hint = '专长自 ' + (nextAsiList[0] || '4 级') + ' 起解锁（达到等级后即可选，不必卡在该等级）'
    }
    if (!freeMode && nextAsiList.length && left > 0) {
      hint += '；下一个名额：' + nextAsiList.slice(0, 2).join('、')
    }

    var note = ''
    if (freeMode) note = '自由模式已开启：专长可任意增删，超出规则名额的选择会被标注为规则外'
    else if (cap > used) note = '已达到 ' + cap + ' 个专长名额（用 ' + used + ' 个），可随时选择，不必卡在属性提升那一级'
    else if (cap > 0) note = '规则名额已用满（' + used + ' / ' + cap + '），如需继续添加请开启自由模式'
    else if (nextAsiList.length) note = '专长将在 ' + nextAsiList.slice(0, 3).join('、') + ' 解锁'

    var barTitle = freeMode
      ? '专长名额 ' + used + ' / 自由'
      : (cap > 0 ? '专长名额 ' + used + ' / ' + cap : '专长未解锁')

    this.setData({
      isAsiLevel: isAsi,
      isEpicBoonLevel: isBoon,
      featCapacity: cap,
      featCount: used,
      featUsedThisLevel: used,
      featHint: hint,
      featBarTitle: barTitle,
      subclassUnlocked: subUnlocked,
      levelNote: note
    })
  },

  /* ---------------- 类目 / 选项 ---------------- */

  switchCat: function (e) {
    var key = e.currentTarget.dataset.key
    var cat = CATEGORIES.filter(function (c) { return c.key === key })[0]
    if (!cat || key === this.data.activeCat) return
    this.setData({ activeCat: key, activeLabel: cat.title || cat.label, scrollTop: 0, showTop: false })
    if (key === 'spell') this.buildSpellOptions(this.data.spellQuery)
    this.buildRows()
  },

  sourceFor: function (key) {
    if (key === 'ability') return []
    if (key === 'race') return racesOf(this.data.edition)
    if (key === 'class') return classesOf(this.data.edition)
    if (key === 'background') return BACKGROUNDS
    // 职业特性走独立面板（featureGroups），不用通用行列表
    if (key === 'feature') return []
    // 种族特性走独立面板（raceFeatureGroup），不用通用行列表
    if (key === 'raceFeature') return []
    if (key === 'subclass') {
      // 兼职时列出所有已选职业的子职，按当前职业自身等级判断解锁
      var classes = this.data.classes || []
      if (!classes.length) {
        return [{ id: 'subclass_none', name: '请先选择职业', desc: '子职跟随已选职业联动', disabled: true }]
      }
      var self = this
      var out = []
      classes.forEach(function (c) {
        var clsData = classesOf(self.data.edition).filter(function (x) { return x.name === c.name })[0]
        var subs = subclassesOf(clsData && clsData.data)
        var subLv = subclassLevelOf(c.name, self.data.edition)
        var enough = (Number(c.level) || 1) >= subLv
        if (!enough) {
          out.push({
            id: 'subclass_lock_' + c.name,
            name: c.name + ' 子职',
            ring: c.name,
            desc: c.name + ' 需达到 ' + subLv + ' 级才能选择子职（当前 ' + (Number(c.level) || 1) + ' 级）',
            locked: true
          })
          return
        }
        if (!subs.length) {
          out.push({
            id: 'subclass_empty_' + c.name,
            name: c.name + ' 无子职',
            ring: c.name,
            desc: c.name + ' 未收录子职选项',
            disabled: true
          })
          return
        }
        subs.forEach(function (s) {
          out.push({
            id: 'subclass|' + c.name + '|' + s.name,
            name: s.name,
            ring: classes.length > 1 ? c.name : '',
            className: c.name,
            desc: classes.length > 1 ? (c.name + ' · ' + (s.desc || '可选子职')) : (s.desc || (c.name + ' 的可选子职')),
            data: s
          })
        })
      })
      return out
    }
    if (key === 'feat') {
      // 专长：达到属性提升等级后即可选（按已到手的名额累计），不再要求恰好停在 4/8/12 级；
      // 名额用满后仍可取消已有专长，继续添加会提示开启「自由模式」
      if (!this.data.selections.class) {
        return [{ name: '请先选择职业', desc: '专长名额随职业的属性提升等级解锁', disabled: true }]
      }
      if (!this.data.featFreeMode && !this.data.featCapacity) {
        return [{
          name: '等级不足',
          desc: (this.data.featHint || '专长需在属性提升等级获得') + '；也可在列表上方开启自由模式直接选择',
          locked: true
        }]
      }
      var self = this
      var cls = this.data.selections.class
      var scored = featsOf(this.data.edition).map(function (f) {
        var src = SKF.featSource[f.name]
        var recommended = src && src.from && (src.from.indexOf('*') > -1 || src.from.indexOf(cls) > -1)
        return { name: f.name, desc: f.desc, recommended: recommended }
      })
      scored.sort(function (a, b) { return (b.recommended ? 1 : 0) - (a.recommended ? 1 : 0) })
      return scored
    }
    if (key === 'spell') return this.data.spellOptions
    return []
  },

  isSelected: function (key, name) {
    var v = this.data.selections[key]
    if (key === 'feat' || key === 'spell') {
      return Array.isArray(v) && v.indexOf(name) > -1
    }
    return v === name
  },

  buildRows: function () {
    var key = this.data.activeCat
    var self = this
    var rows = this.sourceFor(key).map(function (item) {
      // 是否可查看详情：占位/提示行（locked/disbled）不展示详情按钮；
      // 详情弹窗无实质描述（空、或仅复述行内已显示文字）的行同样不给详情入口
      var detailable = false
      if (!item.locked && !item.disabled) {
        detailable = self._detailHasRealDesc(self._buildOptionDetail(key, item), item.desc)
      }
      return {
        name: item.name,
        nameEn: item.nameEn || '',
        desc: item.desc || '',
        ring: item.ring || '',
        levelNum: item.levelNum,
        recommended: !!item.recommended,
        locked: !!item.locked || !!item.auto,
        auto: !!item.auto,
        autoSource: item.autoSource || '',
        tag: item.tag || '',
        blocked: !!item.blocked,
        disabled: !!item.disabled,
        detailable: detailable,
        selected: key === 'class'
          ? (self.data.classes || []).some(function (c) { return c.name === item.name })
          : (key === 'subclass'
            ? (self.data.classes || []).some(function (c) { return c.name === item.className && c.subclass === item.name })
            : (self.isSelected(key, item.name) || !!item.auto)),
        className: item.className || '',
        // 详情查询标识：法术用 id，其余用 name 在 sourceFor 中反查
        id: item.id || item.name,
        data: item.data
      }
    })
    this.setData({ rows: rows })
  },

  toggleOption: function (e) {
    var ds = e.currentTarget.dataset
    var name = ds.name
    var rowId = ds.id || name
    if (!name) return
    var key = this.data.activeCat
    // 职业类目：转交多职业选择处理
    if (key === 'class') {
      this.onPickClass(e)
      return
    }
    var rows = this.data.rows
    var row = rows.filter(function (r) { return (r.id || r.name) === rowId })[0] || rows.filter(function (r) { return r.name === name })[0]
    if (!row || row.disabled) return
    if (row.locked) {
      // 背景 / 种族自动提供的熟练项：提示来源，不参与选择
      if (row.auto) {
        wx.showToast({ title: '已由' + (row.autoSource || '背景 / 种族') + '提供熟练', icon: 'none', duration: 2200 })
      }
      return
    }

    // 子职：写入对应职业（主职业或兼职），再同步 selections.subclass
    if (key === 'subclass') {
      var classes = (this.data.classes || []).slice()
      var clsIdx = -1
      for (var ci = 0; ci < classes.length; ci++) {
        if (classes[ci].name === row.className) { clsIdx = ci; break }
      }
      if (clsIdx < 0) return
      var subLv = subclassLevelOf(classes[clsIdx].name, this.data.edition)
      if ((Number(classes[clsIdx].level) || 1) < subLv) {
        wx.showToast({ title: classes[clsIdx].name + ' 需达 ' + subLv + ' 级选子职', icon: 'none' })
        return
      }
      classes[clsIdx].subclass = classes[clsIdx].subclass === name ? '' : name
      this.setData({ classes: classes }, function () { this._afterClassChange() })
      return
    }

    var sel = this.data.selections
    var next = {}
    for (var k in sel) {
      if (Object.prototype.hasOwnProperty.call(sel, k)) {
        next[k] = Array.isArray(sel[k]) ? sel[k].slice() : sel[k]
      }
    }

    if (key === 'feat') {
      var idxFeat = next.feat.indexOf(name)
      if (idxFeat > -1) {
        next.feat.splice(idxFeat, 1)
      } else {
        // 超出规则名额：先提示，可选开自由模式（规则外，方便自定义/测试）
        if (!this.data.featFreeMode && next.feat.length >= this.data.featCapacity) {
          this._askFeatFree(name)
          return
        }
        next.feat.push(name)
      }
    } else if (key === 'spell') {
      var i = next.spell.indexOf(name)
      if (i > -1) {
        next.spell.splice(i, 1)
      } else {
        // 法术：按可装配额度做上限拦截（超限弹窗提醒）
        if (!this._canAddSpell(next, name)) return
        next.spell.push(name)
      }
    } else {
      next[key] = (next[key] === name) ? '' : name
      if (key === 'class') next.subclass = ''
      // 换种族时清空旧分支（龙种 / 血系 …），避免出现不属于该种族的选择
      if (key === 'race') next.raceOption = ''
    }

    this.setData({ selections: next }, function () {
      // 专长选择后更新已用计数（名额与提示由 refreshLevelGates 统一重算）
      if (key === 'feat') {
        this.setData({ featCount: next.feat.length, featUsedThisLevel: next.feat.length })
      }
      // 种族 / 背景 / 专长变化会影响技能名额，先剔除非法选择
      if (key === 'race') this.buildRaceFeatures()
      if (key === 'race' || key === 'background' || key === 'feat') {
        this._syncSkillSelection()
      }
      this.refreshSpellMeta()
      this.buildSkillOptions()
      this.buildRows()
      this.refreshLevelGates()
      this.syncPreview()
      this._saveState()
    })
  },

  /* ---------------- 专长名额 / 自由模式 ---------------- */

  /** 提交单个专长的增删（自由模式开启时也走这里，保证联动一致） */
  _commitFeat: function (name) {
    var sel = this.data.selections
    var next = {}
    for (var k in sel) {
      if (Object.prototype.hasOwnProperty.call(sel, k)) {
        next[k] = Array.isArray(sel[k]) ? sel[k].slice() : sel[k]
      }
    }
    var i = next.feat.indexOf(name)
    if (i > -1) next.feat.splice(i, 1)
    else next.feat.push(name)
    var self = this
    this.setData({ selections: next }, function () {
      self.setData({ featCount: next.feat.length, featUsedThisLevel: next.feat.length })
      self._syncSkillSelection()
      self.refreshSpellMeta()
      self.buildSkillOptions()
      self.buildRows()
      self.refreshLevelGates()
      self.syncPreview()
      self._saveState()
    })
  },

  /** 规则名额已满时，询问是否开启自由模式继续添加 */
  _askFeatFree: function (name) {
    var self = this
    var used = (this.data.selections.feat || []).length
    wx.showModal({
      title: '专长名额已满',
      content: '规则名额 ' + used + ' / ' + this.data.featCapacity + ' 已用满。\n可先取消已有专长，或开启「自由模式」继续添加（规则外，仅作工具便利）。',
      confirmText: '开启自由',
      cancelText: '取消',
      success: function (res) {
        if (!res.confirm) return
        self.setData({ featFreeMode: true }, function () {
          self.refreshLevelGates()
          self._commitFeat(name)
          wx.showToast({ title: '自由模式已开启', icon: 'none' })
        })
      }
    })
  },

  /** 切换专长自由模式（不受规则名额限制，规则外便利项） */
  toggleFeatFree: function () {
    var self = this
    var on = !this.data.featFreeMode
    var apply = function () {
      self.setData({ featFreeMode: on }, function () {
        self.refreshLevelGates()
        self.buildRows()
        self._saveState()
        wx.showToast({
          title: on ? '自由模式：不限名额' : '已回到规则名额',
          icon: 'none'
        })
      })
    }
    if (!on) { apply(); return }
    wx.showModal({
      title: '开启自由模式',
      content: '自由模式会忽略属性提升等级与名额上限，可直接增删任意专长。\n这是规则外的工具便利项，用于自定义人物或测试。',
      confirmText: '开启',
      cancelText: '取消',
      success: function (res) { if (res.confirm) apply() }
    })
  },

  /* ---------------- 选项详情弹窗 ---------------- */

  // 把长文本按换行/句读拆成若干段落，便于展示
  _paragraphs: function (text) {
    if (!text) return []
    return String(text).split(/\n+/).map(function (s) { return s.trim() }).filter(Boolean)
  },

/** 选项详情弹窗内容（showOptionDetail 与 detailable 判定共用） */
_buildOptionDetail: function (key, row) {
    var title = row.name
    var subtitle = row.nameEn || ''
    var sections = []

    if (key === 'race') {
      var race = row.data
      if (race) {
        if (race.nameEn) subtitle = race.nameEn
        if (race.role) sections.push({ label: '核心定位', text: race.role })
        if (race.asi && race.asi !== '—') sections.push({ label: '属性加成', text: race.asi })
        if (race.prof && race.prof !== '—') sections.push({ label: '熟练项', text: race.prof })
        if (race.innateSpell && race.innateSpell !== '—') sections.push({ label: '自带法术', text: race.innateSpell })
        if (race.intro) sections.push({ label: '种族介绍', text: race.intro })
        if (race.traits && race.traits.length) {
          var traitText = race.traits.map(function (t) {
            return t.trait + (t.nameEn ? '（' + t.nameEn + '）' : '') + '：' + (t.effect || '')
          }).join('\n')
          sections.push({ label: '种族特质', text: traitText })
        }
      }
    } else if (key === 'class') {
      var cls = row.data
      if (cls) {
        if (cls.nameEn) subtitle = cls.nameEn
        if (cls.role) sections.push({ label: '核心定位', text: cls.role })
        var basics = []
        if (cls.primaryAttr) basics.push('主属性：' + cls.primaryAttr)
        if (cls.hitDie) basics.push('生命骰：' + cls.hitDie)
        if (cls.spellType) basics.push('施法：' + cls.spellType)
        if (cls.saveProf) basics.push('豁免熟练：' + cls.saveProf)
        if (cls.skillProf) basics.push('技能熟练：' + cls.skillProf)
        if (cls.weaponProf && cls.weaponProf !== '无') basics.push('武器：' + cls.weaponProf)
        if (cls.armorProf && cls.armorProf !== '无') basics.push('护甲：' + cls.armorProf)
        if (basics.length) sections.push({ label: '基本信息', text: basics.join('\n') })
        var featText = _collapseFeatures(classFeatures(this.data.edition, row.name))
        if (featText) sections.push({ label: '职业特性', text: featText })
        if (cls.subclassCat) sections.push({ label: '子职类别', text: cls.subclassCat })
        if (cls.intro) sections.push({ label: '职业介绍', text: cls.intro })
      }
    } else if (key === 'background') {
      sections.push({ label: '说明', text: row.desc || '' })
    } else if (key === 'subclass') {
      var sub = row.data
      var sfeats = subclassFeatures(this.data.edition, row.className || '', row.name)
      if (sfeats.length) {
        sections.push({ label: '子职特性', text: _collapseFeatures(sfeats) })
      } else {
        // 选项型伪子职（魔能祈唤 / 超魔法选项）：回退到对应本职特性说明 + 选项名单
        var mainFeatName = PSEUDO_SUB_FEAT[row.name]
        var mainFeat = mainFeatName
          ? classFeatures(this.data.edition, row.className || '').filter(function (f) { return f.name === mainFeatName })[0]
          : null
        if (mainFeat && mainFeat.desc) sections.push({ label: '特性说明', text: FT.formatDescLines(mainFeat.desc) })
        if (sub && sub.traits) sections.push({ label: '可选列表', text: sub.traits })
      }
      sections.push({ label: '简介', text: row.desc || '' })
    } else if (key === 'feat') {
      sections.push({ label: '描述', text: row.desc || '' })
    } else if (key === 'spell') {
      var detail = svc.getDetail(row.id || row.name, this.data.edition)
      if (detail) {
        subtitle = detail.nameEn || subtitle
        // 「描述 / 升环」改用清洁文本，避免与分组内容重复
        detail.groups.filter(function (g) {
          return g.title !== '描述' && g.title !== '升环'
        }).forEach(function (g) {
          sections.push({
            label: g.title,
            text: g.items.map(function (it) { return it.label + '：' + it.value }).join('\n')
          })
        })
        if (detail.text && detail.text.desc) sections.push({ label: '描述', text: detail.text.desc })
        ;(detail.text && detail.text.foot ? detail.text.foot : []).forEach(function (f) {
          sections.push({ label: f.label, text: f.value })
        })
      } else {
        sections.push({ label: '描述', text: row.desc || '' })
      }
    }

    return { title: title, subtitle: subtitle, sections: sections }
  },

  /** 详情弹窗是否含实质描述：排除空文本与「仅复述行内 desc」的段落 */
  _detailHasRealDesc: function (detail, rowDesc) {
    var desc = (rowDesc || '').trim()
    var sections = (detail && detail.sections) || []
    for (var i = 0; i < sections.length; i++) {
      var t = (sections[i].text || '').trim()
      if (!t) continue
      if (desc && t === desc) continue
      return true
    }
    return false
  },

  showOptionDetail: function (e) {
    var ds = e.currentTarget.dataset
    var name = ds.name
    var rowId = ds.id || name
    if (!name) return
    var row = this.data.rows.filter(function (r) { return (r.id || r.name) === rowId })[0] || this.data.rows.filter(function (r) { return r.name === name })[0]
    if (!row) return

    this.setData({ detail: this._buildOptionDetail(this.data.activeCat, row) })
  },

  closeOptionDetail: function () {
    this.setData({ detail: null })
  },

  stopProp: function () {},

  /* ---------------- 技能熟练（按职业 / 子职 / 专长 / 种族 / 背景限制） ---------------- */

  /** 当前技能名额方案 */
  _skillPlan: function () {
    return SR.plan(this.data.classes || [], {
      edition: this.data.edition,
      background: this.data.selections.background,
      race: this.data.selections.race,
      feats: this.data.selections.feat || []
    })
  },

  /** 已选技能的 key 列表 */
  _skillKeys: function (names) {
    return (names || []).map(SR.keyOf)
  },

  /** 各名额的可选范围文本，用于提示 */
  _skillPoolsText: function (plan) {
    return plan.slots.map(function (s) {
      if (!s.pool) return s.label + '：任意技能（' + s.count + ' 项）'
      return s.label + '：' + s.pool.map(SR.skillName).join('、')
    }).join('\n')
  },

  buildSkillOptions: function () {
    var classes = this.data.classes || []
    var plan = this._skillPlan()
    var selected = this.data.selections.skill || []
    var selectedKeys = this._skillKeys(selected)
    var self = this
    var alloc = SR.allocate(plan, selectedKeys)

    var options = SKF.skills.map(function (s) {
      var autoSource = plan.autoSources[s.key] || ''
      var chk = autoSource ? { ok: false, reason: 'auto' } : SR.canTake(plan, selectedKeys, s.key)
      var picked = selected.indexOf(s.name) > -1
      var tag = ''
      if (autoSource) tag = autoSource.indexOf('背景') === 0 ? '背景' : '种族'
      return {
        id: s.key,
        key: s.key,
        name: s.name,
        nameEn: s.nameEn,
        attr: s.attr,
        desc: '关联属性：' + s.attr + (autoSource ? '　' + autoSource : ''),
        auto: !!autoSource,
        autoSource: autoSource,
        tag: tag,
        // 已过名额 / 不可选时不置灰，点击后弹窗说明原因
        blocked: !autoSource && !chk.ok && !picked,
        selectable: !autoSource
      }
    })

    var hintParts = []
    if (!classes.length) {
      hintParts.push('请先在「职业」类目选择职业：起始职业决定可自选技能数量与可选范围')
    } else if (!plan.limit) {
      hintParts.push('当前职业组合不提供自选技能熟练')
    } else {
      hintParts.push('可自选 ' + plan.limit + ' 项 · 已选 ' + selected.length + ' 项')
      if (plan.slots.length) hintParts.push(SR.usageText(plan, selectedKeys))
    }
    plan.notes.forEach(function (n) { hintParts.push(n) })
    if (classes.length) hintParts.push('按职业分组展示在本类目的职业卡片下方，各名额通用')
    if (!this.data.selections.background) hintParts.push('选择背景后，其固定的两项技能将自动获得熟练（不占名额）')

    this.setData({
      skillOptions: options,
      skillHint: hintParts.join('；'),
      skillLimit: plan.limit,
      skillCount: selected.length,
      skillUsage: SR.usageText(plan, selectedKeys),
      classSkillGroups: this._buildClassSkillGroups(plan, alloc, selected),
      autoSkillList: (plan.auto || []).map(function (k) {
        return { key: k, name: SR.skillName(k), source: plan.autoSources[k] || '' }
      })
    })
  },

  /** 职业下方「分职业技能」分组：本职 / 子职 / 职业特性名额 */
  _buildClassSkillGroups: function (plan, alloc, selectedNames) {
    var self = this
    var classes = this.data.classes || []
    var slots = plan.slots || []
    var selectedKeys = this._skillKeys(selectedNames || [])

    function findSlot(pred) {
      for (var i = 0; i < slots.length; i++) {
        if (pred(slots[i])) return i
      }
      return -1
    }

    function chip(key, slotIdx) {
      var meta = SKF.skills.filter(function (s) { return s.key === key })[0]
      if (!meta) return null
      var ownedIdx = alloc.map[key]
      var isPicked = ownedIdx !== undefined && ownedIdx !== null
      var autoSource = plan.autoSources[key] || ''
      var canAdd = !isPicked && !autoSource && SR.canTake(plan, selectedKeys, key)
      return {
        key: key,
        name: meta.name,
        nameEn: meta.nameEn,
        attr: meta.attr,
        selected: isPicked,
        elsewhere: isPicked && ownedIdx !== slotIdx,
        auto: !!autoSource,
        autoSource: autoSource,
        blocked: !isPicked && !autoSource && !canAdd.ok
      }
    }

    function buildGroup(slotIdx, title) {
      if (slotIdx < 0) return null
      var slot = slots[slotIdx]
      var keys = slot.pool ? slot.pool.slice() : SD.SKILL_ORDER.slice()
      var options = keys.map(function (k) { return chip(k, slotIdx) }).filter(Boolean)
      return {
        slotIdx: slotIdx,
        title: title,
        note: slot.note || '',
        count: slot.count,
        used: alloc.usage[slotIdx] || 0,
        options: options
      }
    }

    var groups = classes.map(function (c, idx) {
      var mainIdx = findSlot(function (s) { return s.id === 'class' + idx })
      var subIdx = findSlot(function (s) { return s.source === 'subclass' && s.className === c.name })
      var bonusIdx = findSlot(function (s) { return s.source === 'classbonus' && s.className === c.name })
      var main = buildGroup(mainIdx, '技能熟练')
      var sub = buildGroup(subIdx, (c.subclass || '子职') + ' · 技能熟练')
      var bonus = buildGroup(bonusIdx, slots[bonusIdx] ? slots[bonusIdx].label : '职业特性')
      var level = Number(c.level) || 1
      return {
        name: c.name,
        idx: idx,
        level: level,
        isMain: idx === 0,
        main: main,
        sub: sub,
        bonus: bonus,
        // 兼职进入该职业但未获得技能名额时的说明
        noGrantText: (!main && idx > 0)
          ? '兼职进入' + c.name + '不额外授予技能熟练（起始职业已决定名额）'
          : ''
      }
    })

    return groups
  },

  /** 点击职业下方的技能格：切换选择 */
  toggleClassSkill: function (e) {
    var key = e.currentTarget.dataset.key
    if (!key) return
    var name = SR.skillName(key)
    var sel = this.data.selections
    var next = {}
    for (var k in sel) {
      if (Object.prototype.hasOwnProperty.call(sel, k)) {
        next[k] = Array.isArray(sel[k]) ? sel[k].slice() : sel[k]
      }
    }
    var i = next.skill.indexOf(name)
    if (i > -1) {
      next.skill.splice(i, 1)
    } else {
      if (!this._canAddSkill(next, key)) return
      next.skill.push(name)
    }
    this.setData({ selections: next }, function () {
      this.refreshSpellMeta()
      this.buildSkillOptions()
      this.buildRows()
      this.syncPreview()
      this._saveState()
    })
  },

  /** 技能详情弹窗：描述 + 关联属性 + 可提供该熟练的来源 */
  showSkillDetail: function (e) {
    var key = e.currentTarget.dataset.key
    if (!key) return
    var meta = SKF.skills.filter(function (s) { return s.key === key })[0]
    if (!meta) return
    var edition = this.data.edition
    var desc = SD.descOf(key, edition)
    var sections = []
    sections.push({ label: '关联属性', text: meta.attr + '（' + meta.nameEn + '）' })
    if (desc) {
      sections.push({ label: edition === '2024' ? '2024 规则描述' : '2014 规则描述', text: desc.replace(/\n?\s*l\s+/g, '\n· ') })
    }
    // 来源：哪些职业 / 子职 / 背景 / 种族可提供
    var sources = []
    Object.keys(SKF.classSkills).forEach(function (cls) {
      var pool = SD.classPool(edition, cls) || SKF.classSkills[cls] || []
      if (pool.indexOf(key) > -1) sources.push(cls + ' 本职技能表')
    })
    ;(SD.SUBCLASS_SKILLS[edition] || []).forEach(function (g) {
      if (!g.pool || g.pool.indexOf(key) > -1) sources.push(g.className + '·' + g.subclass)
    })
    ;(SD.CLASS_BONUS_SKILLS[edition] || []).forEach(function (g) {
      if (g.pool && g.pool.indexOf(key) > -1) sources.push(g.className + '·' + g.feature)
    })
    ;(this.data.autoSkillList || []).forEach(function (a) {
      if (a.key === key && a.source) sources.push(a.source)
    })
    if (sources.length) {
      var uniq = []
      sources.forEach(function (s) { if (uniq.indexOf(s) < 0) uniq.push(s) })
      sections.push({ label: '可获得途径', text: uniq.join('\n') })
    }
    this.setData({ skillDetail: { title: meta.name, subtitle: meta.nameEn, sections: sections } })
  },

  closeSkillDetail: function () {
    this.setData({ skillDetail: null })
  },

  /** 校验能否新增某个技能（key） */
  _canAddSkill: function (nextSel, k) {
    var plan = this._skillPlan()
    var keys = this._skillKeys(nextSel.skill || [])
    var chk = SR.canTake(plan, keys, k)
    if (chk.ok) return true
    if (chk.reason === 'auto') {
      wx.showToast({ title: '该技能已由' + (chk.autoSource || '背景 / 种族') + '提供熟练', icon: 'none', duration: 2200 })
      return false
    }
    var name = SR.skillName(k)
    if (chk.reason === 'pool') {
      wx.showModal({
        title: '不在可选范围',
        content: '「' + name + '」不在当前可自选的技能范围内。\n\n可选范围：\n' + this._skillPoolsText(plan),
        showCancel: false,
        confirmText: '知道了',
        confirmColor: '#D4AF37'
      })
      return false
    }
    wx.showModal({
      title: '超出技能熟练名额',
      content: '当前可自选 ' + plan.limit + ' 项技能熟练，已选满 ' + keys.length + ' 项。\n\n名额分布：' + SR.usageText(plan, keys) +
        '\n如需选择「' + name + '」，请先取消一项已选技能。',
      showCancel: false,
      confirmText: '知道了',
      confirmColor: '#D4AF37'
    })
    return false
  },

  /** 职业 / 背景 / 种族 / 专长 / 子职变化后，剔除不再合法的技能选择 */
  _syncSkillSelection: function () {
    var plan = this._skillPlan()
    var names = this.data.selections.skill || []
    var keys = this._skillKeys(names)
    var res = SR.sanitize(plan, keys)
    if (!res.removed.length) return
    var autoRemoved = res.removed.filter(function (k) { return (plan.auto || []).indexOf(k) > -1 })
    var overRemoved = res.removed.filter(function (k) { return (plan.auto || []).indexOf(k) < 0 })
    var msgs = []
    if (autoRemoved.length) msgs.push('已由背景 / 种族提供：' + autoRemoved.map(SR.skillName).join('、'))
    if (overRemoved.length) msgs.push('超出名额：' + overRemoved.map(SR.skillName).join('、'))
    var keptNames = res.kept.map(SR.skillName)
    var sel = this.data.selections
    var next = {}
    for (var k in sel) {
      if (Object.prototype.hasOwnProperty.call(sel, k)) {
        next[k] = Array.isArray(sel[k]) ? sel[k].slice() : sel[k]
      }
    }
    next.skill = keptNames
    this.setData({ selections: next, skillCount: keptNames.length })
    this.buildSkillOptions()
    this.buildFeatureGroups()
    this.buildRows()
    this.syncPreview()
    this._saveState()
    wx.showToast({ title: msgs.join('；'), icon: 'none', duration: 2600 })
  },

  /* ================================================================== *
   * 职业特性（狂暴 / 至圣斩 / 引导神力 / 传奇恩惠 等）
   * 按「职业 + 子职」分组，按获得等级排序；当前等级未获得的可展开预览。
   * ================================================================== */

  /* ---------------- 种族特性（种族给的固定能力 + 可选分支） ---------------- */

  /** 当前种族：数据 + 已选分支 */
  _raceOf: function () {
    var name = (this.data.selections || {}).race
    if (!name) return null
    var list = racesOf(this.data.edition)
    for (var i = 0; i < list.length; i++) {
      if (list[i].name === name) return list[i]
    }
    return null
  },

  /** 分支的可读说明（含龙裔吐息的具体数值） */
  _branchDesc: function (raceName, b, edition) {
    var text = ''
    if (b.lv1 && b.lv1 !== '—') text = b.lv1
    else if (b.desc && b.desc !== '—') text = b.desc
    if (raceName === '龙裔') {
      var breath = RB.breathText(b.name, edition)
      if (breath) text = text ? text + ' · ' + breath : breath
    }
    return text
  },

  /** 构建「种族特性」分组：无种族时置空，供特性类目顶部展示 */
  buildRaceFeatures: function () {
    var race = this._raceOf()
    if (!race || !race.data) {
      this.setData({ raceFeatureGroup: null })
      return
    }
    var rd = race.data
    var edition = this.data.edition
    var subs = rd.subraces || []
    // 旧存档的空值视为「纯血种」
    var picked = (this.data.selections || {}).raceOption || ''
    if (picked === '默认（不启用该分支）') picked = '纯血种'
    var self = this

    // 选项：纯血种（仅基础特质） + 各亚种 / 变体 / 龙族血统
    var branchItems = [{
      name: '纯血种',
      desc: '仅保留种族基础特质，不启用亚种或变体加成',
      category: '亚种',
      isBase: true
    }]
    subs.forEach(function (b) {
      branchItems.push({
        name: b.name,
        desc: self._branchDesc(rd.name, b, edition),
        category: b.category || '亚种',
        isBase: false
      })
    })

    // 选定项（纯血种不带分支专属说明）
    var chosenName = ''
    branchItems.forEach(function (b) {
      if (!b.isBase && b.name === picked) chosenName = b.name
    })
    var display = picked === '纯血种' || !picked ? '纯血种' : chosenName
    if (!display) display = picked === '纯血种' ? '纯血种' : (picked || '纯血种')
    // 若存的是子集名但已被数据移除，仍按原名显示
    if (picked && picked !== '纯血种' && !chosenName) display = picked

    var traits = (rd.traits || []).map(function (t, k) {
      var baseLv = FT.baseLevelOf(t.level)
      var sp = FT.splitScaling(t.effect || '', baseLv)
      return {
        id: 'rt' + k,
        name: t.trait,
        nameEn: t.nameEn || '',
        cat: t.category || '',
        // 左侧等级标只显示基础等级（随等级提升不标在等级上）
        lv: baseLv || '',
        limit: t.limit || '',
        desc: sp.desc,
        scale: sp.scale,
        note: RB.traitNote(rd.name, t.trait, chosenName, edition)
      }
    })

    var chosenItem = null
    branchItems.forEach(function (b) { if (b.name === display) chosenItem = b })

    this.setData({
      raceFeatureGroup: {
        name: rd.name,
        nameEn: rd.nameEn || '',
        note: rd.subraceNote && rd.subraceNote !== '—' ? rd.subraceNote : '',
        count: traits.length,
        branchLabel: subs.length ? (subs[0].category || '亚种') : '亚种',
        branch: display,
        branchTag: chosenItem && !chosenItem.isBase ? (chosenItem.category || '') : '',
        branchDesc: chosenItem ? chosenItem.desc : '',
        branches: branchItems,
        traits: traits
      }
    })
  },

  /** 打开种族分支选择（龙裔龙种 / 精灵血系 / 提夫林遗赠 / 歌利亚先祖 …） */
  openRaceBranchPicker: function () {
    var g = this.data.raceFeatureGroup
    if (!g || !g.branches.length) return
    var items = g.branches.map(function (b) {
      return { label: b.name, desc: b.desc }
    })
    var active = 0
    for (var i = 0; i < g.branches.length; i++) {
      if (g.branches[i].name === g.branch) active = i
    }

    this.setData({
      picker: {
        show: true,
        title: '选择亚种',
        subtitle: g.name + ' · ' + (g.branchLabel || '亚种') + (g.note ? ' · ' + g.note : ''),
        items: items,
        active: active,
        kind: 'raceBranch',
        id: 0
      }
    })
  },

  /** 落盘所选分支（offset=1 表示首项是「不启用」） */
  applyRaceBranch: function (idx) {
    var g = this.data.raceFeatureGroup
    if (!g) return
    var b = g.branches[Number(idx) || 0]
    if (!b) return

    var sel = this.data.selections
    var next = {}
    for (var k in sel) {
      if (Object.prototype.hasOwnProperty.call(sel, k)) {
        next[k] = Array.isArray(sel[k]) ? sel[k].slice() : sel[k]
      }
    }
    next.raceOption = b.name
    var self = this
    this.setData({ selections: next }, function () {
      self.buildRaceFeatures()
      self.buildRows()
      self._saveState()
      wx.showToast({ title: '已选 ' + b.name, icon: 'none' })
    })
  },

  buildFeatureGroups: function () {
    var classes = this.data.classes || []
    var edition = this.data.edition
    var self = this
    var fcSel = (this.data.selections || {}).featureChoice || {}
    var prevAll = {}
    ;(this.data.featureGroups || []).forEach(function (g) { prevAll[g.idx] = !!g.all })

    if (!classes.length) {
      this.setData({ featureGroups: [], featureAcquired: 0, featureTotal: 0 })
      this._rawFeat = {}
      return
    }

    var acquiredSum = 0
    var totalSum = 0
    var rawFeat = {}
    var groupPicks = {}
    var boundSeen = {}
    // 已熟练的技能：专精类特性的候选项要标出来（未熟练的也能选，但会提示）
    var profSkills = []
    try {
      var skPlan = this._skillPlan()
      ;(skPlan.auto || []).forEach(function (k) { profSkills.push(SR.skillName(k)) })
    } catch (err) {}
    ;(this.data.selections.skill || []).forEach(function (n) {
      if (profSkills.indexOf(n) < 0) profSkills.push(n)
    })

    var groups = classes.map(function (c, idx) {
      var lv = Number(c.level) || 1
      var all = !!prevAll[idx]
      // 同名特性随等级重复的条目合并为一条（等级标只显示获得等级，级值进 ★ 行）
      var mainList = FT.mergeFeatureList(classFeatures(edition, c.name))
      var subList = FT.mergeFeatureList(subclassFeatures(edition, c.name, c.subclass))
      var siblings = mainList.concat(subList)
      // 子职名单独取：classSubRanges 依赖先跑过职业变更，重新载入存档时可能还没算好
      var clsData = classesOf(edition).filter(function (x) { return x.name === c.name })[0]
      var subNames = subclassesOf(clsData && clsData.data).map(function (s) { return s.name })

      function pack(list, kind, sourceName) {
        return list.map(function (f) {
          var flv = Number(f.lv) || 0
          var choiceKey = c.name + '|' + f.name
          var choices = FT.parseFeatureChoices(f.desc)
          var rawKey = idx + '|' + kind + '|' + flv + '|' + f.name
          rawFeat[rawKey] = { edition: edition, cls: c.name, sub: kind === '子职' ? (c.subclass || '') : '', name: f.name, desc: f.desc || '' }

          // 「有分支可选」的特性：奥术传承选学派、专精选技能、战斗风格…
          var pick = FP.parsePick({
            edition: edition,
            cls: c.name,
            sub: kind === '子职' ? (c.subclass || '') : '',
            name: f.name,
            desc: f.desc || '',
            allDesc: f.descAll || f.desc,
            lv: flv,
            lvs: f.lvs,
            level: lv,
            siblings: siblings,
            subclasses: subNames,
            proficient: profSkills
          })
          // 子职绑定型（「这个特性就是选子职」）每个职业只留最早的一条，避免重复挂同一入口
          if (pick && pick.bound) {
            if (boundSeen[c.name]) pick = null
            else boundSeen[c.name] = true
          }
          if (pick) groupPicks[rawKey] = pick

          var picked = FP.pickedOf(fcSel[choiceKey])
          if (pick && pick.bound) picked = c.subclass ? [c.subclass] : []
          var pickText = ''
          if (pick) {
            if (pick.bound) pickText = c.subclass ? '已选：' + c.subclass : '点击前往「子职」选择'
            else pickText = FP.textOf(pick, picked)
          }

          return {
            fid: rawKey,
            rawKey: rawKey,
            lv: flv,
            name: f.name,
            nameEn: f.en || '',
            cat: f.cat || '',
            limit: f.limit || '',
            brief: FT.briefOf(edition, c.name, kind === '子职' ? (c.subclass || '') : '', f.name, f.desc) ||
              FT.formatDescLines(f.desc) || '',
            desc: FT.formatDescLines(f.desc) || '',
            scale: f.scale || '',
            kind: kind,
            sourceName: sourceName,
            choices: choices,
            pick: !!pick,
            pickBound: !!(pick && pick.bound),
            pickTitle: pick ? pick.title : '',
            pickNeed: pick ? pick.count : 0,
            pickGot: picked.length,
            pickPicked: picked,
            pickText: pickText,
            choiceKey: choiceKey,
            choice: fcSel[choiceKey] || '',
            got: flv <= lv
          }
        })
      }

      var merged = pack(mainList, '本职', c.name).concat(pack(subList, '子职', c.subclass || ''))
      merged.sort(function (a, b) {
        if (a.lv !== b.lv) return a.lv - b.lv
        return a.kind === b.kind ? 0 : (a.kind === '本职' ? -1 : 1)
      })
      var gotCount = merged.filter(function (f) { return f.got }).length
      var pendingCount = merged.length - gotCount

      acquiredSum += gotCount
      totalSum += merged.length

      return {
        idx: idx,
        name: c.name,
        level: lv,
        isMain: idx === 0,
        subclass: c.subclass || '',
        total: merged.length,
        gotCount: gotCount,
        pendingCount: pendingCount,
        all: all,
        // 已获得 +（展开时）未获得
        items: merged.filter(function (f) { return all || f.got }),
        empty: !merged.length,
        emptyText: merged.length ? '' : (c.subclass ? '未收录该职业 / 子职的特性数据' : '选择子职后可显示子职特性')
      }
    })

    this._rawFeat = rawFeat
    this._picks = groupPicks
    this.setData({ featureGroups: groups, featureAcquired: acquiredSum, featureTotal: totalSum })
  },

  /* ---------------- 特性详细弹窗（ⓘ） ---------------- */

  showFeatureDetail: function (e) {
    var key = (e.currentTarget.dataset || {}).key
    var raw = this._rawFeat && this._rawFeat[key]
    if (!raw) return
    var item = null
    ;(this.data.featureGroups || []).forEach(function (g) {
      (g.items || []).forEach(function (it) { if (it.rawKey === key) item = it })
    })
    var blocks = FT.detailOf(raw.edition, raw.cls, raw.sub, raw.name, raw.desc)
    if (!blocks.length) blocks = [{ t: 'p', x: '暂无详细文本。' }]
    var meta = []
    if (item) {
      if (item.lv) meta.push('第 ' + item.lv + ' 级')
      if (item.kind) meta.push(item.kind)
      if (item.cat) meta.push(item.cat)
      if (item.limit) meta.push(item.limit)
    }
    this.setData({
      featureDetail: {
        title: raw.name,
        subtitle: item ? (item.nameEn || '') : '',
        meta: meta.join(' · '),
        blocks: blocks
      }
    })
  },

  closeFeatureDetail: function () {
    this.setData({ featureDetail: null })
  },

  /** 展开 / 收起某职业「尚未获得」的特性 */
  toggleFeatureAll: function (e) {
    var idx = Number(e.currentTarget.dataset.idx)
    var groups = this.data.featureGroups || []
    if (isNaN(idx) || !groups[idx]) return
    var patch = {}
    patch['featureGroups[' + idx + '].all'] = !groups[idx].all
    var self = this
    this.setData(patch, function () { self.buildFeatureGroups() })
  },

  /**
   * 打开职业特性的分支选择弹窗。
   * 两类：①本职业特性的固定选项（战斗风格 / 专精 / 超魔法 …）单选或多选；
   *       ②「这个特性就是选子职」（奥术传承 / 宗派 / 神圣领域）直接转到子职选择。
   */
  openFeatureChoice: function (e) {
    var ds = e.currentTarget.dataset
    var gIdx = Number(ds.gidx)
    var fid = ds.fid
    var grp = (this.data.featureGroups || [])[gIdx]
    if (!grp) return
    var item = (grp.items || []).filter(function (it) { return it.fid === fid })[0]
    if (!item || !item.pick) return
    var pick = (this._picks || {})[fid]
    if (!pick) return

    // 子职绑定型：交给「子职」选择器，避免两处各记一份
    if (pick.bound) {
      this.openSubclassPicker({ currentTarget: { dataset: { index: grp.idx } } })
      return
    }

    var picked = FP.pickedOf(item.pickPicked).filter(function (n) {
      return pick.options.some(function (o) { return o.name === n })
    })
    var active = -1
    if (pick.count === 1 && picked.length) {
      pick.options.forEach(function (o, i) { if (o.name === picked[0]) active = i })
    }
    var items = pick.options.map(function (o) {
      return {
        label: o.name,
        desc: (o.en ? o.en + ' · ' : '') + (o.desc || '')
      }
    })
    var sub = grp.name + ' · LV ' + grp.level
    if (pick.count > 1) sub += ' · 选 ' + pick.count + ' 项 · 已选 ' + picked.length + ' 项'
    else sub += ' · 选 1 项' + (pick.note ? ' · ' + pick.note : '')
    this.setData({
      picker: {
        show: true,
        title: pick.title || item.name,
        subtitle: sub,
        items: items,
        active: active,
        multi: pick.mode === 'multi',
        limit: pick.count,
        picked: picked,
        kind: 'featureChoice',
        key: item.choiceKey,
        id: 0
      }
    })
  },

  /** 确认职业特性的选项（写入 selections.featureChoice，持久化并重算特性面板） */
  applyFeatureChoice: function (key, names) {
    var sel = this.data.selections || {}
    var next = Object.assign({}, sel.featureChoice || {})
    var arr = (Array.isArray(names) ? names : [names]).filter(function (x) {
      return typeof x === 'string' && x
    })
    if (arr.length) next[key] = arr
    else delete next[key]
    var self = this
    this.setData({ selections: Object.assign({}, sel, { featureChoice: next }) }, function () {
      self.buildFeatureGroups()
      self._saveState()
    })
  },

  buildSpellOptions: function (keyword) {
    var classes = this.data.classes || []
    var level = this.data.level
    var self = this
    var FO = svc.getFilterOptions()
    var schoolRange = ['全部学派'].concat(FO.schools.map(function (s) { return s.name }))
    var sIdx = Math.max(0, Math.min(schoolRange.length - 1, Number(this.data.spellSchoolIndex) || 0))
    this.refreshSpellMeta()

    if (!classes.length) {
      this.setData({
        spellOptions: [],
        spellSchoolRange: schoolRange,
        spellSchoolIndex: 0,
        spellRingRange: ['全部环位', '戏法'],
        spellRingIndex: 0,
        spellHint: '请先在「职业」类目选择职业与等级，法表将按其施法能力与环位限制展示'
      })
      return
    }

    var caster = MC.calcSpellcasting(classes, this.data.edition)
    var spellClassList = []
    var hasMonkCaster = false
    classes.forEach(function (c) {
      var name = MC.normClass(c.name)
      var sub = c.subclass || ''
      var sc = spellClassName(c.name)
      if (MC.FULL_CASTER_SET[name] || MC.HALF_CASTER_SET[name]) {
        if (spellClassList.indexOf(sc) < 0) spellClassList.push(sc)
      } else {
        var subCaster = sub ? SKF.subclassCaster[sub] : null
        if (subCaster && subCaster.class === c.name) {
          if (subCaster.ringType === 'monk') hasMonkCaster = true
          else if (subCaster.ringType === 'third') {
            if (spellClassList.indexOf(subCaster.spellClass) < 0) spellClassList.push(subCaster.spellClass)
          }
        }
      }
    })

    // 复合施法等级对应的最高可用环位
    var maxRingLv = 0
    caster.slots.forEach(function (n, i) { if (n > 0) maxRingLv = i + 1 })

    // 若有契约魔法但无法术位，仍可用契约法术位施放低环法术（取 1 环）
    if (caster.hasPact) {
      if (spellClassList.indexOf('魔契师') < 0) spellClassList.push('魔契师')
      if (maxRingLv < 1) maxRingLv = Math.min(5, Math.max(1, Math.ceil(caster.pactLevel / 2)))
    }

    // 环位筛选范围：戏法 + 当前可用最高环位
    var ringRange = ['全部环位', '戏法']
    var ringLevels = [null, 0]
    for (var r = 1; r <= Math.min(9, maxRingLv); r++) {
      ringRange.push(FO.levels.filter(function (x) { return x.num === r }).map(function (x) { return x.label })[0] || (r + '环'))
      ringLevels.push(r)
    }
    var rIdx = Math.max(0, Math.min(ringRange.length - 1, Number(this.data.spellRingIndex) || 0))
    var ringSel = ringLevels[rIdx]

    if (!spellClassList.length && !hasMonkCaster) {
      var hint = classes.map(function (c) { return c.name }).join('、') + ' 不具备本职施法能力' +
        '（战士奥法骑士 / 游荡者诡术师 / 武僧四象宗等子职可解锁施法）'
      // 非施法职业：仍展示种族 / 职业特性授予的法术（如有）
      var granted0 = this._grantedSpellMap()
      var rows0 = Object.keys(granted0).length
        ? this._grantedSpellRows(granted0, {}, keyword, null, null, '')
        : []
      this.setData({
        spellOptions: rows0,
        spellSchoolRange: schoolRange,
        spellRingRange: ringRange,
        spellRingIndex: rIdx,
        spellSchoolIndex: sIdx,
        spellHint: rows0.length ? '以下为种族 / 职业特性授予的法术；' + hint : hint
      })
      return
    }

    if (hasMonkCaster && !spellClassList.length) {
      this.setData({ spellOptions: [], spellHint: '四象宗通过「气」施展元素法门，不适用标准法术环位' })
      return
    }

    if (maxRingLv < 1) {
      var grantedLv0 = this._grantedSpellMap()
      var rowsLv0 = Object.keys(grantedLv0).length
        ? this._grantedSpellRows(grantedLv0, {}, keyword, null, null, '')
        : []
      if (rowsLv0.length) {
        this.setData({
          spellOptions: rowsLv0,
          spellHint: '当前等级尚未获得法术位；以下为种族 / 职业特性授予的法术'
        })
        return
      }
      this.setData({ spellOptions: [], spellHint: '当前等级尚未获得法术位（需达对应施法等级）' })
      return
    }

    var levelFilter = [ringSel]
    if (ringSel === null) {
      // 全部环位：只取当前可用的环位，避免高环法术占满分页把低环挤掉
      levelFilter = []
      for (var lvI = 0; lvI <= maxRingLv; lvI++) levelFilter.push(lvI)
    }

    var res = svc.search({
      keyword: keyword || '',
      edition: this.data.edition,
      classes: spellClassList,
      levels: levelFilter,
      schools: sIdx > 0 ? [schoolRange[sIdx]] : [],
      sort: 'level',
      desc: !!this.data.spellDesc,
      page: 1,
      pageSize: 500
    })

    var items = res.items
      .filter(function (it) { return it.levelNum <= maxRingLv })
      .map(function (it) {
        return {
          id: it.id,
          name: it.name,
          nameEn: it.nameEn,
          desc: it.levelLabel + ' · ' + (it.school || '') + (it.isRitual ? ' · 仪式' : ''),
          ring: it.levelLabel,
          school: it.school || '',
          levelNum: it.levelNum,
          locked: false
        }
      })

    // 职业特性 / 种族授予的法术：法表未包含时补充进列表。
    // 只补「真法术」（法术库命中的才能施放、耗法术位）；消耗职业技能次数 / 特殊点数的特性技能天然被排除。
    var edition = this.data.edition
    var grantedMap = this._grantedSpellMap()
    var haveNames = {}
    items.forEach(function (it) { haveNames[it.name] = 1 })
    var schoolName = sIdx > 0 ? schoolRange[sIdx] : ''
    var grantedRows = this._grantedSpellRows(grantedMap, haveNames, keyword, ringSel, maxRingLv, schoolName)
    items = items.concat(grantedRows).sort(function (a, b) { return a.levelNum - b.levelNum })

    var hintParts = []
    if (caster.detail) hintParts.push('施法等级：' + caster.detail)
    if (caster.hasPact) hintParts.push('契约魔法：魔契师 ' + caster.pactLevel + ' 级，可用 ' + caster.pactSlots + ' 个 ' + (caster.pactSlotLevel || Math.ceil(caster.pactLevel / 2)) + ' 环契约法术位')
    if (hasMonkCaster) hintParts.push('四象宗元素法门不在此列')
    if (res.total > items.length) hintParts.push('共 ' + res.total + ' 条，仅显示前 ' + items.length + ' 条，可用搜索缩小范围')

    this.setData({
      spellOptions: items,
      spellSchoolRange: schoolRange,
      spellRingRange: ringRange,
      spellRingIndex: rIdx,
      spellSchoolIndex: sIdx,
      spellHint: hintParts.join('；'),
      mcSlots: caster.slots
    })
  },

  onSpellRing: function (e) {
    this.setData({ spellRingIndex: Number(e.detail.value) || 0 })
    this._scrollSpellToTop()
    this.buildSpellOptions(this.data.spellQuery)
    this.buildRows()
  },

  onSpellSchool: function (e) {
    this.setData({ spellSchoolIndex: Number(e.detail.value) || 0 })
    this._scrollSpellToTop()
    this.buildSpellOptions(this.data.spellQuery)
    this.buildRows()
  },

  toggleSpellOrder: function () {
    this.setData({ spellDesc: !this.data.spellDesc })
    this._scrollSpellToTop()
    this.buildSpellOptions(this.data.spellQuery)
    this.buildRows()
  },

  _scrollSpellToTop: function () {
    this.setData({ scrollTop: 0, showTop: false })
  },

  /** 查某个法术名对应的环位（0 = 戏法），未知返回 null */
  _spellRing: function (name) {
    var cache = this._ringCache || (this._ringCache = {})
    var k = this.data.edition + '|' + name
    if (cache[k] !== undefined) return cache[k]
    var row = (this.data.spellOptions || []).filter(function (o) { return o.name === name })[0]
    var lv = row ? row.levelNum : null
    if (lv === null) {
      var res = svc.search({ keyword: name, edition: this.data.edition, page: 1, pageSize: 50 })
      var hit = res.items.filter(function (it) { return it.name === name })[0] || res.items[0]
      lv = hit && hit.levelNum !== undefined ? hit.levelNum : null
    }
    cache[k] = lv
    return lv
  },

  /**
   * 把「授予法术」映射转成法表行：跳过已在法表中的名字；法术库命中才补（真法术）。
   * ringSel = null 表示全部环位（按 maxRingLv 过滤）；schoolName 为空表示不限学派。
   */
  _grantedSpellRows: function (grantedMap, haveNames, keyword, ringSel, maxRingLv, schoolName) {
    var edition = this.data.edition
    var rows = []
    Object.keys(grantedMap).forEach(function (n) {
      if (haveNames[n]) return
      if (keyword && n.indexOf(keyword) < 0) return
      var hit = svc.search({ keyword: n, edition: edition, page: 1, pageSize: 50 }).items
        .filter(function (it) { return it.name === n })[0] || null
      if (!hit) return
      if (maxRingLv !== null && hit.levelNum > maxRingLv) return
      if (ringSel !== null && hit.levelNum !== ringSel) return
      if (schoolName && hit.school !== schoolName) return
      var g = grantedMap[n]
      haveNames[n] = 1
      rows.push({
        id: hit.id,
        name: hit.name,
        nameEn: hit.nameEn,
        desc: hit.levelLabel + ' · ' + (hit.school || '') + (hit.isRitual ? ' · 仪式' : '') +
          ' · ' + g.source + (g.mode === 'always' ? '（始终准备）' : ''),
        ring: hit.levelLabel,
        school: hit.school || '',
        levelNum: hit.levelNum,
        granted: true,
        locked: false
      })
    })
    return rows
  },

  /**
   * 当前角色已获得的「授予法术」映射：name -> { source, mode }
   * 来源：职业 / 子职特性（featureSpellData）+ 种族 / 血系自带法术。
   * mode: always = 始终准备（不占装配额度）；list = 法表扩展（可学习，占额度）。
   * 判定为真法术的前提是其存在于法术库（法表补充时再校验一次）。
   */
  _grantedSpellMap: function () {
    var ed = this.data.edition
    var map = {}
    var classes = this.data.classes || []
    classes.forEach(function (c) {
      var lv = Number(c.level) || 1
      var keys = featureKeyList(c.name)
      ;(FSD[ed] || []).forEach(function (entry) {
        if (keys.indexOf(entry.cls) < 0) return
        if ((entry.featLv || 1) > lv) return
        if (entry.sub && entry.sub !== c.subclass) return
        var src = entry.sub ? (entry.cls + ' · ' + entry.sub) : (entry.cls + ' · ' + entry.feature)
        entry.spells.forEach(function (s) {
          if ((s.atLv || 1) > lv) return
          if (!map[s.name] || map[s.name].mode !== 'always') {
            map[s.name] = { source: src, mode: entry.mode || 'always' }
          }
        })
      })
    })
    var raceName = this.data.selections.race || ''
    var branchName = this.data.selections.raceOption || ''
    if (branchName === '默认（不启用该分支）') branchName = ''
    var level = this.data.level
    ;((FSD.race && FSD.race[ed]) || []).forEach(function (entry) {
      if (entry.race !== raceName) return
      if (entry.sub && entry.sub !== branchName) return
      var src = entry.race + (entry.sub ? ' · ' + entry.sub : '')
      entry.spells.forEach(function (s) {
        if ((s.atLv || 1) > level) return
        if (!map[s.name]) map[s.name] = { source: src, mode: 'always' }
      })
    })
    return map
  },

  /** 重算「可装配上限」与已占用数量（戏法不占上限） */
  refreshSpellMeta: function () {
    var self = this
    var granted = this._grantedSpellMap()
    var prep = MC.spellPreparation(this.data.classes || [], this.data.abilities, this.data.edition)
    var count = 0
    ;(this.data.selections.spell || []).forEach(function (n) {
      // 特性 / 种族授予的「始终准备」法术不占装配额度
      if (granted[n] && granted[n].mode === 'always') return
      var lv = self._spellRing(n)
      if (lv !== null && lv >= 1) count += 1
    })
    var detail = prep.classes.map(function (c) {
      return c.name + ' ' + c.level + '级 ' + c.count + '道'
    }).join(' · ')
    this.setData({
      spellLimit: prep.total,
      spellCount: count,
      spellLimitDetail: detail,
      spellLimitText: prep.total > 0
        ? ('可装配 ' + prep.total + ' 道，已选 ' + count + ' 道')
        : ''
    })
  },

  /**
   * 添加法术前的额度校验：
   * 戏法不占额度；1 环及以上占用「可装配法术」总数（按职业规则计算）。
   * 超限时弹窗提醒并阻止添加。
   */
  _canAddSpell: function (nextSel, name) {
    // 特性 / 种族授予的「始终准备」法术不占装配额度
    var granted = this._grantedSpellMap()
    if (granted[name] && granted[name].mode === 'always') return true
    var lv = this._spellRing(name)
    if (lv === null || lv < 1) return true
    var limit = this.data.spellLimit
    var self = this
    if (!limit) {
      wx.showModal({
        title: '暂无装配额度',
        content: '当前职业与等级尚未获得可准备 / 已知法术额度，暂时无法装配 ' + lv + ' 环法术。',
        showCancel: false,
        confirmText: '知道了',
        confirmColor: '#D4AF37'
      })
      return false
    }
    var used = 0
    ;(nextSel.spell || []).forEach(function (n) {
      var l = self._spellRing(n)
      if (l !== null && l >= 1) used += 1
    })
    if (used < limit) return true
    var detail = this.data.spellLimitDetail ? '\n\n计算依据：' + this.data.spellLimitDetail : ''
    wx.showModal({
      title: '超出可装配数量',
      content: '当前角色最多可装配 ' + limit + ' 道法术（戏法不占额度），已选满 ' + used + ' 道。\n如需加入「' + name + '」，请先取消一道已选法术。' + detail,
      showCancel: false,
      confirmText: '知道了',
      confirmColor: '#D4AF37'
    })
    return false
  },


  onSpellSearch: function (e) {
    var v = e.detail.value || ''
    if (v === this.data.spellQuery) return
    this.setData({ spellQuery: v })
    this.buildSpellOptions(v)
    this.buildRows()
  },

  /* ---------------- 属性点数（30 上限，无点数购买扣费） ---------------- */

  onAbilityDelta: function (e) {
    var key = e.currentTarget.dataset.key
    var delta = Number(e.currentTarget.dataset.delta)
    var abilities = this.data.abilities.slice()
    var idx = -1
    for (var i = 0; i < abilities.length; i++) {
      if (abilities[i].key === key) { idx = i; break }
    }
    if (idx < 0) return

    var newV = abilities[idx].value + delta
    if (newV < ABILITY_MIN || newV > ABILITY_MAX) return

    abilities[idx].value = newV
    var self = this
    this.setData({ abilities: abilities }, function () {
      // 2014 准备施法者的额度 = 施法属性调整值 + 等级，属性变化需重算
      self.refreshSpellMeta()
      self.syncPreview()
      self._saveState()
    })
  },

  /* ---------------- 预览 ---------------- */

  syncPreview: function () {
    var s = this.data.selections
    var chips = []
    var add = function (label, value) {
      if (value) chips.push({ label: label, value: value })
    }
    add('种族', s.race)
    var classes = this.data.classes || []
    if (classes.length) {
      var classText = classes.map(function (c) {
        return c.name + (classes.length > 1 ? ' ' + c.level : '')
      }).join(' / ')
      add(classes.length > 1 ? '兼职' : '职业', classText)
    } else {
      add('职业', s.class)
    }
    add('背景', s.background)
    if (s.skill && s.skill.length) add('技能熟练', s.skill.length + ' 项')
    var subTexts = classes.map(function (c) {
      if (!c.subclass) return ''
      return classes.length > 1 ? (c.name + '：' + c.subclass) : c.subclass
    }).filter(Boolean)
    if (subTexts.length) add('子职', subTexts.join(' / '))
    else add('子职', s.subclass)
    if (s.feat.length) add('专长', s.feat.join('、'))
    if (s.spell.length) add('法术', s.spell.length + ' 个')

    var abilities = this.data.abilities.map(function (a) {
      a.mod = abilityModifier(a.value)
      return a
    })

    this.setData({ chips: chips, abilities: abilities })
  },

  /* ---------------- 回到顶端 ---------------- */

  onScroll: function (e) {
    var y = e.detail.scrollTop || 0
    this.setData({ showTop: y > 160 })
  },

  backToTop: function () {
    this.setData({ scrollTop: 0, showTop: false })
  }
})
