// 主入口页：DND5e/5.5e 辅助工具
var app = getApp()

Page({
  data: {
    statusStyle: '',
    versionTop: '8px',
    isLandscape: false,
    isWide: false,
    isNarrow: false,
    theme: 'dark',
    version: '1.2.13'
  },

  onLoad: function () {
    this.computeLayout()
    this.applyTheme()
  },

  onShow: function () {
    // 从其他页返回时同步主题（可能在别处切换过）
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

  /** 状态栏避让 + 横竖屏/大屏标记（与法术页同一套规则） */
  computeLayout: function () {
    var info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync()
    var statusBar = info.statusBarHeight || 20
    var ww = info.windowWidth || 0
    var wh = info.windowHeight || 0
    this.setData({
      statusStyle: 'padding-top:' + statusBar + 'px;',
      versionTop: (statusBar + 8) + 'px',
      isLandscape: ww > wh,
      isWide: ww >= 600,
      isNarrow: ww > 0 && ww < 360
    })
  },

  goCharacter: function () {
    wx.navigateTo({ url: '/sub/character/character' })
  },

  goSpells: function () {
    wx.navigateTo({ url: '/pages/index/index' })
  },

  goEquipment: function () {
    wx.navigateTo({ url: '/pages/equipment/equipment' })
  },

  goMagic: function () {
    wx.navigateTo({ url: '/sub/magic/magic' })
  }
})
