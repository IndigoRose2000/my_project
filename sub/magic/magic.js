/**
 * 魔法物品查询：核心（城主指南 2014/2024）+ DLC 扩展书
 *
 * 交互：
 *  - 版本切换 5e / 5.5e：按各版本的稀有度/同调/价格展示；
 *  - 类别、稀有度单选筛选；出处（DLC）多选，点「出处」打开底部多选面板；
 *  - 详情为底部弹层，支持下拉收起。
 */
var DATA = require('../data/magicItems')
var entry = require('../../services/entryGuard')
var app = getApp()

var EDITIONS = ['2014', '2024']
var CATS = ['全部', '武器', '护甲', '戒指', '法杖', '魔杖', '权杖', '卷轴', '药水', '奇物']
var RARITIES = ['全部', '普通', '非普通', '珍稀', '极珍稀', '传说', '神器', '多种稀有度']
var SORTS = [
  { key: 'default', label: '默认' },
  { key: 'name', label: '名称' },
  { key: 'rarity', label: '稀有度' }
]

var SRC_NAME = {}
DATA.sources.forEach(function (s) { SRC_NAME[s.code] = s.name })
var SRC_SHORT = {}
DATA.sources.forEach(function (s) { SRC_SHORT[s.code] = s.short || s.name })

// 归一化类别：奇物（着装品）/奇物（装饰品）→ 奇物
function normCat(cat) {
  if (!cat) return '奇物'
  if (cat.indexOf('奇物') === 0) return '奇物'
  return cat
}

function rarityRank(r) {
  var i = RARITIES.indexOf(r)
  return i < 0 ? 99 : i
}

function catRank(c) {
  var i = CATS.indexOf(c)
  return i < 0 ? 99 : i
}

function lower(s) { return (s || '').toLowerCase() }

Page({
  data: {
    theme: 'dark',
    headerStyle: '',
    isLandscape: false,
    isWide: false,
    isNarrow: false,

    edition: '2014',
    edOptions: EDITIONS,

    keyword: '',
    catOptions: CATS,
    catIndex: 0,
    catLabel: '全部类别',
    rarityOptions: RARITIES,
    rarityIndex: 0,
    rarityLabel: '全部稀有度',
    sortOptions: SORTS.map(function (s) { return s.label }),
    sortIndex: 0,
    sort: 'default',
    desc: false,
    // 统一选择弹窗（替代原生 picker）
    picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0 },

    // 出处（DLC）多选
    sources: DATA.sources.map(function (s) { return { code: s.code, name: s.name, short: s.short, on: true } }),
    srcAll: true,
    srcLabel: '全部出处',
    srcOpen: false,

    list: [],
    total: 0,
    selectedId: null,
    detail: null,
    dragY: 0,
    dragging: false
  },

  onLoad: function () {
    // 入口兜底：非主页冷启动一律回主页
    if (entry.guardHome()) return
    this.computeNav()
    this.applyTheme()
    this.query()
  },

  onShow: function () { this.applyTheme() },
  onResize: function () { this.computeNav() },

  applyTheme: function () { this.setData({ theme: app.getTheme() }) },

  goBack: function () {
    var pages = getCurrentPages()
    if (pages.length > 1) wx.navigateBack()
    else wx.redirectTo({ url: '/pages/home/home' })
  },

  computeNav: function () {
    var info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    var menu = wx.getMenuButtonBoundingClientRect ? wx.getMenuButtonBoundingClientRect() : null
    var statusBar = info.statusBarHeight || 20
    var navH = 44
    if (menu && menu.height) navH = (menu.top - statusBar) * 2 + menu.height
    var rightGap = menu && menu.left ? (info.windowWidth - menu.left + 8) : 16
    var ww = info.windowWidth || 0
    var wh = info.windowHeight || 0
    this.setData({
      headerStyle: 'padding-top:' + statusBar + 'px; height:' + (statusBar + navH) + 'px; padding-right:' + rightGap + 'px;',
      isLandscape: ww > wh,
      isWide: ww >= 600,
      isNarrow: ww > 0 && ww < 360
    })
  },

  /* ---------------- 筛选 ---------------- */

  onEdition: function (e) {
    var ed = e.currentTarget.dataset.ed
    if (ed === this.data.edition || EDITIONS.indexOf(ed) < 0) return
    this.setData({ edition: ed, selectedId: null, detail: null })
    this.query()
  },

  /* ---------------- 统一选择弹窗（替代原生 picker） ---------------- */

  openCatPicker: function () {
    this.setData({
      picker: {
        show: true,
        title: '物品类别',
        subtitle: '按魔法物品类别筛选',
        items: this.data.catOptions,
        active: this.data.catIndex,
        kind: 'cat',
        id: 0
      }
    })
  },

  openRarityPicker: function () {
    this.setData({
      picker: {
        show: true,
        title: '稀有度',
        subtitle: '按稀有度筛选',
        items: this.data.rarityOptions,
        active: this.data.rarityIndex,
        kind: 'rarity',
        id: 0
      }
    })
  },

  openSortPicker: function () {
    this.setData({
      picker: {
        show: true,
        title: '排序方式',
        subtitle: '选择列表排序依据',
        items: this.data.sortOptions,
        active: this.data.sortIndex,
        kind: 'sort',
        id: 0
      }
    })
  },

  onPickerSelect: function (e) {
    var p = this.data.picker
    var idx = Number(e.detail.index)
    this.setData({ picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0 } })
    if (isNaN(idx) || idx < 0) return
    if (p.kind === 'cat') this.onCatChange({ detail: { value: idx } })
    else if (p.kind === 'rarity') this.onRarityChange({ detail: { value: idx } })
    else if (p.kind === 'sort') this.onSortChange({ detail: { value: idx } })
  },

  onPickerClose: function () {
    this.setData({ picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0 } })
  },

  onCatChange: function (e) {
    var i = Number(e.detail.value) || 0
    this.setData({
      catIndex: i,
      catLabel: i === 0 ? '全部类别' : CATS[i],
      selectedId: null,
      detail: null
    })
    this.query()
  },

  onRarityChange: function (e) {
    var i = Number(e.detail.value) || 0
    this.setData({
      rarityIndex: i,
      rarityLabel: i === 0 ? '全部稀有度' : RARITIES[i],
      selectedId: null,
      detail: null
    })
    this.query()
  },

  onSortChange: function (e) {
    var i = Number(e.detail.value)
    if (isNaN(i) || !SORTS[i]) return
    this.setData({ sortIndex: i, sort: SORTS[i].key })
    this.query()
  },

  toggleOrder: function () {
    this.setData({ desc: !this.data.desc })
    this.query()
  },

  onKeywordInput: function (e) {
    var v = e.detail.value || ''
    if (v === this.data.keyword) return
    this.setData({ keyword: v, selectedId: null, detail: null })
    this.query()
  },

  onClearKeyword: function () {
    if (!this.data.keyword) return
    this.setData({ keyword: '', selectedId: null, detail: null })
    this.query()
  },

  /* ---------------- 出处（DLC）多选 ---------------- */

  openSrc: function () {
    this.setData({ srcOpen: true })
  },

  closeSrc: function () {
    this.setData({ srcOpen: false })
  },

  toggleSrc: function (e) {
    var code = e.currentTarget.dataset.code
    var rows = this.data.sources.map(function (s) {
      return s.code === code ? { code: s.code, name: s.name, short: s.short, on: !s.on } : s
    })
    // 至少保留一个出处
    if (!rows.some(function (s) { return s.on })) {
      wx.showToast({ title: '至少保留一个出处', icon: 'none' })
      return
    }
    this.setData({ sources: rows })
    this.syncSrcLabel(rows)
    this.query()
  },

  srcSelectAll: function () {
    var rows = this.data.sources.map(function (s) {
      return { code: s.code, name: s.name, short: s.short, on: true }
    })
    this.setData({ sources: rows })
    this.syncSrcLabel(rows)
    this.query()
  },

  srcSelectCore: function () {
    var rows = this.data.sources.map(function (s) {
      return { code: s.code, name: s.name, short: s.short, on: s.code === 'DMG' }
    })
    this.setData({ sources: rows })
    this.syncSrcLabel(rows)
    this.query()
  },

  syncSrcLabel: function (rows) {
    var on = rows.filter(function (s) { return s.on })
    var label = '全部出处'
    if (on.length === rows.length) label = '全部出处'
    else if (on.length === 1) label = on[0].name
    else label = on.map(function (s) { return s.short }).join(' + ')
    this.setData({ srcLabel: label, srcAll: on.length === rows.length })
  },

  /* ---------------- 查询 ---------------- */

  activeSrc: function () {
    return this.data.sources.filter(function (s) { return s.on }).map(function (s) { return s.code })
  },

  query: function () {
    var ed = this.data.edition
    var kw = lower(this.data.keyword).trim()
    var kwParts = kw ? kw.split(/\s+/).filter(Boolean) : []
    var cat = this.data.catIndex > 0 ? CATS[this.data.catIndex] : ''
    var rarity = this.data.rarityIndex > 0 ? RARITIES[this.data.rarityIndex] : ''
    var srcs = this.activeSrc()
    var out = []

    DATA.items.forEach(function (it) {
      var e = it.editions[ed]
      if (!e) return
      if (srcs.indexOf(it.src) < 0) return
      if (cat && normCat(it.cat) !== cat) return
      if (rarity && e.rarity !== rarity) return
      if (kwParts.length) {
        var hay = lower(it.name + ' ' + (it.nameEn || '') + ' ' + (it.desc || '') + ' ' + it.cat)
        for (var i = 0; i < kwParts.length; i++) {
          if (hay.indexOf(kwParts[i]) < 0) return
        }
      }
      out.push({
        id: it.id,
        name: it.name,
        nameEn: it.nameEn,
        py: it.py || '',
        cat: normCat(it.cat),
        rarity: e.rarity,
        attune: e.attune,
        src: it.src,
        srcName: SRC_NAME[it.src] || it.src,
        srcShort: SRC_SHORT[it.src] || it.src,
        isDlc: it.src !== 'DMG'
      })
    })

    var sortKey = this.data.sort
    function byPy(a, b) {
      if (a.py === b.py) return 0
      return a.py < b.py ? -1 : 1
    }
    out.sort(function (a, b) {
      if (sortKey === 'name') return byPy(a, b)
      if (sortKey === 'rarity') {
        var d = rarityRank(a.rarity) - rarityRank(b.rarity)
        return d || byPy(a, b)
      }
      var c = catRank(a.cat) - catRank(b.cat)
      if (c) return c
      var r = rarityRank(a.rarity) - rarityRank(b.rarity)
      if (r) return r
      return byPy(a, b)
    })
    if (this.data.desc) out.reverse()

    this.setData({ list: out, total: out.length })
  },

  /* ---------------- 详情 ---------------- */

  onRowTap: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    if (isNaN(id) || this.data.selectedId === id) return
    var it = null
    for (var i = 0; i < DATA.items.length; i++) {
      if (DATA.items[i].id === id) { it = DATA.items[i]; break }
    }
    if (!it) return
    var ed = this.data.edition
    var e14 = it.editions['2014']
    var e24 = it.editions['2024']
    var cur = it.editions[ed] || e14 || e24 || {}

    var stats = [
      { k: '类别', v: it.cat },
      { k: '稀有度', v: cur.rarity || '—' },
      { k: '同调', v: cur.attune || '—' }
    ]
    if (cur.price) stats.push({ k: '价格', v: cur.price })
    stats.push({ k: '出处', v: SRC_NAME[it.src] || it.src })
    if (e14 && e24 && e14.rarity !== e24.rarity) {
      stats.push({ k: '两版差异', v: (e14.rarity || '未收录') + ' → ' + (e24.rarity || '未收录') })
    }

    var sections = []
    if (it.desc) sections.push({ title: '说明', text: it.desc })
    if (!sections.length) sections.push({ title: '说明', text: '暂无更多说明' })

    this.setData({
      selectedId: id,
      detail: {
        id: it.id,
        name: it.name,
        nameEn: it.nameEn,
        py: it.py || '',
        edition: ed,
        isDlc: it.src !== 'DMG',
        srcName: SRC_NAME[it.src] || it.src,
        stats: stats,
        sections: sections
      },
      dragY: 0,
      dragging: false
    })
  },

  closeDetail: function () {
    clearTimeout(this._hideTimer)
    this._dragStartY = null
    this.setData({ selectedId: null, detail: null, dragY: 0, dragging: false })
  },

  /* ---------------- 下拉收起 ---------------- */

  onSheetTouchStart: function (e) {
    var t = e.touches && e.touches[0]
    if (!t) return
    clearTimeout(this._hideTimer)
    this._dragStartY = t.clientY
    this._dragStartAt = Date.now()
    this._dragY = 0
    this._lastMoveAt = 0
    this.setData({ dragging: true, dragY: 0 })
  },

  onSheetTouchMove: function (e) {
    var t = e.touches && e.touches[0]
    if (!t || this._dragStartY == null) return
    var dy = t.clientY - this._dragStartY
    if (dy <= 0) {
      if (this._dragY !== 0) { this._dragY = 0; this.setData({ dragY: 0 }) }
      return
    }
    var now = Date.now()
    if (now - this._lastMoveAt < 16) return
    this._lastMoveAt = now
    var y = Math.min(dy * 0.85, 260)
    this._dragY = y
    this.setData({ dragY: y })
  },

  onSheetTouchEnd: function () {
    if (this._dragStartY == null) return
    var dy = this._dragY || 0
    var dt = Date.now() - this._dragStartAt
    this._dragStartY = null
    this._dragY = 0
    if (dy > 88 || (dt < 240 && dy > 28)) { this.hideSheetBySwipe(); return }
    this.setData({ dragging: false, dragY: 0 })
  },

  hideSheetBySwipe: function () {
    var self = this
    this.setData({ dragging: false, dragY: 900 })
    clearTimeout(this._hideTimer)
    this._hideTimer = setTimeout(function () {
      self.setData({ dragY: 0 })
      self.closeDetail()
    }, 240)
  },

  onUnload: function () { clearTimeout(this._hideTimer) },

  onShareAppMessage: function () {
    return { title: 'DND5e/5.5e 魔法物品查询', path: '/sub/magic/magic' }
  }
})
