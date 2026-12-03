// app.js
App({
  globalData: {
    // 数据均为本地静态数据，无需登录 / 无需数据库 / 无网络请求
    dataVersion: 1
  },

  onLaunch: function () {
    // 逻辑层预热：首次进页面时 require 数据模块，避免首屏查询卡顿
  }
})
