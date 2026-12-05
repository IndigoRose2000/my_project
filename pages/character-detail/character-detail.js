// 角色详细页：展示建卡所选角色的全部特性（含兼职：多职业/各职业等级/复合施法/兼职熟练项/特性冲突）
var CHAR2014 = require('../../data/characterData')
var CHAR2024 = require('../../data/characterData2024')
var SKF = require('../../data/skillFeatData')
var MC = require('../../services/multiclassService')
var app = getApp()

function charData(edition) {
  return edition === '2024' ? CHAR2024 : CHAR2014
}

function skfClassName(clsName) {
  if (clsName === '魔契师') return '魔契师（邪术师）'
  return clsName
}

function abilityModifier(v) {
  var m = Math.floor((v - 10) / 2)
  return m >= 0 ? '+' + m : '' + m
}

function skillName(key) {
  var s = SKF.skills.filter(function (x) { return x.key === key })[0]
  return s ? s.name : key
}

Page({
  data: {
    theme: 'dark',
    statusStyle: '',
    isLandscape: false,
    isWide: false,

    name: '',
    level: 1,
    abilities: [],
    race: null,
    multiClasses: [],
    singleClass: null,
    background: null,
    feats: [],
    spells: [],

    raceTraits: [],
    classIntro: '',
    backgroundSkills: [],
    skillList: [],

    // 兼职派生
    isMulticlass: false,
    mcGuide: '',
    mcCaster: null,
    mcSlotText: '',
    mcProficiencies: [],
    mcConflicts: [],
    mcPrereqOk: true,
    mcPrereqIssues: [],
    proficiencyBonus: 2
  },

  onLoad: function () {
    this.computeLayout()
    this.applyTheme()
    this.buildDetail()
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

  // 从建卡页读取角色数据（通过 getCurrentPages 上一页实例）
  buildDetail: function () {
    var pages = getCurrentPages()
    var prev = pages.length > 1 ? pages[pages.length - 2] : null
    var prevData = prev && prev.data ? prev.data : {}

    var name = prevData.name || '未命名冒险者'
    var edition = prevData.edition || '2014'
    var CHAR = charData(edition)
    var abilities = (prevData.abilities || []).map(function (a) {
      return { key: a.key, label: a.label, short: a.short, value: a.value, mod: abilityModifier(a.value) }
    })
    var sel = prevData.selections || {}

    // 职业列表：优先 classes，回落单职业
    var classes = (prevData.classes || []).slice()
    if (!classes.length && sel.class) {
      classes = [{ name: sel.class, level: prevData.level || 1, subclass: sel.subclass || '' }]
    }
    var level = MC.totalLevel(classes) || (prevData.level || 1)

    // 各职业详情
    var multiClasses = classes.map(function (c, idx) {
      var info = CHAR.classes.filter(function (x) { return x.name === c.name })[0] || null
      var sub = null
      if (info && c.subclass) {
        sub = (info.subclasses || []).filter(function (s) { return s.name === c.subclass })[0] || null
      }
      var prof = MC.MULTICLASS_PROF[MC.normClass(c.name)] || '无'
      return {
        name: c.name,
        nameEn: info ? info.nameEn : '',
        level: Number(c.level) || 1,
        isMain: idx === 0,
        hitDie: info ? info.hitDie : '',
        primaryAttr: info ? info.primaryAttr : '',
        saveProf: info ? info.saveProf : '',
        spellType: info ? info.spellType : '',
        subclassName: sub ? sub.name : (c.subclass || ''),
        subclassDesc: sub ? (sub.desc || '') : '',
        intro: info ? info.intro : '',
        mcProf: idx > 0 ? prof : ''
      }
    })

    // 种族
    var raceName = sel.race
    var race = CHAR.races.filter(function (r) { return r.name === raceName })[0] || null
    var raceTraits = race ? race.traits.map(function (t) {
      return { name: t.trait, category: t.category, effect: t.effect }
    }) : []

    // 背景
    var backgroundName = sel.background
    var background = SKF.backgrounds.filter(function (b) { return b.name === backgroundName })[0] || null
    var backgroundSkills = background ? background.skills.map(skillName) : []

    // 专长
    var featNames = sel.feat || []
    var feats = featNames.map(function (n) {
      var f = SKF.feats.filter(function (x) { return x.name === n })[0]
      return f ? { name: f.name, desc: f.desc, prereq: f.prereq } : { name: n, desc: '' }
    })

    // 法术（按名称）
    var spellNames = sel.spell || []
    var spells = spellNames.map(function (n) { return { name: n, desc: '' } })

    // 技能熟练（所有职业可选 + 背景 + 手动勾选）
    var skillSources = []
    classes.forEach(function (c) {
      var classSkills = SKF.classSkills[skfClassName(c.name)] || []
      classSkills.forEach(function (k) {
        skillSources.push({ name: skillName(k), source: c.name + '可选' })
      })
    })
    backgroundSkills.forEach(function (n) { skillSources.push({ name: n, source: '背景熟练' }) })
    ;(sel.skill || []).forEach(function (n) { skillSources.push({ name: n, source: '手动勾选' }) })
    var merged = {}
    skillSources.forEach(function (item) {
      if (!merged[item.name]) merged[item.name] = { name: item.name, sources: [] }
      if (item.source && merged[item.name].sources.indexOf(item.source) < 0) {
        merged[item.name].sources.push(item.source)
      }
    })
    var skillList = Object.keys(merged).map(function (k) {
      return { name: k, source: merged[k].sources.join('、') }
    })

    // 兼职派生
    var caster = MC.calcSpellcasting(classes, edition)
    var slotLv = ['1环', '2环', '3环', '4环', '5环', '6环', '7环', '8环', '9环']
    var slotText = caster.slots.map(function (n, i) { return n > 0 ? slotLv[i] + '×' + n : null })
      .filter(Boolean).join(' · ')
    var prereq = MC.checkPrerequisites(classes, abilities, edition)

    this.setData({
      name: name,
      level: level,
      edition: edition,
      abilities: abilities,
      race: race ? { name: race.name, nameEn: race.nameEn, size: race.size, speed: race.speed, asi: race.asi, resist: race.resist, darkvision: race.darkvision, role: race.role } : null,
      raceTraits: raceTraits,
      multiClasses: multiClasses,
      singleClass: multiClasses.length === 1 ? multiClasses[0] : null,
      background: background ? { name: background.name, desc: background.desc } : null,
      backgroundSkills: backgroundSkills,
      feats: feats,
      spells: spells,
      skillList: skillList,
      isMulticlass: classes.length > 1,
      mcGuide: MC.guideText(edition),
      mcCaster: caster,
      mcSlotText: slotText,
      mcProficiencies: MC.multiclassProficiencies(classes),
      mcConflicts: MC.featureConflicts(classes, edition),
      mcPrereqOk: prereq.ok,
      mcPrereqIssues: prereq.issues,
      proficiencyBonus: MC.proficiencyBonus(classes)
    })
  }
})
