// 人物建卡页：博德之门风格的类目 / 选项式建卡界面（静态数据，不依赖云服务）
// 数据来源：data/characterData.js（2014 职业特点 / 种族指南）、data/characterData2024.js（2024 版）、data/skillFeatData.js（技能专长）
var svc = require('../../services/spellService')
var CHAR2014 = require('../../data/characterData')
var CHAR2024 = require('../../data/characterData2024')
var SKF = require('../../data/skillFeatData')
var store = require('../../services/characterStore')
var MC = require('../../services/multiclassService')
var app = getApp()

// 类目顺序：属性在前，其次种族；技能熟练置于背景之后、子职之前
var CATEGORIES = [
  { key: 'ability', label: '属性', icon: '◉' },
  { key: 'race', label: '种族', icon: '◈' },
  { key: 'class', label: '职业', icon: '⚔' },
  { key: 'background', label: '背景', icon: '✦' },
  { key: 'skill', label: '技能熟练', icon: '❋' },
  { key: 'subclass', label: '子职', icon: '❖' },
  { key: 'feat', label: '专长', icon: '✧' },
  { key: 'spell', label: '法术', icon: '✵' }
]

// 属性：最低 8，最高 30（不设点数购买扣费）
var ABILITY_MIN = 8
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

// 背景：用技能专长数据（含熟练技能）
var BACKGROUNDS = SKF.backgrounds.map(function (b) {
  var skillNames = b.skills.map(function (k) {
    var s = SKF.skills.filter(function (x) { return x.key === k })[0]
    return s ? s.name : k
  })
  return { name: b.name, desc: '熟练：' + skillNames.join('、') + (b.desc ? ' · ' + b.desc : '') }
})

// 专长：用技能专长数据（含前置条件、推荐职业）
var FEATS = SKF.feats.map(function (f) {
  var src = SKF.featSource[f.name]
  var from = src && src.from ? (src.from.indexOf('*') > -1 ? '' : src.from.join('、')) : ''
  var parts = []
  if (f.prereq) parts.push('前置：' + f.prereq)
  if (f.attrBonus) parts.push(f.attrBonus)
  var desc = f.desc + (from ? '　推荐：' + from : '')
  return { name: f.name, desc: desc, prereq: f.prereq, attrBonus: f.attrBonus }
})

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
    edition: '2014',

    name: '',
    level: 1,
    levelRange: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'],
    levelIndex: 0,

    categories: CATEGORIES,
    activeCat: 'ability',
    activeLabel: '属性',
    rows: [],
    spellQuery: '',
    spellOptions: [],
    spellHint: '',

    // 技能熟练：全部技能（含来源属性），结合职业/背景标记推荐
    skillOptions: [],
    skillHint: '',

    // 多职业（兼职）列表：[{ name, level, subclass }]，总等级 = 各职业等级之和
    classes: [],
    classSum: 0,
    classPrereq: { ok: true, issues: [] },

    selections: {
      race: '', class: '', background: '', subclass: '', feat: [], spell: [], skill: []
    },
    abilities: [
      { key: 'str', label: '力量', short: 'STR', value: 10 },
      { key: 'dex', label: '敏捷', short: 'DEX', value: 10 },
      { key: 'con', label: '体质', short: 'CON', value: 10 },
      { key: 'int', label: '智力', short: 'INT', value: 10 },
      { key: 'wis', label: '感知', short: 'WIS', value: 10 },
      { key: 'cha', label: '魅力', short: 'CHA', value: 10 }
    ],

    // 当前等级是否为 ASI 等级（属性提升/专长可选）
    isAsiLevel: false,
    // 当前等级已新增的专长数（每级最多 1 个）
    featUsedThisLevel: 0,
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
    this.computeLayout()
    this.applyTheme()
    // 恢复上次建卡的勾选项与基础输入（仅本地 Storage，无需登录）
    var saved = store.load()
    if (saved) {
      this.setData({
        edition: saved.edition,
        name: saved.name,
        level: saved.level,
        levelIndex: saved.levelIndex,
        classes: saved.classes || [],
        selections: saved.selections,
        abilities: saved.abilities,
        featUsedThisLevel: saved.featUsedThisLevel
      })
    }
    this.refreshMulticlass()
    this.buildSpellOptions(this.data.spellQuery)
    this.buildSkillOptions()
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
      var subs = clsData && clsData.data.subclasses ? clsData.data.subclasses : []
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
        wx.showToast({ title: last.name + ' 需 ' + last.need, icon: 'none', duration: 2500 })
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
    var subLv = SKF.subclassLevel[cls.name === '魔契师' ? '魔契师（邪术师）' : cls.name] || 3
    if ((Number(cls.level) || 1) < subLv) {
      wx.showToast({ title: cls.name + ' 需达 ' + subLv + ' 级选子职', icon: 'none' })
      return
    }
    var clsData = classesOf(this.data.edition).filter(function (c) { return c.name === cls.name })[0]
    var subs = clsData && clsData.data.subclasses ? clsData.data.subclasses : []
    var pick = subs[Number(e.detail.value)]
    if (!pick) return
    classes[idx].subclass = pick.name
    this.setData({ classes: classes }, function () { this._afterClassChange() })
  },

  /** 职业变化后的统一收尾：重算派生、法术、技能、门槛、预览、持久化 */
  _afterClassChange: function (opts) {
    opts = opts || {}
    this.refreshMulticlass()
    this.buildSpellOptions(this.data.spellQuery)
    this.buildSkillOptions()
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
    this.setData({ edition: ed }, function () {
      // 版本切换后清空所有已选（两版数据差异较大，避免状态错乱）
      var sel = self.data.selections
      var next = {}
      for (var k in sel) {
        if (Object.prototype.hasOwnProperty.call(sel, k)) {
          next[k] = Array.isArray(sel[k]) ? [] : ''
        }
      }
      self.setData({ selections: next, classes: [], featUsedThisLevel: 0 }, function () {
        self.refreshMulticlass()
        self.buildSpellOptions(self.data.spellQuery)
        self.buildSkillOptions()
        self.buildRows()
        self.refreshLevelGates()
        self.syncPreview()
        self._saveState()
      })
    })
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
      featUsedThisLevel: this.data.featUsedThisLevel
    })
  },

  /** 重置角色卡：二次确认后清空 Storage 与页面状态 */
  onReset: function () {
    var self = this
    wx.showModal({
      title: '重置角色卡',
      content: '将清空当前角色的已选项、名称、等级与属性，确定继续？',
      confirmText: '重置',
      confirmColor: '#D4AF37',
      success: function (res) {
        if (!res.confirm) return
        store.clear()
        var d = store.defaultState()
        self.setData({
          edition: d.edition,
          name: d.name,
          level: d.level,
          levelIndex: d.levelIndex,
          classes: [],
          selections: d.selections,
          abilities: d.abilities,
          featUsedThisLevel: 0,
          activeCat: 'ability',
          activeLabel: '属性',
          spellQuery: '',
          spellHint: '',
          detail: null,
          scrollTop: 0,
          showTop: false
        }, function () {
          self.buildSpellOptions('')
          self.buildSkillOptions()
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

  // 跳转到角色详细页
  goDetail: function () {
    wx.navigateTo({ url: '/pages/character-detail/character-detail' })
  },

  /* ---------------- 名称 / 等级 ---------------- */

  onName: function (e) {
    var self = this
    this.setData({ name: e.detail.value || '' }, function () {
      self.syncPreview()
      self._saveState()
    })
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
    var level = this.data.level

    // ASI：任一职业在其自身等级达到属性提升等级即可选专长
    var isAsi = false
    var nextAsiList = []
    classes.forEach(function (c) {
      var skfCls = skfClassName(c.name)
      var asiLevels = SKF.asiLevels[skfCls] || []
      var lv = Number(c.level) || 1
      if (asiLevels.indexOf(lv) > -1) isAsi = true
      var next = asiLevels.filter(function (l) { return l > lv })[0]
      if (next) nextAsiList.push(c.name + ' ' + next + ' 级')
    })

    // 子职：主职业等级达门槛即解锁
    var main = classes.length ? classes[0] : null
    var subUnlocked = false
    if (main) {
      var subLv = SKF.subclassLevel[skfClassName(main.name)] || 3
      subUnlocked = (Number(main.level) || 1) >= subLv
    }

    var note = ''
    if (isAsi) note = level + ' 级：某职业达到属性提升，可提升属性或选择 1 个专长'
    else if (nextAsiList.length) note = '下次属性提升/专长：' + nextAsiList.join('、')

    this.setData({
      isAsiLevel: isAsi,
      subclassUnlocked: subUnlocked,
      levelNote: note
    })
  },

  /* ---------------- 类目 / 选项 ---------------- */

  switchCat: function (e) {
    var key = e.currentTarget.dataset.key
    var cat = CATEGORIES.filter(function (c) { return c.key === key })[0]
    if (!cat || key === this.data.activeCat) return
    this.setData({ activeCat: key, activeLabel: cat.label, scrollTop: 0, showTop: false })
    if (key === 'spell') this.buildSpellOptions(this.data.spellQuery)
    this.buildRows()
  },

  sourceFor: function (key) {
    if (key === 'ability') return []
    if (key === 'race') return racesOf(this.data.edition)
    if (key === 'class') return classesOf(this.data.edition)
    if (key === 'background') return BACKGROUNDS
    if (key === 'skill') return this.data.skillOptions
    if (key === 'subclass') {
      var main = (this.data.classes || []).length ? this.data.classes[0] : null
      var cls = main ? main.name : ''
      var clsData = classesOf(this.data.edition).filter(function (c) { return c.name === cls })[0]
      var subs = clsData ? clsData.data.subclasses : []
      if (!cls) {
        return [{ name: '请先选择职业', desc: '子职跟随主职业联动', disabled: true }]
      }
      // 子职等级门槛（按主职业自身等级）
      var subLv = SKF.subclassLevel[skfClassName(cls)] || 3
      if ((Number(main.level) || 1) < subLv) {
        return [{ name: cls + ' 子职', desc: '主职业需达到 ' + subLv + ' 级才能选择子职', locked: true }]
      }
      if (!subs.length) {
        return [{ name: '该职业无子职', desc: cls + ' 未收录子职选项', disabled: true }]
      }
      return subs.map(function (s) {
        return { name: s.name, desc: s.desc || (cls + ' 的可选子职'), data: s }
      })
    }
    if (key === 'feat') {
      // 专长：仅在 ASI 等级可选；每级最多 1 个
      if (!this.data.selections.class) {
        return [{ name: '请先选择职业', desc: '专长随职业等级解锁', disabled: true }]
      }
      if (!this.data.isAsiLevel) {
        var msg = this.data.levelNote || '当前等级无属性提升机会'
        return [{ name: '等级不足', desc: msg + '（角色总等级 ' + this.data.level + '）', locked: true }]
      }
      if (this.data.featUsedThisLevel >= 1) {
        return [{ name: '本等级已选择', desc: '每个等级最多新增 1 个专长（可用属性提升代替）', disabled: true }]
      }
      // 按职业推荐过滤（推荐职业优先，其余置后）
      var self = this
      var cls = this.data.selections.class
      var scored = FEATS.map(function (f) {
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
    if (key === 'feat' || key === 'spell' || key === 'skill') {
      return Array.isArray(v) && v.indexOf(name) > -1
    }
    return v === name
  },

  buildRows: function () {
    var key = this.data.activeCat
    var self = this
    var rows = this.sourceFor(key).map(function (item) {
      // 是否可查看详情：占位/提示行（locked/disbled）不展示详情按钮
      var detailable = !item.locked && !item.disabled
      return {
        name: item.name,
        nameEn: item.nameEn || '',
        desc: item.desc || '',
        ring: item.ring || '',
        levelNum: item.levelNum,
        recommended: !!item.recommended,
        locked: !!item.locked,
        disabled: !!item.disabled,
        detailable: detailable,
        selected: key === 'class'
          ? (self.data.classes || []).some(function (c) { return c.name === item.name })
          : self.isSelected(key, item.name),
        // 详情查询标识：法术用 id，其余用 name 在 sourceFor 中反查
        id: item.id,
        data: item.data
      }
    })
    this.setData({ rows: rows })
  },

  toggleOption: function (e) {
    var name = e.currentTarget.dataset.name
    if (!name) return
    var key = this.data.activeCat
    // 职业类目：转交多职业选择处理
    if (key === 'class') {
      this.onPickClass(e)
      return
    }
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

    if (key === 'feat' || key === 'spell' || key === 'skill') {
      var i = next[key].indexOf(name)
      if (i > -1) {
        next[key].splice(i, 1)
      } else {
        next[key].push(name)
      }
    } else {
      next[key] = (next[key] === name) ? '' : name
      if (key === 'class') next.subclass = ''
    }

    this.setData({ selections: next }, function () {
      // 专长选择后更新已用计数
      if (key === 'feat') {
        this.setData({ featUsedThisLevel: next.feat.length })
      }
      // 职业 / 背景变化后重算技能推荐
      if (key === 'class' || key === 'background') {
        this.buildSkillOptions()
      }
      this.buildRows()
      this.refreshLevelGates()
      this.syncPreview()
      this._saveState()
    })
  },

  /* ---------------- 选项详情弹窗 ---------------- */

  // 把长文本按换行/句读拆成若干段落，便于展示
  _paragraphs: function (text) {
    if (!text) return []
    return String(text).split(/\n+/).map(function (s) { return s.trim() }).filter(Boolean)
  },

  showOptionDetail: function (e) {
    var name = e.currentTarget.dataset.name
    if (!name) return
    var key = this.data.activeCat
    var row = this.data.rows.filter(function (r) { return r.name === name })[0]
    if (!row) return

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
        if (cls.subclassCat) sections.push({ label: '子职类别', text: cls.subclassCat })
        if (cls.intro) sections.push({ label: '职业介绍', text: cls.intro })
      }
    } else if (key === 'background') {
      sections.push({ label: '说明', text: row.desc || '' })
    } else if (key === 'subclass') {
      var sub = row.data
      if (sub && sub.traits) sections.push({ label: '子职特性', text: sub.traits })
      sections.push({ label: '简介', text: row.desc || '' })
    } else if (key === 'feat') {
      var feat = this.data.rows.filter(function (r) { return r.name === name })[0]
      if (feat) sections.push({ label: '描述', text: row.desc || '' })
    } else if (key === 'spell') {
      var detail = svc.getDetail(row.id, this.data.edition)
      if (detail) {
        subtitle = detail.nameEn || subtitle
        detail.groups.forEach(function (g) {
          sections.push({
            label: g.title,
            text: g.items.map(function (it) { return it.label + '：' + it.value }).join('\n')
          })
        })
        if (detail.text && detail.text.desc) sections.push({ label: '描述', text: detail.text.desc })
        detail.text.foot.forEach(function (f) {
          sections.push({ label: f.label, text: f.value })
        })
      } else {
        sections.push({ label: '描述', text: row.desc || '' })
      }
    }

    this.setData({ detail: { title: title, subtitle: subtitle, sections: sections } })
  },

  closeOptionDetail: function () {
    this.setData({ detail: null })
  },

  stopProp: function () {},

  /* ---------------- 技能熟练（结合职业 / 背景推荐） ---------------- */

  buildSkillOptions: function () {
    var classes = this.data.classes || []
    var bg = this.data.selections.background

    // 所有职业可选技能（兼职合并）+ 背景熟练技能（用 key 集合标记推荐）
    var classKeys = []
    classes.forEach(function (c) {
      var keys = SKF.classSkills[skfClassName(c.name)] || []
      keys.forEach(function (k) { if (classKeys.indexOf(k) < 0) classKeys.push(k) })
    })
    var bgData = bg ? SKF.backgrounds.filter(function (b) { return b.name === bg })[0] : null
    var bgKeys = bgData ? (bgData.skills || []) : []

    var options = SKF.skills.map(function (s) {
      var fromClass = classKeys.indexOf(s.key) > -1
      var fromBg = bgKeys.indexOf(s.key) > -1
      var tags = []
      if (fromClass) tags.push('职业可选')
      if (fromBg) tags.push('背景熟练')
      return {
        name: s.name,
        key: s.key,
        nameEn: s.nameEn,
        desc: '关联属性：' + s.attr + (tags.length ? '　' + tags.join(' · ') : ''),
        recommended: fromClass || fromBg
      }
    })

    var hint = ''
    if (!classes.length) hint = '选择职业与背景后，会高亮标记其可选 / 熟练技能'
    else if (!bg) hint = '已标记「职业可选」（含全部兼职职业）；选择背景后还会标记「背景熟练」'

    this.setData({ skillOptions: options, skillHint: hint })
  },

  buildSpellOptions: function (keyword) {
    var classes = this.data.classes || []
    var level = this.data.level

    if (!classes.length) {
      this.setData({ spellOptions: [], spellHint: '请先在「职业」类目选择职业与等级，法表将按其施法能力与环位限制展示' })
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

    if (!spellClassList.length && !hasMonkCaster) {
      var hint = classes.map(function (c) { return c.name }).join('、') + ' 不具备本职施法能力' +
        '（战士奥法骑士 / 游荡者诡术师 / 武僧四象宗等子职可解锁施法）'
      this.setData({ spellOptions: [], spellHint: hint })
      return
    }

    if (hasMonkCaster && !spellClassList.length) {
      this.setData({ spellOptions: [], spellHint: '四象宗通过「气」施展元素法门，不适用标准法术环位' })
      return
    }

    if (maxRingLv < 1) {
      this.setData({ spellOptions: [], spellHint: '当前等级尚未获得法术位（需达对应施法等级）' })
      return
    }

    var res = svc.search({
      keyword: keyword || '',
      edition: this.data.edition,
      classes: spellClassList,
      sort: 'level',
      desc: false,
      page: 1,
      pageSize: 1000
    })

    var items = res.items
      .filter(function (it) { return it.levelNum <= maxRingLv })
      .map(function (it) {
        return {
          id: it.id,
          name: it.name,
          nameEn: it.nameEn,
          desc: it.levelLabel + ' · ' + it.school,
          ring: it.levelLabel,
          levelNum: it.levelNum,
          locked: false
        }
      })

    var hintParts = []
    if (caster.detail) hintParts.push('施法等级：' + caster.detail)
    if (caster.hasPact) hintParts.push('契约魔法：魔契师 ' + caster.pactLevel + ' 级，可用 ' + caster.pactSlots + ' 个契约法术位')
    if (hasMonkCaster) hintParts.push('四象宗元素法门不在此列')

    this.setData({
      spellOptions: items,
      spellHint: hintParts.join('；'),
      mcSlots: caster.slots
    })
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
