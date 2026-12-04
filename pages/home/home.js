// 主入口页：DND5e/5.5e 辅助工具
Page({
  data: {
    statusStyle: '',
    isLandscape: false,
    isWide: false
  },

  onLoad: function () {
    this.computeLayout()
  },

  onResize: function () {
    this.computeLayout()
  },

  /** 状态栏避让 + 横竖屏/大屏标记（与法术页同一套规则） */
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

  goCharacter: function () {
    wx.navigateTo({ url: '/pages/character/character' })
  },

  goSpells: function () {
    wx.navigateTo({ url: '/pages/index/index' })
  }
})
