// 人物建卡页：博德之门风格的类目 / 选项式建卡界面（静态数据，不依赖云服务）
// 数据来源：data/characterData.js（2014 职业特点 / 种族指南）、data/characterData2024.js（2024 版）、data/skillFeatData.js（技能专长）
var svc = require('../../services/spellService')
var CHAR2014 = require('../../data/characterData')
var CHAR2024 = require('../../data/characterData2024')
var SKF = require('../../data/skillFeatData')
var store = require('../../services/characterStore')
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
        selections: saved.selections,
        abilities: saved.abilities,
        featUsedThisLevel: saved.featUsedThisLevel
      })
    }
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
      self.setData({ selections: next, featUsedThisLevel: 0 }, function () {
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
    this.setData({ levelIndex: idx, level: idx + 1 }, function () {
      this.buildSpellOptions(this.data.spellQuery)
      this.buildRows()
      this.refreshLevelGates()
      this.syncPreview()
      this._saveState()
    })
  },

  /* ---------------- 等级门槛 ---------------- */

  // 根据当前职业 + 等级，刷新各门槛标记
  refreshLevelGates: function () {
    var cls = this.data.selections.class
    var level = this.data.level
    var skfCls = skfClassName(cls)

    // ASI 等级：当前职业在 current level 是否为属性提升等级
    var asiLevels = skfCls ? (SKF.asiLevels[skfCls] || []) : []
    var isAsi = asiLevels.indexOf(level) > -1

    // 子职解锁
    var subLv = skfCls ? (SKF.subclassLevel[skfCls] || 3) : 3
    var subUnlocked = cls && level >= subLv

    var note = ''
    if (cls) {
      if (isAsi) note = level + ' 级：可提升属性或选择 1 个专长'
      else {
        var nextAsi = asiLevels.filter(function (l) { return l > level })[0]
        note = nextAsi ? ('下次属性提升/专长：' + nextAsi + ' 级') : ''
      }
    }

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
      var cls = this.data.selections.class
      var clsData = classesOf(this.data.edition).filter(function (c) { return c.name === cls })[0]
      var subs = clsData ? clsData.data.subclasses : []
      if (!cls) {
        return [{ name: '请先选择职业', desc: '子职跟随职业联动', disabled: true }]
      }
      // 子职等级门槛
      var subLv = SKF.subclassLevel[skfClassName(cls)] || 3
      if (this.data.level < subLv) {
        return [{ name: cls + ' 子职', desc: '需达到 ' + subLv + ' 级才能选择子职', locked: true }]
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
        var asiLevels = SKF.asiLevels[skfClassName(this.data.selections.class)] || []
        var nextAsi = asiLevels.filter(function (l) { return l > this.data.level }.bind(this))[0]
        var msg = nextAsi ? ('需达到 ' + nextAsi + ' 级才可选择专长') : '当前职业无更多专长机会'
        return [{ name: '等级不足', desc: msg + '（当前 ' + this.data.level + ' 级）', locked: true }]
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
        selected: self.isSelected(key, item.name),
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
    var cls = this.data.selections.class
    var bg = this.data.selections.background

    // 职业可选技能 + 背景熟练技能（用 key 集合标记推荐）
    var classKeys = cls ? (SKF.classSkills[skfClassName(cls)] || []) : []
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
    if (!cls) hint = '选择职业与背景后，会高亮标记其可选 / 熟练技能'
    else if (!bg) hint = '已标记「职业可选」技能；选择背景后还会标记「背景熟练」'

    this.setData({ skillOptions: options, skillHint: hint })
  },

  buildSpellOptions: function (keyword) {
    var cls = this.data.selections.class
    var sub = this.data.selections.subclass
    var level = this.data.level

    // 判定实际施法职业与节奏
    var spellCls = ''
    var ringTable = null
    var isSubclassCaster = false

    var subCaster = sub ? SKF.subclassCaster[sub] : null
    if (subCaster && subCaster.class === cls) {
      // 子职施法（奥法骑士/诡术师/四象宗）
      isSubclassCaster = true
      if (subCaster.ringType === 'third') {
        spellCls = subCaster.spellClass
        ringTable = THIRD_CASTER_LEVEL
      } else if (subCaster.ringType === 'monk') {
        // 四象宗：用气施法，不纳入标准法表（这里按无标准法表处理）
        this.setData({ spellOptions: [], spellHint: '四象宗通过「气」施展元素法门，不适用标准法术环位' })
        return
      }
    } else {
      var sc = cls ? spellClassName(cls) : ''
      if (sc && SPELL_CLASS_NAMES.indexOf(sc) > -1) {
        spellCls = sc
        ringTable = HALF_CASTERS[sc] ? HALF_CASTER_LEVEL : FULL_CASTER_LEVEL
      }
    }

    if (!spellCls) {
      var hint
      if (!cls) hint = '请先在「职业」类目选择职业，法表将按其与等级限制展示'
      else hint = cls + ' 不具备本职施法能力，无可用法术' + (isSubclassCaster ? '' : '（部分子职可解锁施法）')
      this.setData({ spellOptions: [], spellHint: hint })
      return
    }

    // 当前可用最高环位
    var maxRingLv = -1
    for (var ring in ringTable) {
      if (Object.prototype.hasOwnProperty.call(ringTable, ring)) {
        if (level >= ringTable[ring] && Number(ring) > maxRingLv) maxRingLv = Number(ring)
      }
    }

    // 若最高环位仍为 -1（等级太低，如 1 级奥法骑士），提示
    if (maxRingLv < 0) {
      var firstRing = Object.keys(ringTable).map(Number).sort(function (a, b) { return a - b })[0]
      var needLv = ringTable[firstRing]
      this.setData({ spellOptions: [], spellHint: cls + ' 需达到 ' + needLv + ' 级才获得法术位' })
      return
    }

    var res = svc.search({
      keyword: keyword || '',
      edition: this.data.edition,
      classes: [spellCls],
      sort: 'level',
      desc: false,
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
          desc: it.levelLabel + ' · ' + it.school,
          ring: it.levelLabel,
          levelNum: it.levelNum,
          locked: false
        }
      })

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
    add('职业', s.class)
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
