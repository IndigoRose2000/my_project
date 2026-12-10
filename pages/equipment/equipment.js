/**
 * 装备道具查询：三页签（武器 / 护甲 / 道具）+ 版本切换 + 输入框检索 + 底部详情
 *
 * 交互约定：
 *  - 三个页签为独立查询界面，共用顶部版本切换与搜索框，切换时各自保留关键词与筛选；
 *  - 武器页提供最多 3 个筛选条件（类目不可重复），护甲/道具不做筛选；
 *  - 详情为底部弹层，支持下拉收起；任何筛选/版本/页签变化都清空详情。
 */
var svc = require('../../services/equipmentService')
var entry = require('../../services/entryGuard')
var app = getApp()

var MAX_COND = 3
var TABS = [
  { key: 'weapon', label: '武器' },
  { key: 'armor', label: '护甲' },
  { key: 'gear', label: '道具' }
]
var EDITIONS = ['2014', '2024']
var WEAPON_SORTS = [
  { key: 'default', label: '默认' },
  { key: 'name', label: '名称' },
  { key: 'price', label: '价格' },
  { key: 'weight', label: '重量' },
  { key: 'relevance', label: '相关度' }
]
var SIMPLE_SORTS = [
  { key: 'default', label: '默认' },
  { key: 'name', label: '名称' },
  { key: 'price', label: '价格' },
  { key: 'weight', label: '重量' }
]

var seq = 1

function emptyCondition() {
  return { id: seq++, category: '', value: '' }
}

function plainConditions(list) {
  return list.map(function (c) { return { id: c.id, category: c.category, value: c.value } })
}

function hasValue(v) {
  return v !== '' && v !== null && v !== undefined
}

/* 每个页签独立持有查询状态 */
function newTabState(key) {
  return {
    key: key,
    keyword: '',
    conditions: [emptyCondition()],
    sort: 'default',
    sortIndex: 0,
    desc: false
  }
}

Page({
  data: {
    theme: 'dark',
    headerStyle: '',
    isLandscape: false,
    isWide: false,
    isNarrow: false,
    edition: '2014',
    activeTab: 'weapon',
    tabs: TABS,
    edOptions: EDITIONS,

    // 当前页签的查询状态（投影到 data，供模板使用）
    keyword: '',
    conditions: [],
    maxConditions: MAX_COND,
    addable: true,
    hasCondition: false,
    sortOptions: WEAPON_SORTS.map(function (s) { return s.label }),
    sortIndex: 0,
    sort: 'default',
    desc: false,

    list: [],
    total: 0,
    selectedId: null,
    detail: null,
    dragY: 0,
    dragging: false,
    // 统一选择弹窗（替代原生 picker）
    picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0 }
  },

  onLoad: function () {
    // 入口兜底：非主页冷启动一律回主页
    if (entry.guardHome()) return
    this._states = {}
    TABS.forEach(function (t) { this._states[t.key] = newTabState(t.key) }.bind(this))
    this.computeNav()
    this.applyTheme()
    this._syncTabState()
    this.applyFilters()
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

  /* ---------------- 页签 ---------------- */

  onTab: function (e) {
    var key = e.currentTarget.dataset.key
    if (!key || key === this.data.activeTab || !TABS.some(function (t) { return t.key === key })) return
    // 保存当前页签状态
    this._states[this.data.activeTab] = {
      key: this.data.activeTab,
      keyword: this.data.keyword,
      conditions: plainConditions(this.data.conditions),
      sort: this.data.sort,
      sortIndex: this.data.sortIndex,
      desc: this.data.desc
    }
    this.setData({ activeTab: key })
    this._syncTabState()
    this.applyFilters()
  },

  _syncTabState: function () {
    var st = this._states[this.data.activeTab]
    var sorts = this.data.activeTab === 'weapon' ? WEAPON_SORTS : SIMPLE_SORTS
    this.setData({
      keyword: st.keyword,
      conditions: st.conditions,
      sortOptions: sorts.map(function (s) { return s.label }),
      sort: st.sort,
      sortIndex: Math.min(st.sortIndex, sorts.length - 1),
      desc: st.desc
    })
  },

  _saveState: function () {
    this._states[this.data.activeTab] = {
      key: this.data.activeTab,
      keyword: this.data.keyword,
      conditions: plainConditions(this.data.conditions),
      sort: this.data.sort,
      sortIndex: this.data.sortIndex,
      desc: this.data.desc
    }
  },

  /* ---------------- 筛选（仅武器） ---------------- */

  syncConditions: function () {
    if (this.data.activeTab !== 'weapon') {
      return []
    }
    var allCats = svc.getWeaponCategories()
    var used = this.data.conditions
      .map(function (c) { return c.category })
      .filter(function (k) { return !!k })

    var rows = this.data.conditions.map(function (c) {
      var usedByOthers = used.filter(function (k) { return k !== c.category })
      var avail = allCats.filter(function (cat) {
        return cat.key === c.category || usedByOthers.indexOf(cat.key) < 0
      })
      var catLabels = avail.map(function (x) { return x.label })
      var catKeys = avail.map(function (x) { return x.key })
      var ci = c.category ? catKeys.indexOf(c.category) : -1

      var valueLabels = []
      var valueKeys = []
      var vi = -1
      var value = c.value
      if (c.category) {
        valueKeys = svc.getWeaponValues(c.category)
        valueLabels = valueKeys.slice()
        vi = valueKeys.indexOf(value)
        if (vi < 0) value = ''
      }

      return {
        id: c.id,
        category: c.category,
        categoryPicked: !!c.category,
        categoryIndex: ci < 0 ? 0 : ci,
        categoryLabels: catLabels,
        categoryKeys: catKeys,
        categoryLabel: ci < 0 ? '选择类目' : catLabels[ci],
        value: value,
        valuePicked: hasValue(value),
        valueIndex: vi < 0 ? 0 : vi,
        valueLabels: valueLabels,
        valueKeys: valueKeys,
        valueLabel: hasValue(value) ? valueLabels[vi] : (c.category ? '选择数值' : '—')
      }
    })

    this.setData({
      conditions: rows,
      addable: rows.length < MAX_COND,
      hasCondition: rows.some(function (r) { return r.category && hasValue(r.value) })
    })
    return rows
  },

  updateConditions: function (mutator) {
    var next = plainConditions(this.data.conditions)
    mutator(next)
    this.setData({ conditions: next })
    this.applyFilters()
  },

  addCondition: function () {
    if (this.data.activeTab !== 'weapon' || this.data.conditions.length >= MAX_COND) return
    var next = plainConditions(this.data.conditions)
    next.push(emptyCondition())
    this.setData({ conditions: next })
    this.syncConditions()
  },

  removeCondition: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    if (isNaN(id)) return
    var next = plainConditions(this.data.conditions).filter(function (c) { return c.id !== id })
    if (!next.length) next = [emptyCondition()]
    this.setData({ conditions: next })
    this.applyFilters()
  },

  /* ---------------- 统一选择弹窗（替代原生 picker） ---------------- */

  openCategoryPicker: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    var row = this.data.conditions.filter(function (c) { return c.id === id })[0]
    if (!row || !row.categoryLabels) return
    this.setData({
      picker: {
        show: true,
        title: '筛选类别',
        subtitle: '选一类条件，再选具体取值',
        items: row.categoryLabels,
        active: row.categoryIndex,
        kind: 'category',
        id: id
      }
    })
  },

  openValuePicker: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    var row = this.data.conditions.filter(function (c) { return c.id === id })[0]
    if (!row) return
    if (!row.categoryPicked) {
      wx.showToast({ title: '请先选择筛选类别', icon: 'none' })
      return
    }
    this.setData({
      picker: {
        show: true,
        title: row.categoryLabel,
        subtitle: '选择筛选取值',
        items: row.valueLabels,
        active: row.valueIndex,
        kind: 'value',
        id: id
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
    if (p.kind === 'category') {
      this.onCategoryChange({ currentTarget: { dataset: { id: p.id } }, detail: { value: idx } })
    } else if (p.kind === 'value') {
      this.onValueChange({ currentTarget: { dataset: { id: p.id } }, detail: { value: idx } })
    } else if (p.kind === 'sort') {
      this.onSortChange({ detail: { value: idx } })
    }
  },

  onPickerClose: function () {
    this.setData({ picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0 } })
  },

  onCategoryChange: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    var idx = Number(e.detail.value)
    var row = this.data.conditions.filter(function (c) { return c.id === id })[0]
    if (!row || !row.categoryKeys) return
    var key = row.categoryKeys[idx]
    if (!key) return
    this.updateConditions(function (list) {
      list.forEach(function (c) {
        if (c.id === id) { c.category = key; c.value = '' }
      })
    })
  },

  onValueChange: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    var idx = Number(e.detail.value)
    var row = this.data.conditions.filter(function (c) { return c.id === id })[0]
    if (!row || !row.category || !row.valueKeys) return
    var value = row.valueKeys[idx]
    if (!hasValue(value)) return
    this.updateConditions(function (list) {
      list.forEach(function (c) { if (c.id === id) c.value = value })
    })
  },

  /* ---------------- 查询 ---------------- */

  buildQuery: function () {
    var filters = []
    if (this.data.activeTab === 'weapon') {
      filters = this.data.conditions
        .filter(function (c) { return c.category && hasValue(c.value) })
        .map(function (c) { return { category: c.category, value: c.value } })
    }
    return {
      type: this.data.activeTab,
      edition: this.data.edition,
      keyword: this.data.keyword || '',
      filters: filters,
      sort: this.data.sort,
      desc: this.data.desc,
      page: 1,
      pageSize: 1000
    }
  },

  query: function () {
    var result = svc.search(this.buildQuery())
    this.setData({ list: result.items, total: result.total })
  },

  applyFilters: function () {
    this.syncConditions()
    this.setData({ selectedId: null, detail: null })
    this.query()
    this._saveState()
  },

  onEdition: function (e) {
    var ed = e.currentTarget.dataset.ed
    if (ed === this.data.edition || EDITIONS.indexOf(ed) < 0) return
    this.setData({ edition: ed })
    this.applyFilters()
  },

  onSortChange: function (e) {
    var idx = Number(e.detail.value)
    var sorts = this.data.activeTab === 'weapon' ? WEAPON_SORTS : SIMPLE_SORTS
    if (isNaN(idx) || !sorts[idx]) return
    this.setData({ sortIndex: idx, sort: sorts[idx].key })
    this.query()
    this._saveState()
  },

  toggleOrder: function () {
    this.setData({ desc: !this.data.desc })
    this.query()
    this._saveState()
  },

  onKeywordInput: function (e) {
    var v = e.detail.value || ''
    if (v === this.data.keyword) return
    this.setData({ keyword: v })
    this.applyFilters()
  },

  onClearKeyword: function () {
    if (!this.data.keyword) return
    this.setData({ keyword: '' })
    this.applyFilters()
  },

  /* ---------------- 详情 ---------------- */

  buildDetailView: function (detail) {
    return {
      id: detail.id,
      type: detail.type,
      name: detail.name,
      nameEn: detail.nameEn,
      edition: detail.edition,
      isPack: !!detail.isPack,
      stats: detail.stats,
      sections: detail.sections
    }
  },

  onRowTap: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    if (isNaN(id) || this.data.selectedId === id) return
    var detail = svc.getDetail(this.data.activeTab, id, this.data.edition)
    if (!detail) return
    this.setData({ selectedId: id, detail: this.buildDetailView(detail), dragY: 0, dragging: false })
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
    return { title: 'DND5e/5.5e 装备道具查询', path: '/pages/equipment/equipment' }
  }
})
