// app.js
App({
  globalData: {
    // 数据均为本地静态数据，无需登录 / 无需数据库 / 无网络请求
    dataVersion: 1,
    // 主题：'dark' = 中土风古书做旧（默认）；'light' = 明亮蓝白（法表原风格）
    theme: 'dark'
  },

  onLaunch: function () {
    // 恢复主题偏好（本地存储，跨页面/重启保持）
    try {
      var t = wx.getStorageSync('appTheme')
      if (t === 'light' || t === 'dark') {
        this.globalData.theme = t
      }
    } catch (e) {}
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
