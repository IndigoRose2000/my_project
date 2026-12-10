// app.js
var entryGuard = require('./services/entryGuard.js')

App({
  globalData: {
    // 数据均为本地静态数据，无需登录 / 无需数据库 / 无网络请求
    dataVersion: 1,
    // 主题：'dark' = 中土风古书做旧（默认）；'light' = 明亮蓝白（法表原风格）
    theme: 'dark',
    // 本次冷启动是否需要强制回到主页（部分机型/最近使用会恢复上次页面）
    forceHome: false
  },

  onLaunch: function (options) {
    // 恢复主题偏好（本地存储，跨页面/重启保持）
    try {
      var t = wx.getStorageSync('appTheme')
      if (t === 'light' || t === 'dark') {
        this.globalData.theme = t
      }
    } catch (e) {}

    // 入口兜底：非主页冷启动统一回主页，保证所有设备入口都是主页
    try {
      this.globalData.forceHome = entryGuard.markLaunch(options)
    } catch (e) {
      this.globalData.forceHome = false
    }
  },

  // 切换主题并持久化；返回新主题
  setTheme: function (theme) {
    if (theme !== 'light' && theme !== 'dark') theme = 'dark'
    this.globalData.theme = theme
    try {
      wx.setStorageSync('appTheme', theme)
    } catch (e) {}
    return theme
  },

  getTheme: function () {
    return this.globalData.theme || 'dark'
  }
})
