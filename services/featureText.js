/**
 * 特性文案工具：两个「特性」面板（职业特性 / 种族特性）共用
 *
 * 1. 随等级重复的同名特性（如「诗人激励」1/5/10/15 级各一条）合并为一条，
 *    左侧等级标只显示获得等级，不再逐级标记。
 * 2. 描述里「随等级变化的数值」（第5级时为d8、6 级 3d6 …）拆出，另起一行加 ★ 标。
 * 3. 种族特质的等级字段（'1（伤害随级提升）'、'1、3、5'）只取基础等级数字。
 */

/** 从等级字段提取基础等级：'1（伤害随级提升）'→1；'1、3、5'→1；5→5 */
function baseLevelOf(level) {
  if (typeof level === 'number') return level
  var m = String(level === undefined || level === null ? '' : level).match(/\d+/)
  return m ? Number(m[0]) : 0
}

/**
 * 提取文本里提到的所有等级数字。
 * 兼容「第5级」「6 级」「第4、8、12、16、19级」「第8，第12，第16级」「第10和第17级」等写法。
 * 注意「第10章」「2 环」「10分钟」不算。
 */
function levelMentions(text) {
  var out = []
  var s = String(text || '')
  var spans = []
  // 「第」开头的等级列表：中间允许数字 / 顿号 / 逗号 / 和 / 至 / 连接号 / 空格 / 重复的「第」
  var listRe = /第[\d、，,和及至到~～\-－\s第]*\d+\s*级/g
  var m
  while ((m = listRe.exec(s))) {
    spans.push([m.index, m.index + m[0].length])
    var nums = m[0].match(/\d+/g) || []
    for (var i = 0; i < nums.length; i++) out.push(Number(nums[i]))
  }
  // 裸写法「6 级」「15级」（不在上面已捕获的区间内）
  var bareRe = /(\d+)\s*级/g
  while ((m = bareRe.exec(s))) {
    var covered = false
    for (var j = 0; j < spans.length; j++) {
      if (m.index >= spans[j][0] && m.index < spans[j][1]) { covered = true; break }
    }
    if (!covered) out.push(Number(m[1]))
  }
  return out
}

/**
 * 把描述里「随等级变化的数值」拆到 scale（★ 行）。
 * 判定：按句切开（。！？；;： 换行 ·），某句提到的等级全部高于基础等级 → 归入 ★ 行。
 * 「例如 / 比如」开头的例句不拆（例句里出现的等级只是举例）；
 * 「你(将/还)在第N级…」这类无标点续句会再切一刀，避免把前半句一起卷进 ★ 行。
 */
function splitScaling(desc, baseLv) {
  var text = String(desc || '')
  if (!text) return { desc: '', scale: '' }
  var parts = text.split(/([。！？；;：·•\n])/)
  var clauses = []
  for (var i = 0; i < parts.length; i += 2) {
    var raw = (parts[i] || '') + (parts[i + 1] || '')
    if (!raw) continue
    var sub = raw.split(/(?=你(?:还|将)?在第\d+级)/)
    for (var j = 0; j < sub.length; j++) {
      // 纯空白子句（如分隔符后的换行）也要保留，避免拼回时丢失行分隔
      if (sub[j]) clauses.push(sub[j])
    }
  }
  var flags = clauses.map(function (clause) {
    if (!clause.trim()) return false
    var lv = levelMentions(clause)
    var isExample = /^(例如|比如|举例|示例)/.test(clause.trim())
    return !isExample && baseLv > 0 && lv.length > 0 && lv.every(function (n) { return n > baseLv })
  })
  var baseSegs = []
  var scaleSegs = []
  for (var k = 0; k < clauses.length; k++) {
    var seg = clauses[k]
    if (flags[k]) {
      // ★ 句尾悬挂的续接符：下一句回到正文时改句号 / 去掉要点符
      if (flags[k + 1] === false) {
        if (/[·•]\s*$/.test(seg)) seg = seg.replace(/[·•]\s*$/, '')
        else if (/[：:；;]\s*$/.test(seg)) seg = seg.replace(/[：:；;]\s*$/, '。')
      }
      scaleSegs.push(seg.trim())
      continue
    }
    // 悬空续接符清理：下一句去了 ★ 行时，句尾的「·」直接去掉、「：」改句号（后面还有正文时）
    if (flags[k + 1]) {
      if (/[·•]\s*$/.test(seg)) seg = seg.replace(/[·•]\s*$/, '')
      else if (/[：:]\s*$/.test(seg)) {
        var hasLaterBase = flags.slice(k + 1).indexOf(false) >= 0
        if (hasLaterBase) seg = seg.replace(/[：:]\s*$/, '。')
      }
    }
    baseSegs.push(seg)
  }
  var base = baseSegs.join('').trim()
  var scale = scaleSegs.join('').trim()
  // 拆完整段为空（整条就是随等级数值）则保持原样
  if (!base) return { desc: text.trim(), scale: '' }
  return { desc: base, scale: scale }
}

/**
 * 合并同名的重复特性条目（职业特性表里随等级重复的行）。
 * 入参：[{ lv, name, en, cat, limit, desc, ... }]；出参同构，附加：
 *   lv   合并后的获得等级（最低一级）
 *   lvs  全部出现等级
 *   desc 基础描述（★ 部分已拆出）
 *   scale ★ 行文本（随等级数值；无提取但有重复等级时补「第X、Y级各可再获得一次」）
 */
function mergeFeatureList(list) {
  var byName = {}
  var order = []
  ;(list || []).forEach(function (f) {
    var key = f.name
    if (!byName[key]) { byName[key] = []; order.push(key) }
    byName[key].push(f)
  })
  return order.map(function (name) {
    var entries = byName[name].slice().sort(function (a, b) {
      return (Number(a.lv) || 0) - (Number(b.lv) || 0)
    })
    var baseLv = Number(entries[0].lv) || 0
    // 描述取「提到等级次数最少」的版本（表注残片 / 复述等级的版本让位给干净版本），同数取低级条目
    var best = entries[0]
    var bestCount = levelMentions(best.desc || '').length
    for (var i = 1; i < entries.length; i++) {
      var c = levelMentions(entries[i].desc || '').length
      if (c < bestCount) { best = entries[i]; bestCount = c }
    }
    var lvs = []
    entries.forEach(function (e) {
      var v = Number(e.lv) || 0
      if (lvs.indexOf(v) < 0) lvs.push(v)
    })
    lvs.sort(function (a, b) { return a - b })
    var sp = splitScaling(best.desc || '', baseLv)
    var scale = sp.scale
    if (!scale && lvs.length > 1) {
      var extra = lvs.filter(function (v) { return v > baseLv })
      // 描述里已写明这些等级（如「当你达到第4、8、12、16、19级时…」）就不再补星，避免重复
      var mentioned = levelMentions(sp.desc)
      var missing = extra.filter(function (v) { return mentioned.indexOf(v) < 0 })
      if (missing.length) {
        scale = '第' + extra.join('、') + '级' + (extra.length > 1 ? '各可再获得一次' : '可再获得一次')
      }
    }
    var out = {}
    for (var k in best) {
      if (Object.prototype.hasOwnProperty.call(best, k)) out[k] = best[k]
    }
    out.lv = baseLv
    out.lvs = lvs
    out.desc = sp.desc
    out.scale = scale
    // 属性值提升（ASI）：随等级重复、每条描述相同，统一为一条清晰描述——
    // 说明「到哪些等级、每次一次选择、可选提升属性或换取专长」
    if (/属性值提升|属性提升/.test(name)) {
      out.desc = '你可以选择将一项属性提升 2 点，或选择两项属性各提升 1 点（上限 20）；也可以用一次属性提升换取一个专长。'
      out.scale = '第' + lvs.join('、') + '级各可获得一次'
    }
    return out
  })
}

/**
 * 把「有选择」特性描述里的并列选项拆成每项一行，便于阅览。
 * 例：「可选风格：·射箭术 Archery——…；·防御 Defense——…」
 *   → 「可选风格：\n·射箭术 Archery——…\n·防御 Defense——…」
 * 规则：冒号后紧跟「·」换行；选项间「；·」换行（兼容全角/半角）。
 */
function formatDescLines(desc) {
  var s = String(desc || '')
  if (!s) return s
  s = s.replace(/([：:])\s*·/g, '$1\n·')
  s = s.replace(/[；;]\s*·/g, '\n·')
  return s
}

module.exports = {
  baseLevelOf: baseLevelOf,
  levelMentions: levelMentions,
  splitScaling: splitScaling,
  mergeFeatureList: mergeFeatureList,
  parseFeatureChoices: parseFeatureChoices,
  formatDescLines: formatDescLines
}

/**
 * 从「有选择」的职业特性描述里解析出可选项（如魔契恩泽、战斗风格的三选一）。
 * 约定格式：正文含「自选其一 / 选择其一 / 可选风格」，选项以「·」开头、名称与说明用「——」分隔。
 */
function parseFeatureChoices(desc) {
  if (!desc || typeof desc !== 'string') return []
  if (!/自选其一|选择其一|可选风格|从下列选项中选择/.test(desc)) return []
  var out = []
  desc.split('·').slice(1).forEach(function (seg) {
    seg = seg.replace(/[；;]\s*$/, '').trim()
    if (!seg) return
    var dash = seg.indexOf('——')
    var namePart, body
    if (dash > 0) { namePart = seg.slice(0, dash).trim(); body = seg.slice(dash + 2).trim() }
    else { namePart = seg.trim(); body = '' }
    var m = namePart.match(/^([\u4e00-\u9fa5]+)\s*(.*)$/)
    var zh = namePart, en = ''
    if (m) { zh = m[1]; en = (m[2] || '').trim() }
    out.push({ name: zh, en: en, desc: body.replace(/[。；;]+$/, '') })
  })
  return out.filter(function (x) { return x.name })
}
