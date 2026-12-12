# -*- coding: utf-8 -*-
"""把修正后的子职简介写回 data/characterData.js（按 name 定位其后的 desc 字段）。"""
import json
import os
import re

ROOT = r"D:/dnd_XCX/project/project_dnd_wx"
FILE = os.path.join(ROOT, "data", "characterData.js")

# 手工确认过的修正：子职名 -> 新简介（取自原书正文首段，已清理 OCR 杂字）
FIX = {
    "旧日支配者": (
        "你的宗主是一个神秘的存在实体，其本质与现实的结构格格不入。它可能来自于遥远国度、现实之外的空间，"
        "或是一位只有在传说之中才能有所耳闻的古神。其行为无法让凡人理解，其知识却异常渊博，乃至世间最伟大的"
        "图书馆也无法与其掌握的虚空之秘相比拟。旧日支配者可能完全没有意识到你的存在，或是对你的存在无动于衷，"
        "但你所学的神秘知识让你得以从其身上获得魔法。\n"
        "这类存在包括被称作「潜伏者That Which Lurks」的关纳德Ghaunadaur、「受缚之神Chained God」萨瑞兹顿Tharizdun、"
        "「暗夜巨蛇Night Serpent」丹达尔Dendar、「归来者Returner」扎贡Zargon、「伟大克苏鲁Great Cthulhu」，"
        "以及其他一些不可名状之存在。"
    ),
    "至高妖精": (
        "你的宗主是一位妖精的领主或女王，身为传奇生物的他们守护着凡人种族出现前就早已被遗忘的秘密。"
        "他们的行为往往难以理解，有时甚至不可理喻，而其动机通常是关于寻求更强魔力，或是渴望报复老旧仇怨。\n"
        "这类存在包括霜冻亲王Prince of Frost、「薄暮议会Gloaming Court」的统治者空暗女王Queen of Air and Darkness、"
        "「仲夏议会Summer Court」的泰坦尼娅Titania和她的丈夫「苍翠之王Green Lord」奥伯龙Oberon，"
        "以及「愚者亲王Prince of Fools」希尔萨姆Hyrsam 和各远古鬼婆们。"
    ),
    "邪魔": (
        "你与某位下层位面的邪魔缔结了契约。这些存在抱有邪恶的企图，但你不一定愿意与之同流合污。"
        "邪魔们追求着世间万物的堕落与毁灭，而这连你本身最终也无法独善其身。\n"
        "那些强大到能与凡人缔结契约的邪魔包括狄摩高根Demogorgon、奥喀斯Orcus、弗拉兹厄鲁Fraz-Urb’luu 和"
        "巴弗灭Baphomet 这样的恶魔领主；阿斯蒙蒂斯Asmodeus、迪斯帕特Dispater、墨菲斯托费利斯Mephistopheles 和"
        "彼列Belial 这样的大魔鬼；一些特别强大的深狱炼魔和巴洛炎魔；以及奥法罗斯魔与其他尤格罗斯魔领主。"
    ),
    "光明领域": (
        "光明之神（包括海姆Helm、洛山达Lathander、佛尔图斯Pholtus、布兰查拉Branchala、银焰Silver Flame、"
        "巴莱纳斯Belenus、阿波罗Apollo 以及拉·赫拉克提Re-Horakhty）促进世间的理念，如重生与革新、真理、警觉以及美丽，"
        "其通常的象征为太阳。某些这类的神会被描绘为太阳本身，或是驾着战车引领太阳划过天际；还有一些则是不懈的哨兵之眼，"
        "时刻洞穿每一片阴影与诡计。\n"
        "光明之神的牧师们致力于指引并灌输光耀的灵魂，其守护神的力量洞悉幻象、驱散谎言并烧尽一切晦暗。"
    ),
    "生命领域": (
        "生命领域专注于活跃的正能量，它既是组成宇宙的主能量之一，也是维持所有生命延续的基础。"
        "生命之神的神职就是恢复人们的健康和伤痛、照顾需要帮助者，同时对抗死亡和不死的力量。\n"
        "几乎所有的非邪恶神都可以宣称在这一领域有影响，特别是农业神（如裳亚Chauntea、阿拉瓦依Arawai 和"
        "德墨忒尔Demeter）、太阳神（洛山达Lathander、培罗Pelor 和拉·赫拉克提Re-Horakhty）、"
        "医疗或坚韧之神（如伊尔马特Ilmater、米莎凯Mishakal、阿波罗Apollo 和迪安斯彻特Diancecht）"
        "以及家庭和社会之神（如赫斯提亚Hestia、哈托尔Hathor 和博得雷Boldrei）。"
    ),
    "战争领域": (
        "战争有许多种表现形式。它可以造就普通人成为英雄；它充满绝望与恐惧，伴随着残忍与懦弱的行为，"
        "却也交织着卓越与勇气。不论何种情况，战争之神都会守望着武者们，并为他们伟大的行为作出奖赏。\n"
        "这些神的牧师们善于战斗，也鼓舞其他人在战斗中赢得荣耀——亦或是将暴行作为祭礼献上。"
    ),
}


def js_escape(s):
    return s.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")


def main():
    src = open(FILE, encoding="utf-8").read()
    done = []
    for sub, new in FIX.items():
        pat = re.compile(
            r'("name":\s*"' + re.escape(sub) + r'",(?:(?!\n\s*\{).){0,500}?"desc":\s*")((?:[^"\\]|\\.)*)(")',
            re.S,
        )
        m = pat.search(src)
        if not m:
            print("[未找到]", sub)
            continue
        old = m.group(2)
        src = src[: m.start(2)] + js_escape(new) + src[m.end(2):]
        done.append((sub, old[:40]))
    open(FILE, "w", encoding="utf-8").write(src)
    for sub, old in done:
        print("已替换", sub, "| 旧:", old)


if __name__ == "__main__":
    main()
