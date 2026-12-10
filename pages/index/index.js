/**
 * 首页：版本切换 + 最多 3 个类目条件（AND）+ 排序 + 法术表格 + 底部详情
 *
 * 交互约定：
 *  - 条件行 = 「类目 + 取值」，最多 3 行，类目不可重复；
 *  - 未选类目时该行取值为空，取值选择器不可点；
 *  - 只有全部条件都满足才命中；
 *  - 任何筛选/版本变化都清空底部详情。
 */
var svc = require('../../services/spellService')
var entry = require('../../services/entryGuard')
var app = getApp()

var PAGE_SIZE = 500
var MAX_COND = 3

var SORTS = [
  { key: 'level', label: '环位' },
  { key: 'school', label: '学派' },
  { key: 'name', label: '法术名称' },
  { key: 'nameEn', label: '英文名' }
]

var EDITIONS = ['2014', '2024']

/* ------------------------------------------------------------------ *
 * 详情页视觉资源通道
 *
 *  两处都设计成「留空即回退」，后续补素材不用改模板：
 *   - LEVEL_ICON  环位图标。key 为环位数字（0 = 戏法）。
 *                 有图走图，没图自动回退到「三环 / 戏法」文字。
 *   - SPELL_ART   详情页背景插图。key 为法术 key（data/spells.js 里的 key）。
 *                 有图则铺在描述区底下并叠一层浅色遮罩保证文字可读。
 *
 *  路径以 / 开头表示小程序根目录，例如 '/assets/art/fireball.jpg'。
 *  首屏加载的图片建议压到 100KB 以内，避免拖慢详情打开速度。
 * ------------------------------------------------------------------ */

var LEVEL_ICON = {
  // 0: '/assets/level/0.png',
  // 1: '/assets/level/1.png',
  // 2: '/assets/level/2.png'
}

var SPELL_ART = {
  // fireball: '/assets/art/fireball.jpg',
  // shield: '/assets/art/shield.jpg'
}

function pickRes(map, key) {
  return (map && map[key]) || ''
}

/**
 * 把一个字段值拆成「主值 + 括号备注」。
 *  - 本身带括号的（多为法术材料）：括号起备注，主值去掉末尾逗号
 *  - 不含括号、但逗号后跟了较长说明的（多为施法时间的触发条件）：
 *    把逗号之后括起来降级成备注，主值只留类型，避免整句挤成一坨
 */
function splitValue(v) {
  var s = String(v || '').trim()
  if (!s) return { main: '', note: '' }

  var i = s.indexOf('（')
  if (i < 0) i = s.indexOf('(')
  if (i > 0) {
    return {
      main: s.slice(0, i).replace(/[，,\s]+$/, ''),
      note: s.slice(i)
    }
  }

  // 主值最多 10 字、备注至少 6 字才拆，避免误伤「1 分钟，见描述」这类短值
  var m = s.match(/^(.{1,10}?)[，,]\s*(.{6,})$/)
  if (m) {
    return {
      main: m[1].trim(),
      note: '（' + m[2].replace(/[。.；;]+\s*$/, '') + '）'
    }
  }
  return { main: s, note: '' }
}

var seq = 1

function hasValue(v) {
  return v !== '' && v !== null && v !== undefined
}

function emptyCondition() {
  return { id: seq++, category: '', value: '' }
}

function plainConditions(list) {
  return list.map(function (c) {
    return { id: c.id, category: c.category, value: c.value }
  })
}

Page({
  data: {
    edition: '2014',
    headerStyle: '',
    keyword: '',
    isLandscape: false,
    isWide: false,
    isNarrow: false,
    theme: 'dark',

    conditions: [],
    maxConditions: MAX_COND,
    addable: true,

    sortOptions: SORTS.map(function (s) { return s.label }),
    sortIndex: 0,
    sort: 'level',
    desc: false,

    list: [],
    total: 0,
    selectedId: null,
    detail: null,
    dragY: 0,
    dragging: false,
    hasCondition: false,
    // 资料范围：DLC 多选（底部弹窗，与详情面板同款下滑关闭）
    dlcs: [],
    selectedDlcs: [],
    dlcLabel: '仅原版',
    dlcMenuOpen: false,
    dlcDragY: 0,
    dlcDragging: false,
    // 统一选择弹窗（替代原生 picker）
    picker: { show: false, title: '', subtitle: '', items: [], active: -1, kind: '', id: 0 }
  },

  onLoad: function () {
    // 入口兜底：非主页冷启动（部分机型会恢复上次页面）一律回主页
    if (entry.guardHome()) return
    this.computeNav()
    this.applyTheme()
    this.initDlcs()
    this.setData({ conditions: [emptyCondition()] })
    this.applyFilters()
  },

  /* ---------------- 资料范围（DLC） ---------------- */

  /** 初始化 DLC 选项，默认全部不勾选（仅核心原版） */
  initDlcs: function () {
    var list = svc.getDlcs().map(function (d) {
      return { code: d.code, name: d.name, count: d.count, checked: false }
    })
    this.setData({
      dlcs: list, selectedDlcs: [], dlcLabel: '仅原版',
      dlcMenuOpen: false, dlcDragY: 0, dlcDragging: false
    })
  },

  /** 打开资料范围弹窗：先落到底部外，再过渡上滑（与详情面板同一套 transform 过渡） */
  toggleDlcMenu: function () {
    if (this.data.dlcMenuOpen && !this._dlcClosing) {
      this.closeDlcMenu()
      return
    }
    var self = this
    clearTimeout(this._dlcTimer)
    clearTimeout(this._dlcOpenTimer)
    this._dlcClosing = false
    this._dlcDragStartY = null
    this._dlcDragY = 0
    this.setData({ dlcMenuOpen: true, dlcDragY: 900, dlcDragging: false }, function () {
      self._dlcOpenTimer = setTimeout(function () {
        // 打开过程中又被关掉则不再上滑，避免动画打架
        if (!self.data.dlcMenuOpen || self._dlcClosing) return
        self.setData({ dlcDragY: 0 })
      }, 24)
    })
  },

  /** 关闭：先滑出屏幕再移除节点，与详情面板一致 */
  closeDlcMenu: function () {
    if (!this.data.dlcMenuOpen) return
    var self = this
    clearTimeout(this._dlcTimer)
    clearTimeout(this._dlcOpenTimer)
    this._dlcClosing = true
    this._dlcDragStartY = null
    this._dlcDragY = 0
    this.setData({ dlcDragging: false, dlcDragY: 900 })
    this._dlcTimer = setTimeout(function () {
      self._dlcClosing = false
      self.setData({ dlcMenuOpen: false, dlcDragY: 0, dlcDragging: false })
    }, 240)
  },

  /* ---------------- 资料范围：下滑收起 ---------------- */

  onDlcTouchStart: function (e) {
    var t = e.touches && e.touches[0]
    if (!t || this._dlcClosing) return
    clearTimeout(this._dlcTimer)
    this._dlcDragStartY = t.clientY
    this._dlcDragStartAt = Date.now()
    this._dlcDragY = 0
    this._dlcLastMoveAt = 0
    this.setData({ dlcDragging: true, dlcDragY: 0 })
  },

  onDlcTouchMove: function (e) {
    var t = e.touches && e.touches[0]
    if (!t || this._dlcDragStartY == null) return

    var dy = t.clientY - this._dlcDragStartY
    if (dy <= 0) {
      if (this._dlcDragY !== 0) {
        this._dlcDragY = 0
        this.setData({ dlcDragY: 0 })
      }
      return
    }

    var now = Date.now()
    if (now - this._dlcLastMoveAt < 16) return
    this._dlcLastMoveAt = now

    var y = Math.min(dy * 0.85, 260)
    this._dlcDragY = y
    this.setData({ dlcDragY: y })
  },

  onDlcTouchEnd: function () {
    if (this._dlcDragStartY == null) return
    var dy = this._dlcDragY || 0
    var dt = Date.now() - this._dlcDragStartAt
    this._dlcDragStartY = null
    this._dlcDragY = 0

    // 拖过大半屏，或者短促地甩一下，都算收起
    if (dy > 88 || (dt < 240 && dy > 28)) {
      this.closeDlcMenu()
      return
    }
    this.setData({ dlcDragging: false, dlcDragY: 0 })
  },

  /** 勾选 / 取消某个 DLC */
  toggleDlc: function (e) {
    var code = e.currentTarget.dataset.code
    if (!code) return
    var list = this.data.dlcs.map(function (d) {
      if (d.code === code) d.checked = !d.checked
      return d
    })
    this.syncDlcSelection(list)
  },

  selectAllDlc: function () {
    var list = this.data.dlcs.map(function (d) { d.checked = true; return d })
    this.syncDlcSelection(list)
  },

  clearDlc: function () {
    var list = this.data.dlcs.map(function (d) { d.checked = false; return d })
    this.syncDlcSelection(list)
  },

  /** 汇总勾选结果 -> 更新标签并重查 */
  syncDlcSelection: function (list) {
    var picked = list.filter(function (d) { return d.checked }).map(function (d) { return d.code })
    var label = '仅原版'
    if (picked.length === 1) label = '原版 +' + (list.filter(function (d) { return d.code === picked[0] })[0].name)
    else if (picked.length > 1) label = '原版 +' + picked.length + ' 个 DLC'
    this.setData({ dlcs: list, selectedDlcs: picked, dlcLabel: label })
    this.applyFilters()
  },

  onShow: function () {
    this.applyTheme()
  },

  applyTheme: function () {
    this.setData({ theme: app.getTheme() })
  },

  /** 返回主页：有上级页面就返回，否则直接跳转主页 */
  goBack: function () {
    var pages = getCurrentPages()
    if (pages.length > 1) wx.navigateBack()
    else wx.redirectTo({ url: '/pages/home/home' })
  },

  /** 窗口尺寸/方向变化：重算导航与适配标记（横竖屏、大屏） */
  onResize: function () {
    this.computeNav()
  },

  /** 自定义导航：避让状态栏与右上角胶囊按钮，同时输出横竖屏/大屏标记 */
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
      headerStyle: 'padding-top:' + statusBar + 'px; height:' + (statusBar + navH) +
        'px; padding-right:' + rightGap + 'px;',
      isLandscape: ww > wh,
      isWide: ww >= 600,
      isNarrow: ww > 0 && ww < 360
    })
  },

  /* ---------------- 条件 ---------------- */

  /**
   * 把「类目 / 取值」展开成模板可渲染的行：
   * 类目下拉排除其他行已占用的类目；取值下拉随类目变化。
   */
  syncConditions: function () {
    var edition = this.data.edition
    var allCats = svc.getCategoryOptions()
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
        var res = svc.getCategoryValues(c.category, edition)
        valueLabels = res.labels
        valueKeys = res.values
        vi = valueKeys.indexOf(value)
        // 切换版本后取值可能不再存在，自动清空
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
    if (this.data.conditions.length >= MAX_COND) return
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

  onCategoryChange: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    var idx = Number(e.detail.value)
    var row = this._rowOf(id)
    if (!row || !row.categoryKeys) return
    var key = row.categoryKeys[idx]
    if (!key) return
    this.updateConditions(function (list) {
      list.forEach(function (c) {
        if (c.id === id) {
          c.category = key
          c.value = ''   // 换类目后取值必须重选
        }
      })
    })
  },

  onValueChange: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    var idx = Number(e.detail.value)
    var row = this._rowOf(id)
    if (!row || !row.category || !row.valueKeys) return
    var value = row.valueKeys[idx]
    if (!hasValue(value)) return
    this.updateConditions(function (list) {
      list.forEach(function (c) {
        if (c.id === id) c.value = value
      })
    })
  },

  _rowOf: function (id) {
    var rows = this.data.conditions
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].id === id) return rows[i]
    }
    return null
  },

  /* ---------------- 查询 ---------------- */

  buildQuery: function (rows) {
    var q = {
      edition: this.data.edition,
      keyword: this.data.keyword || '',
      sort: this.data.sort,
      desc: this.data.desc,
      dlcs: this.data.selectedDlcs,
      page: 1,
      pageSize: PAGE_SIZE
    }
    rows.forEach(function (c) {
      if (!c.category || !hasValue(c.value)) return
      if (c.category === 'level') q.levels = [c.value]
      else if (c.category === 'school') q.schools = [c.value]
      else if (c.category === 'classes') q.classes = [c.value]
      else if (c.category === 'damageType') q.damageTypes = [c.value]
      else if (c.category === 'ritual') q.ritual = (c.value === true)
    })
    return q
  },

  query: function (rows) {
    var result = svc.search(this.buildQuery(rows))
    this.setData({ list: result.items, total: result.total })
  },

  /** 任一筛选变化：清空详情后重查 */
  applyFilters: function () {
    var rows = this.syncConditions()
    this.setData({ selectedId: null, detail: null })
    this.query(rows)
  },

  onEdition: function (e) {
    var ed = e.currentTarget.dataset.ed
    if (ed === this.data.edition || EDITIONS.indexOf(ed) < 0) return
    this.setData({ edition: ed })
    this.applyFilters()
  },

  /* ---------------- 统一选择弹窗（替代原生 picker） ---------------- */

  openCategoryPicker: function (e) {
    var id = Number(e.currentTarget.dataset.id)
    var row = this._rowOf(id)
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
    var row = this._rowOf(id)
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

  onSortChange: function (e) {
    var idx = Number(e.detail.value)
    if (isNaN(idx) || !SORTS[idx]) return
    this.setData({ sortIndex: idx, sort: SORTS[idx].key })
    this.query(this.data.conditions)
  },

  /** 正序 / 倒序切换（只影响顺序，不清空详情） */
  toggleOrder: function () {
    this.setData({ desc: !this.data.desc })
    this.query(this.data.conditions)
  },

  /**
   * 关键词搜索：每输入一个字或字母就立即重查。
   * 匹配范围由 spellService 负责：法术名 / 英文名 / 职业 / 学派 / 描述等。
   */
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

  /**
   * 把服务层详情投影成详情页模板要的结构。
   * 模板只消费这里给出的形状，环位图标 / 背景插图都走资源映射表。
   */
  buildDetailView: function (detail) {
    var r = detail.record
    var text = detail.text
    var lv = r.levelNum

    // 四格速览：施法时间 / 距离 / 成分 / 持续
    // flex 为各格权重：施法时间要装「反应 + 触发条件」，成分常带材料说明
    // 每格拆成 main + note（备注走小字），按估算行数决定纵向延伸行数：
    // 先靠小一号的备注字省空间，仍放不下就让该格多占几行，整个速览条随之变高。
    var stats = [
      { key: 'castTime', k: '施法', v: r.castTime, flex: 1.4 },
      { key: 'range', k: '距离', v: r.range, flex: 1.1 },
      { key: 'components', k: '成分', v: r.components, flex: 1.6 },
      { key: 'duration', k: '持续', v: r.duration, flex: 1.2 }
    ].filter(function (x) { return !!x.v }).map(function (x) {
      var parts = splitValue(x.v)
      // 粗估每行字数：主文 22rpx 约 8 个汉字宽，备注 17rpx 约 10 个
      var lines = Math.ceil((parts.main || '').length / 8) + Math.ceil(parts.note.length / 10)
      x.main = parts.main
      x.note = parts.note
      x.clamp = lines <= 2 ? 'clamp2' : (lines <= 3 ? 'clamp3' : (lines <= 4 ? 'clamp4' : 'clamp5'))
      return x
    })

    // 右侧竖卡：战斗数据摘要
    var side = [
      { key: 'damageType', k: '伤害类型', v: r.damageType },
      { key: 'damage', k: '伤害数值', v: r.damage },
      { key: 'area', k: '法术范围', v: r.area },
      { key: 'save', k: '豁免', v: r.save }
    ].filter(function (x) { return !!x.v })

    return {
      id: detail.id,
      key: detail.key,
      name: detail.name,
      nameEn: detail.nameEn,
      levelLabel: detail.levelLabel,
      levelNum: lv,
      source: detail.source || 'core',
      dlc: detail.dlc || '',
      dlcName: detail.dlcName || '',
      levelIcon: pickRes(LEVEL_ICON, lv),
      art: pickRes(SPELL_ART, detail.key),
      school: r.school,
      classes: r.classes,
      isRitual: !!r.isRitual,
      isConcentration: !!r.isConcentration,
      stats: stats,
      side: side,
      desc: text.desc,
      foot: text.foot
    }
  },

  onRowTap: function (e) {
    var id = e.currentTarget.dataset.id
    if (id === undefined || id === null || id === '' || this.data.selectedId === id) return
    var detail = svc.getDetail(id, this.data.edition)
    if (!detail) return
    this.setData({ selectedId: id, detail: this.buildDetailView(detail), dragY: 0, dragging: false })
  },

  closeDetail: function () {
    clearTimeout(this._hideTimer)
    this._dragStartY = null
    this.setData({ selectedId: null, detail: null, dragY: 0, dragging: false })
  },

  /* ---------------- 下拉收起 ---------------- */

  /**
   * 手势绑在详情头部：描述区本身要滚动，若整块都接管下拉会冲突。
   * 向下拖跟手（带阻尼），松手时按位移或速度判定是否收起。
   */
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
      if (this._dragY !== 0) {
        this._dragY = 0
        this.setData({ dragY: 0 })
      }
      return
    }

    // touchmove 触发很密，16ms 内只更新一次，避免 setData 掉帧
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

    // 拖过大半屏，或者短促地甩一下，都算收起
    if (dy > 88 || (dt < 240 && dy > 28)) {
      this.hideSheetBySwipe()
      return
    }
    this.setData({ dragging: false, dragY: 0 })
  },

  /** 先滑出屏幕再移除节点，避免直接消失 */
  hideSheetBySwipe: function () {
    var self = this
    this.setData({ dragging: false, dragY: 900 })
    clearTimeout(this._hideTimer)
    // 与 .sheet 的 transform 过渡（240ms）对齐，走完再移除节点
    this._hideTimer = setTimeout(function () {
      self.setData({ dragY: 0 })
      self.closeDetail()
    }, 240)
  },

  onUnload: function () {
    clearTimeout(this._hideTimer)
    clearTimeout(this._dlcTimer)
    clearTimeout(this._dlcOpenTimer)
  },

  onShareAppMessage: function () {
    return { title: 'DND5e/5.5e 法表查询', path: '/pages/index/index' }
  }
})
