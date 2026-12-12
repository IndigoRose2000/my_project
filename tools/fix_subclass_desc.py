# -*- coding: utf-8 -*-
"""从 CHM 重新抽取子职简介（标题行之后的正文首段），并列出与现有数据不一致的条目。

标题行有两种：`<h>` 块（2024 常用）与 `<p>` 块（2014 常用，形如「光明领域Light Domain」）。
"""
import glob
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, r"D:/dnd_XCX/project/5e_html/conf")
import chmparse as C  # noqa: E402

CHM = r"D:/dnd_XCX/project/5e_html/project"
ROOT = r"D:/dnd_XCX/project/project_dnd_wx"


def norm(s):
    return re.sub(r"[^\u4e00-\u9fa5A-Za-z0-9]", "", s or "")


def plain(x):
    return re.sub(r"\s+", "", re.sub(r"<[^>]+>", "", str(x or "")))


def find_title(blocks, sub):
    """返回标题块下标：文本以子职名开头、余下只有英文/标点。"""
    best = -1
    for i, b in enumerate(blocks):
        if b["t"] not in ("h", "p"):
            continue
        t = plain(b.get("x"))
        if not t.startswith(sub):
            continue
        rest = t[len(sub):]
        if re.fullmatch(r"[A-Za-z'’\-\.\s]{0,60}", rest):
            best = i
            # <p> 形式的标题更可能是真正的子职标题，优先采用最后一个匹配
    return best


def extract(path, sub):
    blocks = C.html_blocks(path)
    i = find_title(blocks, sub)
    if i < 0:
        return ""
    for b in blocks[i + 1: i + 6]:
        if b["t"] == "h":
            break
        if b["t"] != "p":
            continue
        txt = str(b.get("x") or "").strip()
        # 去掉段首重复的标题/英文名
        txt = re.sub(r"^<[^>]+>", "", txt)
        if norm(txt).startswith(norm(sub)):
            txt = txt[len(sub):].lstrip()
            txt = re.sub(r"^[A-Za-z'’\-\.\s]{2,60}", "", txt).lstrip()
        if len(norm(txt)) >= 20:
            return txt.strip()
    return ""


def load_data():
    js = r"""
const A=require('./data/characterData.js').classes;
const B=require('./data/characterData2024.js').classes;
const out={};
for (const [ed,cs] of [['2014',A],['2024',B]]) { out[ed]={};
  for (const c of cs) { out[ed][c.name]={};
    for (const s of (c.subclasses||[])) { if (s.category!=='子职') continue;
      out[ed][c.name][s.name]={desc:s.desc||'', nameEn:s.nameEn||''}; } } }
console.log(JSON.stringify(out));
"""
    p = subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
    return json.loads(p.stdout)


def pages_for(edition, cls):
    base = os.path.join(CHM, "玩家手册2024", "角色职业") if edition == "2024" else os.path.join(CHM, "玩家手册", "职业")
    if edition == "2014" and cls == "魔契师（邪术师）":
        cls = "邪术师"
    hits = glob.glob(os.path.join(base, cls, "**", "*.htm*"), recursive=True)
    if not hits:
        hits = glob.glob(os.path.join(base, cls + "*.htm*"))
    return hits


def main():
    data = load_data()
    out = {}
    for ed, classes in data.items():
        for cls, subs in classes.items():
            pages = pages_for(ed, cls)
            if not pages:
                print("[无目录]", ed, cls)
                continue
            for sub, info in subs.items():
                cand = [q for q in pages if os.path.splitext(os.path.basename(q))[0] == sub] or pages
                got = ""
                used = ""
                for p in cand:
                    got = extract(p, sub)
                    if got:
                        used = p
                        break
                if not got:
                    print("[未取到]", ed, cls, sub)
                    continue
                old = info["desc"].strip()
                same = norm(old)[:40] and norm(old)[:40] in norm(got)
                if not same:
                    out.setdefault(ed, {}).setdefault(cls, {})[sub] = got
                    print("== %s / %s / %s" % (ed, cls, sub))
                    print("   旧:", old[:80])
                    print("   新:", got[:100])
                    print("   页:", os.path.relpath(used, CHM))
    with open(os.path.join(ROOT, ".cache", "subclass_desc_fix.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    print("\n待修正 %d 条，写入 .cache/subclass_desc_fix.json" % sum(len(v) for c in out.values() for v in c.values()))


if __name__ == "__main__":
    main()
