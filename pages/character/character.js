// 人物建卡页：博德之门风格的类目 / 选项式建卡界面（静态数据，不依赖云服务）
var svc = require('../../services/spellService')

var CATEGORIES = [
  { key: 'race', label: '种族', icon: '◈' },
  { key: 'class', label: '职业', icon: '⚔' },
  { key: 'background', label: '背景', icon: '✦' },
  { key: 'subclass', label: '子职', icon: '❖' },
  { key: 'feat', label: '专长', icon: '✧' },
  { key: 'spell', label: '法术', icon: '✵' },
  { key: 'ability', label: '属性', icon: '◉' }
]

var RACES = [
  { name: '人类', desc: '全能的适应者，各项属性均等提升' },
  { name: '精灵', desc: '敏捷灵巧，拥有黑暗视觉与长生' },
  { name: '矮人', desc: '坚韧不拔，擅长锻造与酿造' },
  { name: '半身人', desc: '小巧机敏，善于躲避与幸运' },
  { name: '半精灵', desc: '兼具人类与精灵的灵活天赋' },
  { name: '半兽人', desc: '强健体魄，坚韧的意志' },
  { name: '提夫林', desc: '地狱血脉，天生具有抗性' },
  { name: '阿斯莫迪', desc: '天界血脉，带着神圣的祝福' },
  { name: '蜥蜴人', desc: '爬行动物之血，拥有再生能力' },
  { name: '吉斯洋基', desc: '来自星界的战士，天生灵能' }
]

var CLASSES = [
  { name: '战士', desc: '武器与护甲的大师，擅长正面作战' },
  { name: '游荡者', desc: '诡秘的专家，擅长潜行与暴击' },
  { name: '圣武士', desc: '誓言的践行者，兼具治疗与重击' },
  { name: '牧师', desc: '神明的仆从，拥有强大的辅助法术' },
  { name: '法师', desc: '通过研习掌握奥术的施法者' },
  { name: '术士', desc: '天生携带魔法的血脉继承者' },
  { name: '吟游诗人', desc: '以故事与歌声编织魔法的多面手' },
  { name: '德鲁伊', desc: '自然的守护者，可变形为野兽' },
  { name: '游侠', desc: '荒野的猎手，追踪与弓箭的专家' },
  { name: '野蛮人', desc: '狂怒的战士，承受伤害的巨兽' },
  { name: '武僧', desc: '以气与拳脚战斗的修行者' },
  { name: '魔契师', desc: '与异界存在缔结契约的施法者' },
  { name: '奇械师', desc: '以发明与机械改写战局的工匠' }
]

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

var SUBCLASSES = {
  '法师': ['塑能学派', '咒法学派', '变化学派', '防护学派', '惑控学派', '预言学派', '死灵学派', '幻术学派'],
  '战士': ['冠军勇士', '战斗大师', '幻影骑士', '符文骑士', '回声骑士'],
  '游荡者': ['刺客', '盗贼', '诡术师', '幻影浪客'],
  '圣武士': ['荣誉之誓', '奉献之誓', '复仇之誓', '征服之誓'],
  '牧师': ['生命领域', '知识领域', '光束领域', '战争领域', '自然领域', '诡术领域'],
  '德鲁伊': ['月亮结社', '大地结社', '森林结社', '梦境结社'],
  '术士': ['龙血血脉', '星辰血脉', '精密魔法', '野性魔法'],
  '吟游诗人': ['知识学院', '勇气学院', '剑学院', '创造学院'],
  '游侠': ['猎人', '野兽之友', '觅食者'],
  '野蛮人': ['狂战士', '图腾之路', '狂暴之路'],
  '武僧': ['开放之手', '暗影之道', '四元素之道'],
  '魔契师': ['黑暗之契', '星辰之契', '大老之契'],
  '奇械师': ['炼金术士', '炮术师', '堡垒工匠']
}
var DEFAULT_SUBCLASS = ['自定义子职']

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

Page({
  data: {
    statusStyle: '',
    isLandscape: false,
    isWide: false,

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
    this.buildSpellOptions('')
    this.buildRows()
    this.syncPreview()
  },

  onResize: function () {
    this.computeLayout()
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
    this.setData({ levelIndex: idx, level: idx + 1 }, this.syncPreview)
  },

  /* ---------------- 类目 / 选项 ---------------- */

  switchCat: function (e) {
    var key = e.currentTarget.dataset.key
    var cat = CATEGORIES.filter(function (c) { return c.key === key })[0]
    if (!cat || key === this.data.activeCat) return
    this.setData({ activeCat: key, activeLabel: cat.label, scrollTop: 0, showTop: false })
    this.buildRows()
  },

  sourceFor: function (key) {
    if (key === 'race') return RACES
    if (key === 'class') return CLASSES
    if (key === 'background') return BACKGROUNDS
    if (key === 'subclass') {
      var cls = this.data.selections.class
      var names = (cls && SUBCLASSES[cls]) || DEFAULT_SUBCLASS
      return names.map(function (n) {
        return { name: n, desc: cls ? cls + ' 的可选子职' : '请先选择职业', disabled: !cls }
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
    if (!row || row.disabled) return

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

  /* ---------------- 法术搜索 ---------------- */

  buildSpellOptions: function (keyword) {
    var res = svc.search({
      keyword: keyword || '',
      edition: '2014',
      sort: 'name',
      page: 1,
      pageSize: 60
    })
    this.setData({
      spellOptions: res.items.map(function (it) {
        return { name: it.name, desc: it.levelLabel + ' · ' + it.school }
      })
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
