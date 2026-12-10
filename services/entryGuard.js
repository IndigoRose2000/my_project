// services/entryGuard.js
// 统一入口兜底：部分机型 / 微信「最近使用」会按上一次停留的页面（path）冷启动，
// 导致体验版打开后直接落在「法表查询」等子页。这里在启动页 onLoad 时纠正回主页。

// 带明确路径的分享/扫码场景，保留目标页（后续接入分享时不会被误拦）
var KEEP_SCENE = { 1007: 1, 1008: 1, 1011: 1, 1012: 1, 1013: 1, 1047: 1, 1048: 1, 1049: 1, 1065: 1 }

var HOME = 'pages/home/home'

// 在 app.onLaunch 中调用：判定本次冷启动是否从非主页进入
function markLaunch(options) {
  var opt = options || {}
  var path = String(opt.path || '').replace(/^\//, '').split('?')[0]
  if (!path) return false            // 无 path 视为默认入口（主页）
  if (path === HOME) return false
  if (KEEP_SCENE[Number(opt.scene)]) return false
  return true
}

// 在各页面 onLoad 首行调用；返回 true 表示已跳转主页，调用方应立即 return
function guardHome() {
  var app = getApp()
  if (!app || !app.globalData || !app.globalData.forceHome) return false
  app.globalData.forceHome = false
  wx.reLaunch({
    url: '/' + HOME,
    fail: function () {
      // reLaunch 失败时退化为 redirectTo，避免停在子页
      wx.redirectTo({ url: '/' + HOME })
    }
  })
  return true
}

module.exports = {
  markLaunch: markLaunch,
  guardHome: guardHome
}
