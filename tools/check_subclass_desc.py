# -*- coding: utf-8 -*-
"""核对 data/characterData.js 与 characterData2024.js 里子职简介是否与原书一致。

做法：拿子职名到 CHM 对应职业目录下找同名页面，把页面正文的首段与数据里的 desc 比对。
输出：命中 / 不一致（并给出页面里的首段，供人工确认后回填）。
"""
import glob
import json
import os
import re
import sys

sys.path.insert(0, r"D:/dnd_XCX/project/5e_html/conf")
import chmparse as C  # noqa: E402

CHM = r"D:/dnd_XCX/project/5e_html/project"
ROOT = r"D:/dnd_XCX/project/project_dnd_wx"


def norm(s):
    s = re.sub(r"<[^>]+>", "", s or "")
    return re.sub(r"[^\u4e00-\u9fa5A-Za-z0-9]", "", s)


def pages_for(edition, cls):
    base = os.path.join(CHM, "玩家手册2024", "角色职业") if edition == "2024" else os.path.join(CHM, "玩家手册", "职业")
    if edition == "2014" and cls == "魔契师（邪术师）":
        cls = "邪术师"
    hits = glob.glob(os.path.join(base, cls, "**", "*.htm*"), recursive=True)
    if not hits:
        hits = glob.glob(os.path.join(base, cls + "*.htm*"))
    return hits


def page_text(path):
    return "".join(str(b.get("x") or "") for b in C.html_blocks(path))


def intro_after_heading(path, sub):
    """子职标题（h 块）之后的正文段落拼接。"""
    blocks = C.html_blocks(path)
    idx = -1
    for i, b in enumerate(blocks):
        if b["t"] == "h" and sub in str(b.get("x") or ""):
            idx = i
    if idx < 0:
        return ""
    out = []
    for b in blocks[idx + 1: idx + 6]:
        if b["t"] == "h":
            break
        if b["t"] == "p":
            out.append(str(b.get("x") or ""))
    return "".join(out)


def first_para_after_title(text, name):
    """取子职标题之后的第一段正文。"""
    idx = text.find(name)
    if idx < 0:
        return ""
    rest = text[idx + len(name):]
    rest = re.sub(r"^[^\u4e00-\u9fa5A-Za-z]{0,8}", "", rest)
    # 标题行后面常紧跟英文名
    m = re.match(r"^[A-Za-z'’\-\s]{2,60}", rest)
    if m:
        rest = rest[m.end():]
    paras = [p.strip() for p in re.split(r"\n+", rest) if p.strip()]
    return paras[0] if paras else ""


def main():
    import subprocess

    js = r"""
const A=require('./data/characterData.js').classes;
const B=require('./data/characterData2024.js').classes;
const out={};
for (const [ed,cs] of [['2014',A],['2024',B]]) {
  out[ed]={};
  for (const c of cs) {
    out[ed][c.name]={};
    for (const s of (c.subclasses||[])) {
      if (s.category!=='子职') continue;
      out[ed][c.name][s.name]={desc:s.desc||'', nameEn:s.nameEn||''};
    }
  }
}
console.log(JSON.stringify(out));
"""
    p = subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    if p.returncode != 0:
        print(p.stderr)
        return
    data = json.loads(p.stdout)

    bad = 0
    for ed, classes in data.items():
        for cls, subs in classes.items():
            pages = pages_for(ed, cls)
            if not pages:
                print("[无页面]", ed, cls)
                continue
            for sub, info in subs.items():
                desc = info["desc"]
                if not desc:
                    continue
                # 找包含该子职名的页面
                target = None
                exact = [q for q in pages if os.path.splitext(os.path.basename(q))[0] == sub]
                for p in (exact + [q for q in pages if q not in exact]):
                    txt = page_text(p)
                    if sub in txt:
                        target = (p, txt)
                        break
                if not target:
                    print("[无正文]", ed, cls, sub)
                    continue
                path, txt = target
                nd = norm(desc)
                near = norm(intro_after_heading(path, sub))
                if not near:
                    i = txt.rfind(sub)
                    near = norm(txt[i:i + 700])
                m = re.search(r"[\u4e00-\u9fa5]{10}", nd)
                key = m.group(0) if m else nd[:10]
                ok = key in near
                if not ok:
                    bad += 1
                    para = first_para_after_title(txt, sub)
                    print("== 不一致：%s / %s / %s" % (ed, cls, sub))
                    print("   数据:", desc[:70])
                    print("   原文:", para[:90])
                    print("   页面:", os.path.relpath(path, CHM))
    print("\n不一致 %d 条" % bad)


if __name__ == "__main__":
    main()
