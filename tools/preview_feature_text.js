/**
 * 特性文本两层化：凝练摘要（brief）+ 结构化详细（blocks）
 * 用法：node tools/preview_feature_text.js 2014 野蛮人 - 狂暴 [lv]
 */
const CF = require('../sub/data/classFeatureData')

/* ---------------- 基础清理 ---------------- */

function clean(s) {
  return String(s || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t\u3000]+/g, ' ')
    .replace(/\s*([。！？：])\s*/g, '$1\n')
    .replace(/\n[·•]\s*/g, '\n·')
    .replace(/\n{2,}/g, '\n')
    .trim()
}

// 句级切分：一行一句；「·」开头视为列表项
function sentences(text) {
  const out = []
  for (let raw of text.split('\n')) {
    let s = raw.trim()
    if (!s) continue
    if (/^[·•]/.test(s)) out.push({ t: 'li', x: s.replace(/^[·•]\s*/, '') })
    else out.push({ t: 'p', x: s })
  }
  return out
}

/* ---------------- 详细：结构化块 ---------------- */

const LABEL_RE = /^([\u4e00-\u9fa5][^。，、；：]{1,13}?)\s*([A-Za-z][A-Za-z'’.\-\s]{1,42})$/

function labelOf(line) {
  const body = String(line || '').replace(/[。：:]$/, '').trim()
  if (!body || body.length > 34) return ''
  if (/[，、；]/.test(body)) return ''
  const m = body.match(LABEL_RE)
  if (!m) return ''
  if (/^(你|该|此|其|它|他|她|这|那|如果|若|当|在|从|每|一旦|如果)/.test(m[1].trim())) return ''
  return body
}

function buildBlocks(desc) {
  const text = clean(desc)
  if (!text) return []
  const list = sentences(text)
  const labels = list.filter((s) => s.t === 'p' && labelOf(s.x)).length
  const boxed = labels >= 2
  const blocks = []
  let cur = null
  let listMode = false
  const close = () => {
    if (cur && cur.x.trim()) blocks.push(cur)
    cur = null
  }
  for (const s of list) {
    const lb = s.t === 'p' ? labelOf(s.x) : ''
    if (boxed && lb) {
      close()
      listMode = false
      cur = { t: 'box', h: lb, x: '' }
      continue
    }
    if (cur) {
      cur.x += s.x
      if (/[：:]$/.test(s.x)) listMode = true
      if (listMode && s.x.length <= 34) {
        cur.x = cur.x.replace(/[：:]$/, '')
        cur.items = cur.items || []
        cur.items.push(s.x.replace(/[。；]$/, ''))
        cur.x = cur.x.slice(0, cur.x.length - s.x.length)
      }
      continue
    }
    if (s.t === 'li' || (listMode && s.x.length <= 34)) {
      blocks.push({ t: 'li', x: s.x.replace(/[。；]$/, '') })
      continue
    }
    blocks.push({ t: 'p', x: s.x })
    listMode = /[：:]$/.test(s.x)
  }
  close()
  return blocks
}

/* ---------------- 凝练摘要 ---------------- */

const MECH = /(附赠动作|反应|动作|长休|短休|次数|恢复|骰|d\d+|检定|豁免|优势|劣势|伤害|生命值|AC|DC|尺|环|法术位|熟练加值|抗性|免疫|速度|先攻|选择|习得|获得|提升|重击|触及|专注|隐形|传送|召唤|投掷|使用)/
const POINTER = /(详见|见第|见后文|参考第|职业表|后文|列表|章节|一栏)/
const LIMIT = /(次数|恢复|长休|短休|持续|直至|至多|不能|无法|限|结束|消耗)/
const CHOICE = /(选择|习得|获得|自选)/

function scoreSent(s) {
  let sc = 0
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
  return s.replace(/[。．.：:；;，,]\s*$/, '')
}

function condense(desc) {
  let text = clean(desc).replace(/\n/g, '')
  if (!text) return ''
  text = text.replace(/^(从)?第\s*\d+\s*级(起|时)?[，,]?\s*/, '')
  // 括注里的「见某表 / 详见后文」对摘要无信息量，先去掉
  text = text.replace(/[（(](?:详见|参见|见)[^）)]*[）)]/g, '')
  text = text.replace(/[，,]?\s*(?:具体)?(?:见|详见)[^。；]*?(?:表|一栏|章节|后文)[^。；]*/g, '')
  const list = sentences(clean(text)).filter((s) => s.t === 'p' && !/^[·•]/.test(s.x))
  const pool = list.map((s) => s.x).filter((s) => scoreSent(s) >= 2 && !/^(例如|比如)/.test(s))
  if (!pool.length) return tidy(list[0] ? list[0].x : text)

  const picked = []
  picked.push(pool[0])
  const rest = pool.slice(1)
  const lim = rest.filter((s) => LIMIT.test(s))[0]
  const cho = rest.filter((s) => CHOICE.test(s) && s !== lim)[0]
  if (cho && cho.length < 46) picked.push(cho)
  if (lim && lim !== cho) picked.push(lim)

  let brief = picked.map(tidy).filter(Boolean).join('；')
  // 冒号结尾（后面跟着被省略的清单）→ 补「多项可选」
  brief = brief.replace(/；?：/g, '：')
  if (brief.length > 88) {
    const cut = brief.slice(0, 86)
    const i = Math.max(cut.lastIndexOf('；'), cut.lastIndexOf('，'))
    brief = (i > 20 ? cut.slice(0, i) : cut) + '…'
  }
  return brief + (/[。…]$/.test(brief) ? '' : '。')
}

/* ---------------- 预览 ---------------- */

function find(ed, cls, sub, name, lv) {
  const arr = sub ? (CF.sub[ed][cls] || {})[sub] : CF.main[ed][cls]
  return (arr || []).find((f) => f.name === name && (lv ? Number(f.lv) === lv : true))
}

if (require.main === module) {
  const [ed, cls, sub, name, lv] = process.argv.slice(2)
  const f = find(ed, cls, sub === '-' ? null : sub, name, lv ? Number(lv) : 0)
  if (!f) {
    console.log('not found')
    process.exit(1)
  }
  console.log('=== ' + [ed, cls, sub === '-' ? '' : sub, f.name, 'lv' + f.lv].filter(Boolean).join(' '))
  console.log('[原]', clean(f.desc).replace(/\n/g, ' / '))
  console.log('[简]', condense(f.desc))
  console.log('[详]')
  buildBlocks(f.desc).forEach((b) => {
    if (b.t === 'box') {
      console.log('  ┌ ' + b.h + '\n  │ ' + b.x)
      ;(b.items || []).forEach((it) => console.log('  │ · ' + it))
    }
    else if (b.t === 'li') console.log('  · ' + b.x)
    else console.log('  ¶ ' + b.x)
  })
}

module.exports = { clean, buildBlocks, condense }
