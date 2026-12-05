// 角色详细页：展示建卡所选角色的全部特性（种族特质/职业特性/子职/专长/法术/技能/属性）
var CHAR2014 = require('../../data/characterData')
var CHAR2024 = require('../../data/characterData2024')
var SKF = require('../../data/skillFeatData')
var svc = require('../../services/spellService')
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
    classInfo: null,
    background: null,
    subclass: null,
    feats: [],
    spells: [],

    raceTraits: [],
    classIntro: '',
    subclassDesc: '',
    skillList: [],
    backgroundSkills: []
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
    var level = prevData.level || 1
    var edition = prevData.edition || '2014'
    var CHAR = charData(edition)
    var abilities = (prevData.abilities || []).map(function (a) {
      return { key: a.key, label: a.label, short: a.short, value: a.value, mod: abilityModifier(a.value) }
    })
    var sel = prevData.selections || {}

    // 种族
    var raceName = sel.race
    var race = CHAR.races.filter(function (r) { return r.name === raceName })[0] || null
    var raceTraits = race ? race.traits.map(function (t) {
      return { name: t.trait, category: t.category, effect: t.effect }
    }) : []

    // 职业
    var className = sel.class
    var classInfo = CHAR.classes.filter(function (c) { return c.name === className })[0] || null
    var classIntro = classInfo ? classInfo.intro : ''

    // 背景
    var backgroundName = sel.background
    var background = SKF.backgrounds.filter(function (b) { return b.name === backgroundName })[0] || null
    var backgroundSkills = background ? background.skills.map(skillName) : []

    // 子职
    var subclassName = sel.subclass
    var subclass = null
    var subclassDesc = ''
    if (classInfo && subclassName) {
      subclass = classInfo.subclasses.filter(function (s) { return s.name === subclassName })[0] || null
      subclassDesc = subclass ? (subclass.desc || '') : ''
    }

    // 专长
    var featNames = sel.feat || []
    var feats = featNames.map(function (n) {
      var f = SKF.feats.filter(function (x) { return x.name === n })[0]
      return f ? { name: f.name, desc: f.desc, prereq: f.prereq } : { name: n, desc: '' }
    })

    // 法术（按名称反查详情）
    var spellNames = sel.spell || []
    var spells = spellNames.map(function (n) {
      return { name: n, desc: '' }
    })

    // 技能熟练（职业可选 + 背景熟练 + 用户手动勾选）
    var pickedSkills = sel.skill || []
    var skillList = []
    if (classInfo) {
      var classSkills = SKF.classSkills[skfClassName(classInfo.name)] || []
      classSkills.forEach(function (k) {
        skillList.push({ name: skillName(k), source: '职业可选' })
      })
    }
    backgroundSkills.forEach(function (n) {
      skillList.push({ name: n, source: '背景熟练' })
    })
    pickedSkills.forEach(function (n) {
      skillList.push({ name: n, source: '手动勾选' })
    })

    // 去重合并：同名技能合并来源（如「职业可选、手动勾选」）
    var merged = {}
    skillList.forEach(function (item) {
      if (!merged[item.name]) merged[item.name] = { name: item.name, sources: [] }
      if (item.source && merged[item.name].sources.indexOf(item.source) < 0) {
        merged[item.name].sources.push(item.source)
      }
    })
    var skillListMerged = Object.keys(merged).map(function (k) {
      return { name: k, source: merged[k].sources.join('、') }
    })

    this.setData({
      name: name,
      level: level,
      edition: edition,
      abilities: abilities,
      race: race ? { name: race.name, nameEn: race.nameEn, size: race.size, speed: race.speed, asi: race.asi, resist: race.resist, darkvision: race.darkvision, role: race.role } : null,
      raceTraits: raceTraits,
      classInfo: classInfo ? { name: classInfo.name, nameEn: classInfo.nameEn, hitDie: classInfo.hitDie, primaryAttr: classInfo.primaryAttr, saveProf: classInfo.saveProf, spellType: classInfo.spellType } : null,
      classIntro: classIntro,
      background: background ? { name: background.name, desc: background.desc } : null,
      backgroundSkills: backgroundSkills,
      subclass: subclass ? { name: subclass.name } : null,
      subclassDesc: subclassDesc,
      feats: feats,
      spells: spells,
      skillList: skillListMerged
    })
  }
})
