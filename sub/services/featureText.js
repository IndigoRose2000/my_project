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
    // 各等级条目的原文合在一起：合并后只保留一条描述，但「第10级再选两项」这类
    // 只写在另一条里的信息（决定可选名额）还要靠它来判断
    out.descAll = entries.map(function (e) { return String(e.desc || '') }).join(' ')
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

/* ================================================================== *
 * 两层文本：列表里显示 brief（一句话），ⓘ 里显示 detail（结构化块）
 * ================================================================== */

var BRIEF = require('./featureBrief')

/** 去掉标签、统一标点，并把句子切成一行一句（「·」开头的单独成项） */
function cleanText(s) {
  var t = String(s || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t\u3000]+/g, ' ')
  // 括号里的冒号不能当断句点（如「淬毒 Poison（花费：1d6）。」），先换成占位符
  t = t.replace(/[（(][^）)]{0,40}[）)]/g, function (m) { return m.replace(/：/g, '\u0001') })
  return t
    .replace(/\s*([。！？：])\s*/g, '$1\n')
    .replace(/\n[·•]\s*/g, '\n·')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

function splitLines(text) {
  var out = []
  var arr = String(text || '').split('\n')
  for (var i = 0; i < arr.length; i++) {
    var s = arr[i].trim()
    if (!s) continue
    if (/^[·•]/.test(s)) out.push({ t: 'li', x: s.replace(/^[·•]\s*/, '') })
    else out.push({ t: 'p', x: s })
  }
  return out
}

/* ---- 详细：小标题「中文名 English」独立成框 ---- */
var LABEL_RE = /^([\u4e00-\u9fa5][^。，、；：]{1,13}?)\s*([A-Za-z][A-Za-z'’.\-\s]{1,42})\s*([（(][^）)]{0,24}[）)])?$/

function labelOf(line) {
  var body = String(line || '').replace(/[。：:]$/, '').trim()
  if (!body || body.length > 34) return ''
  if (/[，、；]/.test(body)) return ''
  var m = body.match(LABEL_RE)
  if (!m) return ''
  if (/^(你|该|此|其|它|他|她|这|那|如果|若|当|在|从|每|一旦)/.test(m[1].trim())) return ''
  return body
}

/**
 * 表格被压平成一行的段落（如「…德鲁伊等级结社法术3火焰箭 Fire Bolt 燃烧之手 Burning Hands5火球术…」）
 * 还原成「3 级：火焰箭、燃烧之手」这样的列表项。
 */
var LEVEL_MARK = /(?<![\d])(3|5|7|9|11|13|15|17)(?=[\u4e00-\u9fa5])/g

function formatFlattenedList(text) {
  var s = String(text || '')
  if (!s || s.length < 30) return null
  // 去掉被压平的表头字样（「德鲁伊等级结社法术」「圣武士等级…法术」）
  s = s.replace(/(?:德鲁伊|圣武士|法师|牧师|游侠|魔契师|吟游诗人|术士|战士|野蛮人|武僧|游荡者)等级[^0-9]{0,10}?法术/g, '')
  var marks = s.match(LEVEL_MARK)
  if (!marks || marks.length < 3) return null
  var parts = s.split(LEVEL_MARK)
  var out = []
  for (var i = 0; i < parts.length; i++) {
    if (i % 2 !== 1) continue
    var seg = parts[i + 1] || ''
    var names = seg
      .replace(/\b[A-Za-z][A-Za-z'’\-.\s]*/g, '、')
      .replace(/[，,、;；]/g, '、')
      .replace(/\s+/g, '')
      .replace(/、{2,}/g, '、')
      .replace(/^、+|、+$/g, '')
      .replace(/(?:荒漠|极地|温带|热带)[、]?$/, '')
      .replace(/、+$/, '')
    if (names) out.push(parts[i] + ' 级：' + names)
  }
  return out.length >= 3 ? out : null
}

/**
 * 详细块：段落 / 列表 / 框体。
 * 框体用于「小标题 + 说明」的并列条目（战技、祈唤、魔能形态…），
 * 框内若以「：」引出若干短句，则再拆成框内列表。
 */
function buildBlocks(desc) {
  var text = cleanText(desc)
  if (!text) return []
  var list = splitLines(text)
  var labelCount = 0
  for (var i = 0; i < list.length; i++) {
    if (list[i].t === 'p' && labelOf(list[i].x)) labelCount++
  }
  var boxed = labelCount >= 2
  var blocks = []
  var cur = null
  var listMode = false
  function close() {
    if (cur && (cur.x.trim() || (cur.items && cur.items.length))) blocks.push(cur)
    cur = null
  }
  for (var k = 0; k < list.length; k++) {
    var s = list[k]
    var lb = s.t === 'p' ? labelOf(s.x) : ''
    if (boxed && lb) {
      close()
      listMode = false
      cur = { t: 'box', h: lb, x: '' }
      continue
    }
    if (cur) {
      var short = s.x.length <= 34 && /[。；]$/.test(s.x)
      if (listMode && short) {
        cur.items = cur.items || []
        cur.items.push(s.x.replace(/[。；]$/, ''))
        continue
      }
      cur.x += s.x
      if (/[：:]$/.test(s.x)) listMode = true
      continue
    }
    if (s.t === 'li') {
      blocks.push({ t: 'li', x: s.x.replace(/[。；]$/, '') })
      continue
    }
    var flat = formatFlattenedList(s.x)
    if (flat) {
      for (var n = 0; n < flat.length; n++) blocks.push({ t: 'li', x: flat[n] })
      listMode = false
      continue
    }
    blocks.push({ t: 'p', x: s.x })
    listMode = /[：:]$/.test(s.x)
  }
  close()
  for (var q = 0; q < blocks.length; q++) {
    if (blocks[q].x) blocks[q].x = blocks[q].x.replace(/\u0001/g, '：')
    if (blocks[q].h) blocks[q].h = blocks[q].h.replace(/\u0001/g, '：')
    if (blocks[q].items) {
      for (var w = 0; w < blocks[q].items.length; w++) blocks[q].items[w] = blocks[q].items[w].replace(/\u0001/g, '：')
    }
  }
  return blocks
}

/* ---- 摘要 ---- */
var MECH = /(附赠动作|反应|动作|长休|短休|次数|恢复|骰|d\d+|检定|豁免|优势|劣势|伤害|生命值|AC|DC|尺|环|法术位|熟练加值|抗性|免疫|速度|先攻|选择|习得|获得|提升|重击|触及|专注|隐形|传送|召唤|投掷)/
var POINTER = /(详见|见第|见后文|参考第|职业表|后文|列表|章节|一栏)/
var LIMIT = /(次数|恢复|长休|短休|持续|直至|至多|不能|无法|限|结束|消耗)/
var CHOICE = /(选择|习得|获得|自选)/

function scoreSent(s) {
  var sc = 0
  if (MECH.test(s)) sc += 2
  if (/\d/.test(s)) sc += 1
  if (/可以|能够|必须|不能|直至|直到/.test(s)) sc += 1
  if (POINTER.test(s) && !/(习得|选择|获得|次数|骰|d\d)/.test(s)) sc -= 4
  if (/^(如同|例如|比如|举例)/.test(s)) sc -= 1
  if (/^(你带着|你的)/.test(s) && !/(可以|习得|获得|能够)/.test(s)) sc -= 1
  if (s.replace(/[。！？；：]/g, '').length < 8) sc -= 2
  return sc
}

function tidy(s) {
  return String(s || '').replace(/[。．.：:；;，,]\s*$/, '')
}

/** 自动凝练：抓「进入方式 / 核心效果 / 恢复限制」三类句子，压到一句话。 */
function condense(desc) {
  var text = cleanText(desc).replace(/\n/g, '')
  if (!text) return ''
  text = text.replace(/^(从)?第\s*\d+\s*级(起|时)?[，,]?\s*/, '')
  text = text.replace(/[（(](?:详见|参见|见)[^）)]*[）)]/g, '')
  text = text.replace(/[，,]?\s*(?:具体)?(?:见|详见)[^。；]*?(?:表|一栏|章节|后文)[^。；]*/g, '')
  var list = splitLines(cleanText(text))
  var pool = []
  for (var i = 0; i < list.length; i++) {
    var s = list[i].x
    if (list[i].t !== 'p') continue
    if (/^(例如|比如)/.test(s)) continue
    if (scoreSent(s) >= 2) pool.push(s)
  }
  if (!pool.length) {
    var only = tidy(list.length ? list[0].x : text)
    return only + (/[。…]$/.test(only) ? '' : '。')
  }
  var picked = [pool[0]]
  var rest = pool.slice(1)
  var lim = ''
  var cho = ''
  for (var j = 0; j < rest.length; j++) {
    if (!lim && LIMIT.test(rest[j])) lim = rest[j]
    else if (!cho && CHOICE.test(rest[j]) && rest[j].length < 46) cho = rest[j]
  }
  if (cho) picked.push(cho)
  if (lim && lim !== cho) picked.push(lim)
  var brief = ''
  for (var k = 0; k < picked.length; k++) {
    var t = tidy(picked[k])
    if (!t) continue
    brief += (brief ? '；' : '') + t
  }
  if (brief.length > 76) {
    var cut = brief.slice(0, 74)
    var p = Math.max(cut.lastIndexOf('；'), cut.lastIndexOf('，'))
    brief = (p > 20 ? cut.slice(0, p) : cut) + '…'
  }
  return brief + (/[。…]$/.test(brief) ? '' : '。')
}

/** 「X法术」这类列表型特性：摘要只交代范围与解锁方式 */
function isSpellListFeature(name, desc) {
  return /法术$/.test(String(name || '')) && /(始终准备|准备着)/.test(String(desc || ''))
}

/**
 * 取摘要：手写表优先 → 法术列表规则 → 自动凝练。
 */
function briefOf(edition, cls, sub, name, desc) {
  var key = [edition, cls, sub || '', name].join('|')
  if (BRIEF[key]) return BRIEF[key]
  if (isSpellListFeature(name, desc)) {
    return '始终准备该表所列法术（随职业等级逐步解锁），不占准备位、无需准备。'
  }
  return condense(desc)
}

/** 取详细块：法术列表型补一段按等级分组的神术清单 */
function detailOf(edition, cls, sub, name, desc, spellList) {
  var blocks = buildBlocks(desc)
  if (spellList && spellList.length) {
    var byLv = {}
    var order = []
    spellList.forEach(function (s) {
      var lv = Number(s.atLv) || 0
      if (!byLv[lv]) { byLv[lv] = []; order.push(lv) }
      if (byLv[lv].indexOf(s.name) < 0) byLv[lv].push(s.name)
    })
    order.sort(function (a, b) { return a - b })
    order.forEach(function (lv) {
      blocks.push({ t: 'li', x: (lv > 0 ? lv + ' 级：' : '起始：') + byLv[lv].join('、') })
    })
  }
  return blocks
}

module.exports = {
  baseLevelOf: baseLevelOf,
  levelMentions: levelMentions,
  splitScaling: splitScaling,
  mergeFeatureList: mergeFeatureList,
  parseFeatureChoices: parseFeatureChoices,
  formatDescLines: formatDescLines,
  cleanText: cleanText,
  buildBlocks: buildBlocks,
  condense: condense,
  briefOf: briefOf,
  detailOf: detailOf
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
