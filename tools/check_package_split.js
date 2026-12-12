// 包体结构自检：页面文件完整性、require 可解析、主包内是否有「主包入口不可达」的 js/组件
// 用法：node tools/check_package_split.js
var fs = require('fs')
var path = require('path')

var ROOT = path.resolve(__dirname, '..')
function rel(p) { return path.relative(ROOT, p).replace(/\\/g, '/') }
function abs(p) { return path.join(ROOT, p) }
function exists(p) { return fs.existsSync(abs(p)) }

var app = JSON.parse(fs.readFileSync(abs('app.json'), 'utf8'))
var issues = []

/* ---------------- 1. 页面文件完整性 ---------------- */
var pages = []
app.pages.forEach(function (p) { pages.push(p) })
;(app.subpackages || []).forEach(function (sp) {
  sp.pages.forEach(function (p) { pages.push(sp.root + '/' + p) })
})
pages.forEach(function (p) {
  ;['js', 'json', 'wxml', 'wxss'].forEach(function (ext) {
    var f = p + '.' + ext
    if (!exists(f)) issues.push('缺少页面文件：' + f)
  })
})

/* ---------------- 2. require 可解析 ---------------- */
function walkJs(dir, skip) {
  var out = []
  if (!fs.existsSync(dir)) return out
  fs.readdirSync(dir, { withFileTypes: true }).forEach(function (e) {
    var p = path.join(dir, e.name)
    if (e.isDirectory()) {
      if (/^(\.|node_modules|tools)$/.test(e.name) || (skip && skip(e.name))) return
      out = out.concat(walkJs(p, skip))
    } else if (/\.js$/.test(e.name)) {
      out.push(p)
    }
  })
  return out
}
function requiresOf(file) {
  var s = fs.readFileSync(file, 'utf8')
  var re = /require\(\s*['"]([^'"]+)['"]\s*\)/g
  var list = []
  var m
  while ((m = re.exec(s))) {
    if (m[1][0] !== '.') continue
    var t = path.resolve(path.dirname(file), m[1])
    if (!/\.js$/.test(t)) t += '.js'
    list.push(t)
  }
  return list
}

var runtimeFiles = [abs('app.js')].concat(walkJs(abs('pages'))).concat(walkJs(abs('sub'))).concat(walkJs(abs('components')))
runtimeFiles.forEach(function (f) {
  requiresOf(f).forEach(function (t) {
    if (!fs.existsSync(t)) issues.push('require 断链：' + rel(f) + ' -> ' + rel(t))
  })
})

/* ---------------- 3. 主包可达性 ---------------- */
// 打包忽略（project.config.json packOptions.ignore）里的文件不参与检查与体积统计
var IGN = (function () {
  try {
    var cfg = JSON.parse(fs.readFileSync(abs('project.config.json'), 'utf8'))
    return (cfg.packOptions && cfg.packOptions.ignore) || []
  } catch (e) { return [] }
})()
function ignored(p) {
  var r = '/' + p.replace(/\\/g, '/')
  return IGN.some(function (it) {
    var v = it.value || ''
    if (it.type === 'folder') return r.indexOf(v + '/') === 0 || r === v
    if (it.type === 'suffix') return r.slice(-v.length) === v
    return r === v
  })
}
var PKG_ROOTS = (app.subpackages || []).map(function (sp) { return sp.root })
var mainJs = walkJs(ROOT, function (name) { return PKG_ROOTS.indexOf(name) >= 0 }).filter(function (f) { return !ignored(rel(f)) })
var seen = {}
function visit(f) {
  if (seen[f] || !fs.existsSync(f)) return
  seen[f] = 1
  requiresOf(f).forEach(visit)
}
visit(abs('app.js'))
// 主包页面用到的组件
app.pages.forEach(function (p) {
  if (exists(p + '.js')) visit(abs(p + '.js'))
  if (!exists(p + '.json')) return
  var cfg = JSON.parse(fs.readFileSync(abs(p + '.json'), 'utf8'))
  var uc = cfg.usingComponents || {}
  Object.keys(uc).forEach(function (k) {
    var v = uc[k]
    if (v[0] === '/') visit(abs(v.slice(1) + '.js'))
  })
})
mainJs.forEach(function (f) {
  if (!seen[f]) issues.push('主包内有未被主包入口使用的 js：' + rel(f))
})

// 分包内可达性（分包页面 + 主包入口可达的部分都算「有人用」）
;(app.subpackages || []).forEach(function (sp) {
  var root = abs(sp.root)
  var pkgSeen = {}
  function visitPkg(f) {
    if (pkgSeen[f] || !fs.existsSync(f)) return
    pkgSeen[f] = 1
    requiresOf(f).forEach(visitPkg)
  }
  sp.pages.forEach(function (p) {
    var page = sp.root + '/' + p
    if (exists(page + '.js')) visitPkg(abs(page + '.js'))
    if (!exists(page + '.json')) return
    var cfg = JSON.parse(fs.readFileSync(abs(page + '.json'), 'utf8'))
    Object.keys(cfg.usingComponents || {}).forEach(function (k) {
      var v = cfg.usingComponents[k]
      if (v[0] === '/') visitPkg(abs(v.slice(1) + '.js'))
      else visitPkg(path.resolve(abs(sp.root), v + '.js'))
    })
  })
  walkJs(root).forEach(function (f) {
    if (!pkgSeen[f] && !ignored(rel(f))) issues.push('分包 ' + sp.name + ' 内有该分包未使用的 js：' + rel(f))
  })
})

/* ---------------- 4. 体积 ---------------- */
function sizeOf(dir) {
  var total = 0
  var files = 0
  function rec(d) {
    fs.readdirSync(d, { withFileTypes: true }).forEach(function (e) {
      var p = path.join(d, e.name)
      if (e.isDirectory()) {
        if (/^(\.git|node_modules|\.cache|tools|minitest)$/.test(e.name)) return
        rec(p)
      } else if (!ignored(rel(p)) && !/^(project\.private\.config\.json|project\.config\.json|\.eslintrc\.js|\.gitignore)$/.test(e.name)) {
        total += fs.statSync(p).size
        files++
      }
    })
  }
  rec(dir)
  return { total: total, files: files }
}
function mb(n) { return (n / 1048576).toFixed(2) + ' MB' }

var all = sizeOf(ROOT)
var pkgSum = { total: 0, files: 0 }
PKG_ROOTS.forEach(function (r) {
  var s = sizeOf(abs(r))
  pkgSum.total += s.total
  pkgSum.files += s.files
  console.log('分包 ' + r.padEnd(8) + ': ' + mb(s.total) + ' / ' + s.files + ' 文件' + (s.total > 2048 * 1024 ? '  ❌超 2MB' : ''))
})
console.log('主包（未压缩）: ' + mb(all.total - pkgSum.total) + ' / ' + (all.files - pkgSum.files) + ' 文件')
console.log('页面数: 主包 ' + app.pages.length + '，分包 ' + (pages.length - app.pages.length))

if (issues.length) {
  console.log('\n问题 ' + issues.length + ' 条：')
  issues.forEach(function (s) { console.log('  - ' + s) })
  process.exit(1)
}
console.log('\nOK')
