// 统一选择弹窗：替代微信原生白底滑轮 picker
// 交互与法表「资料范围」一致：抓手 + 上滑入场 + 下滑关闭 + 遮罩点击关闭
Component({
  properties: {
    /** 是否显示（父页面控制） */
    show: {
      type: Boolean,
      value: false,
      observer: '_onShowChange'
    },
    /** 标题，如「选择等级」「法术环位」 */
    title: { type: String, value: '请选择' },
    /** 副标题（可选） */
    subtitle: { type: String, value: '' },
    /** 选项：字符串数组，或 [{ label, desc, value }] */
    items: { type: Array, value: [] },
    /** 当前选中下标，-1 表示未选 */
    active: { type: Number, value: -1 },
    /** light / dark，跟随页面主题 */
    theme: { type: String, value: 'light' },
    /** 大屏（iPad）用 px 尺寸 */
    wide: { type: Boolean, value: false },
    /** 横屏 */
    land: { type: Boolean, value: false },
    empty: { type: String, value: '暂无可选项' }
  },

  data: {
    visible: false,
    dragY: 0,
    dragging: false,
    rows: [],
    intoView: ''
  },

  observers: {
    'items, active': function () {
      this._buildRows()
    }
  },

  lifetimes: {
    attached: function () {
      this._buildRows()
    },
    detached: function () {
      clearTimeout(this._openTimer)
      clearTimeout(this._closeTimer)
      clearTimeout(this._scrollTimer)
    }
  },

  methods: {
    /* ---------------- 行数据 ---------------- */

    _buildRows: function () {
      var items = this.data.items || []
      var active = this.data.active
      var rows = items.map(function (it, i) {
        var label = typeof it === 'string' ? it : (it && (it.label || it.name)) || ''
        var desc = typeof it === 'string' ? '' : (it && (it.desc || it.subtitle)) || ''
        return { key: 'i' + i, label: label, desc: desc, on: i === active }
      })
      this.setData({ rows: rows })
    },

    /* ---------------- 显示 / 隐藏 ---------------- */

    _onShowChange: function (show) {
      if (show) this._open()
      else this._close()
    },

    _open: function () {
      var self = this
      clearTimeout(this._closeTimer)
      clearTimeout(this._openTimer)
      this._closing = false
      this._buildRows()
      this.setData({ visible: true, dragY: 900, dragging: false, intoView: '' }, function () {
        self._openTimer = setTimeout(function () {
          if (!self.data.visible || self._closing) return
          self.setData({ dragY: 0 })
          self._scrollTimer = setTimeout(function () {
            var i = self.data.active
            if (!self.data.visible || i < 0) return
            self.setData({ intoView: 'cs-' + i })
          }, 260)
        }, 24)
      })
    },

    /** 父组件把 show 置 false 时走这里：先滑出再卸载 */
    _close: function () {
      if (!this.data.visible) return
      var self = this
      clearTimeout(this._openTimer)
      clearTimeout(this._scrollTimer)
      this._closing = true
      this.setData({ dragging: false, dragY: 900 })
      clearTimeout(this._closeTimer)
      this._closeTimer = setTimeout(function () {
        self._closing = false
        self.setData({ visible: false, dragY: 0, dragging: false, intoView: '' })
      }, 240)
    },

    /** 用户主动关闭（遮罩 / ✕ / 下滑）：通知父页面，由父页面把 show 置 false */
    _emitClose: function () {
      this.triggerEvent('close', {})
    },

    onMaskTap: function () {
      this._emitClose()
    },

    onPick: function (e) {
      var idx = Number(e.currentTarget.dataset.index)
      var row = this.data.rows[idx]
      if (!row) return
      this.triggerEvent('select', { index: idx, label: row.label })
    },

    /* ---------------- 下滑收起 ---------------- */

    onTouchStart: function (e) {
      var t = e.touches && e.touches[0]
      if (!t || this._closing || !this.data.visible) return
      clearTimeout(this._closeTimer)
      this._startY = t.clientY
      this._startAt = Date.now()
      this._dy = 0
      this._lastMoveAt = 0
      this.setData({ dragging: true, dragY: 0 })
    },

    onTouchMove: function (e) {
      var t = e.touches && e.touches[0]
      if (!t || this._startY == null) return

      var dy = t.clientY - this._startY
      if (dy <= 0) {
        if (this._dy !== 0) {
          this._dy = 0
          this.setData({ dragY: 0 })
        }
        return
      }

      // touchmove 触发很密，16ms 内只更新一次，避免 setData 掉帧
      var now = Date.now()
      if (now - this._lastMoveAt < 16) return
      this._lastMoveAt = now

      var y = Math.min(dy * 0.85, 260)
      this._dy = y
      this.setData({ dragY: y })
    },

    onTouchEnd: function () {
      if (this._startY == null) return
      var dy = this._dy || 0
      var dt = Date.now() - this._startAt
      this._startY = null
      this._dy = 0

      // 拖过大半屏，或者短促甩一下，都算收起
      if (dy > 88 || (dt < 240 && dy > 28)) {
        this.triggerEvent('close', {})
        return
      }
      this.setData({ dragging: false, dragY: 0 })
    }
  }
})
