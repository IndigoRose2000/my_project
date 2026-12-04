// 人物建卡页：博德之门风格的类目 / 选项式建卡界面（静态数据，不依赖云服务）
// 数据来源：data/characterData.js（由 reference_data 的 DND2014 职业特点 / 种族指南提取）
var svc = require('../../services/spellService')
var CHAR = require('../../data/characterData')
var app = getApp()

var CATEGORIES = [
  { key: 'race', label: '种族', icon: '◈' },
  { key: 'class', label: '职业', icon: '⚔' },
  { key: 'background', label: '背景', icon: '✦' },
  { key: 'subclass', label: '子职', icon: '❖' },
  { key: 'feat', label: '专长', icon: '✧' },
  { key: 'spell', label: '法术', icon: '✵' },
  { key: 'ability', label: '属性', icon: '◉' }
]

// 种族：直接用参考数据
var RACES = CHAR.races.map(function (r) {
  var attrs = []
  if (r.asi) attrs.push('属性：' + r.asi)
  if (r.size) attrs.push(r.size)
  if (r.speed) attrs.push('速度 ' + r.speed)
  if (r.darkvision && r.darkvision !== '—') attrs.push('黑暗视觉 ' + r.darkvision)
  return { name: r.name, desc: attrs.join(' · '), data: r }
})

// 职业：直接用参考数据
var CLASSES = CHAR.classes.map(function (c) {
  var attrs = []
  if (c.primaryAttr) attrs.push('主属性 ' + c.primaryAttr)
  if (c.hitDie) attrs.push('生命骰 ' + c.hitDie)
  if (c.spellType) attrs.push(c.spellType)
  return { name: c.name, desc: attrs.join(' · '), data: c }
})

var BACKGROUNDS = [
  { name: '学徒', desc: '在导师身边习得技艺的年轻学习者' },
  { name: '艺人', desc: '以表演取悦观众的街头艺人' },
  { name: '罪犯', desc: '在阴影中求生的不法之徒' },
  { name: '平民英雄', desc: '身处平凡却做出不凡之举' },
  { name: '贵族', desc: '生于权势与礼仪之家' },
  { name: '隐士', desc: '远离尘世的沉思者' },
  { name: '士兵', desc: '经历过战火的职业军人' },
  { name: '水手', desc: '在风浪中讨生活的航海者' },
  { name: '学者', desc: '埋首书卷的知识追寻者' },
  { name: '矿工', desc: '在地下深处挖掘宝藏的劳工' }
]

var FEATS = [
  { name: '警觉', desc: '先攻获得加成，不会被突袭' },
  { name: '坚韧', desc: '生命值上限提升，疾病抗性' },
  { name: '幸运', desc: '重掷不满意的骰点' },
  { name: '魔法启蒙', desc: '习得两个戏法与一个 1 环法术' },
  { name: '神射手', desc: '远程攻击更为精准致命' },
  { name: '双手战士', desc: '双手武器的强力打击' },
  { name: '洞察', desc: '看穿对手的意图与破绽' },
  { name: '研究员', desc: '在图书馆与调查中如鱼得水' },
  { name: '精灵之血', desc: '获得黑暗视觉与精灵抗性' },
  { name: '异地之才', desc: '掌握一门额外语言与工具' }
]

// 标准点数购买：8=0 / 9=1 / 10=2 / 11=3 / 12=4 / 13=5 / 14=7 / 15=9
var ABILITY_COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }
var POINT_BUDGET = 27

function abilityModifier(v) {
  var m = Math.floor((v - 10) / 2)
  return m >= 0 ? '+' + m : '' + m
}

/* ------------------------------------------------------------------ *
 * 法术环位解锁规则（按职业 + 等级）
 *   - 全施法者（法师/牧师/德鲁伊/术士/吟游诗人/魔契师）：戏法 1 级、1 环 1 级、
 *     2 环 3 级、3 环 5 级、4 环 7 级、5 环 9 级、6 环 11 级、7 环 13 级、
 *     8 环 15 级、9 环 17 级
 *   - 半施法者（圣武士/游侠/奇械师）：1 环 2 级、2 环 5 级、3 环 9 级、
 *     4 环 13 级、5 环 17 级
 *   - 非施法职业：无法术可选
 * ------------------------------------------------------------------ */

// 各职业首次获得对应环位法术位的等级（0 = 戏法）
var FULL_CASTER_LEVEL = { 0: 1, 1: 1, 2: 3, 3: 5, 4: 7, 5: 9, 6: 11, 7: 13, 8: 15, 9: 17 }
var HALF_CASTER_LEVEL = { 1: 2, 2: 5, 3: 9, 4: 13, 5: 17 }

// 法术数据中的职业名 -> 施法节奏类型
var HALF_CASTERS = { '圣武士': true, '游侠': true, '奇械师': true }

// 法术数据中实际出现的职业名（用于按职业过滤法术）
var SPELL_CLASS_NAMES = ['牧师', '魔契师', '法师', '吟游诗人', '术士', '德鲁伊', '奇械师', '游侠', '圣武士']

// 建卡职业名 -> 法术数据职业名 的映射
var CLASS_TO_SPELL_CLASS = {
  '魔契师（邪术师）': '魔契师',
  '魔契师': '魔契师'
}

function spellClassName(clsName) {
  return CLASS_TO_SPELL_CLASS[clsName] || clsName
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
    isLandscape: false,
    isWide: false,
    theme: 'dark',

    name: '',
    level: 1,
    levelRange: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
    levelIndex: 0,

    categories: CATEGORIES,
    activeCat: 'race',
    activeLabel: '种族',
    rows: [],
    spellQuery: '',
    spellOptions: [],
    // 法术区提示：无职业/无施法能力时显示
    spellHint: '',

    selections: {
      race: '', class: '', background: '', subclass: '', feat: [], spell: []
    },
    abilities: [
      { key: 'str', label: '力量', short: 'STR', value: 10 },
      { key: 'dex', label: '敏捷', short: 'DEX', value: 10 },
      { key: 'con', label: '体质', short: 'CON', value: 10 },
      { key: 'int', label: '智力', short: 'INT', value: 10 },
      { key: 'wis', label: '感知', short: 'WIS', value: 10 },
      { key: 'cha', label: '魅力', short: 'CHA', value: 10 }
    ],
    remainingPoints: POINT_BUDGET,

    chips: [],
    scrollTop: 0,
    showTop: false
  },

  onLoad: function () {
    this.computeLayout()
    this.applyTheme()
    this.buildSpellOptions('')
    this.buildRows()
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

  toggleTheme: function () {
    var next = this.data.theme === 'dark' ? 'light' : 'dark'
    app.setTheme(next)
    this.setData({ theme: next })
  },

  computeLayout: function () {
    var info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    var statusBar = info.statusBarHeight || 20
    var ww = info.windowWidth || 0
    var wh = info.windowHeight || 0
    this.setData({
      statusStyle: 'padding-top:' + statusBar + 'px;',
      isLandscape: ww > wh,
      isWide: ww >= 600
    })
  },

  goBack: function () {
    wx.navigateBack()
  },

  /* ---------------- 名称 / 等级 ---------------- */

  onName: function (e) {
    this.setData({ name: e.detail.value || '' }, this.syncPreview)
  },

  onLevelChange: function (e) {
    var idx = Number(e.detail.value)
    if (isNaN(idx) || idx < 0 || idx > 19) return
    this.setData({ levelIndex: idx, level: idx + 1 }, function () {
      // 等级变化会影响法表的可用环位，需重建法术选项与当前行
      this.buildSpellOptions(this.data.spellQuery)
      this.buildRows()
      this.syncPreview()
    })
  },

  /* ---------------- 类目 / 选项 ---------------- */

  switchCat: function (e) {
    var key = e.currentTarget.dataset.key
    var cat = CATEGORIES.filter(function (c) { return c.key === key })[0]
    if (!cat || key === this.data.activeCat) return
    this.setData({ activeCat: key, activeLabel: cat.label, scrollTop: 0, showTop: false })
    // 切到法术类目时，按当前职业/等级重建法表（环位限制 + 环位排序）
    if (key === 'spell') this.buildSpellOptions(this.data.spellQuery)
    this.buildRows()
  },

  sourceFor: function (key) {
    if (key === 'race') return RACES
    if (key === 'class') return CLASSES
    if (key === 'background') return BACKGROUNDS
    if (key === 'subclass') {
      var cls = this.data.selections.class
      var clsData = CLASSES.filter(function (c) { return c.name === cls })[0]
      var subs = clsData ? clsData.data.subclasses : []
      if (!cls) {
        return [{ name: '请先选择职业', desc: '子职跟随职业联动', disabled: true }]
      }
      if (!subs.length) {
        return [{ name: '该职业无子职', desc: cls + ' 未收录子职选项', disabled: true }]
      }
      return subs.map(function (s) {
        return { name: s.name, desc: s.desc || (cls + ' 的可选子职') }
      })
    }
    if (key === 'feat') return FEATS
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
      return {
        name: item.name,
        desc: item.desc || '',
        ring: item.ring || '',          // 法表的环位标签
        levelNum: item.levelNum,        // 环位数值（用于排序展示）
        locked: !!item.locked,          // 因等级不足而锁定
        disabled: !!item.disabled,
        selected: self.isSelected(key, item.name)
      }
    })
    this.setData({ rows: rows })
  },

  toggleOption: function (e) {
    var name = e.currentTarget.dataset.name
    if (!name) return
    var key = this.data.activeCat
    var rows = this.data.rows
    var row = rows.filter(function (r) { return r.name === name })[0]
    if (!row || row.disabled || row.locked) return

    var sel = this.data.selections
    var next = {}
    for (var k in sel) {
      if (Object.prototype.hasOwnProperty.call(sel, k)) {
        next[k] = Array.isArray(sel[k]) ? sel[k].slice() : sel[k]
      }
    }

    if (key === 'feat' || key === 'spell') {
      var i = next[key].indexOf(name)
      if (i > -1) next[key].splice(i, 1)
      else next[key].push(name)
    } else {
      next[key] = (next[key] === name) ? '' : name
      // 换职业后旧子职失效
      if (key === 'class') next.subclass = ''
    }

    this.setData({ selections: next })
    this.buildRows()
    this.syncPreview()
  },

  /* ---------------- 法术搜索（按职业 + 等级限制，环位排序） ---------------- */

  buildSpellOptions: function (keyword) {
    var cls = this.data.selections.class
    var level = this.data.level
    var sc = cls ? spellClassName(cls) : ''

    // 未选职业，或该职业不是施法职业 → 无可用法术
    if (!sc || SPELL_CLASS_NAMES.indexOf(sc) < 0) {
      var hint = !cls ? '请先在「职业」类目选择职业，法表将按其与等级限制展示'
        : cls + ' 不具备本职施法能力，无可用法术'
      this.setData({ spellOptions: [], spellHint: hint })
      return
    }

    // 当前职业在该等级可用的最高环位
    var maxRingLv = maxRing(sc, level)

    // 查询：按该职业过滤，环位升序（始终环位排序）
    var res = svc.search({
      keyword: keyword || '',
      edition: '2014',
      classes: [sc],
      sort: 'level',
      desc: false,
      page: 1,
      pageSize: 500
    })

    var self = this
    var items = res.items
      .filter(function (it) {
        return it.levelNum <= maxRingLv
      })
      .map(function (it) {
        return {
          name: it.name,
          nameEn: it.nameEn,
          desc: it.levelLabel + ' · ' + it.school,
          ring: it.levelLabel,
          levelNum: it.levelNum,
          locked: false
        }
      })

    // 若 maxRing < 0（理论上不会走到），兜底
    this.setData({
      spellOptions: items,
      spellHint: items.length ? '' : '当前职业在 ' + level + ' 级暂无可选法术'
    })
  },

  onSpellSearch: function (e) {
    var v = e.detail.value || ''
    if (v === this.data.spellQuery) return
    this.setData({ spellQuery: v })
    this.buildSpellOptions(v)
    this.buildRows()
  },

  /* ---------------- 属性点数 ---------------- */

  onAbilityDelta: function (e) {
    var key = e.currentTarget.dataset.key
    var delta = Number(e.currentTarget.dataset.delta)
    var abilities = this.data.abilities.slice()
    var idx = -1
    for (var i = 0; i < abilities.length; i++) {
      if (abilities[i].key === key) { idx = i; break }
    }
    if (idx < 0) return

    var oldV = abilities[idx].value
    var newV = oldV + delta
    if (newV < 8 || newV > 15) return
    var costDiff = (ABILITY_COST[newV] || 0) - (ABILITY_COST[oldV] || 0)
    if (this.data.remainingPoints - costDiff < 0) return

    abilities[idx].value = newV
    this.setData({
      abilities: abilities,
      remainingPoints: this.data.remainingPoints - costDiff
    }, this.syncPreview)
  },

  /* ---------------- 预览 ---------------- */

  syncPreview: function () {
    var s = this.data.selections
    var chips = []
    var add = function (label, value) {
      if (value) chips.push({ label: label, value: value })
    }
    add('种族', s.race)
    add('职业', s.class)
    add('背景', s.background)
    add('子职', s.subclass)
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
