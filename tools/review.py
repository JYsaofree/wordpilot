"""Apply reviewed sense and example choices to the generated vocabulary."""

import re
from opencc import OpenCC


def review(entries):
    # Pin both source IDs when there is more than one translation.
    preferred = {
        "goose": (452799, 772401),
        "smooth": (309622, 892495),
        "behavior": (286814, 1395067),
        "pink": (1763152, 1763159),
        "junior": (958718, 10357454),
        "drug": (322288, 819828),
    }
    converter = OpenCC("t2s")
    ids = {pair: key for key, pair in preferred.items()}
    with open("direct.txt") as source:
        for line in source:
            en, zh, credit = line.rstrip().split("\t")
            pair = tuple(map(int, re.findall(r"#(\d+)", credit)))
            key = ids.pop(pair, None)
            if key:
                entries[key]["ex"] = [en, converter.convert(zh), credit]
    assert not ids, ids

    # Keep original pair IDs and credit when polishing translations.
    translations = {
        "achieve": "你打算如何实现自己定下的目标？",
        "improve": "改善生活的方法有很多。",
        "effort": "没有人能不费力就取得成功。",
        "focus": "我没法同时专注于两件事。",
        "support": "我不指望他们会支持我的观点。",
        "knowledge": "有些人把语言看作一种知识。",
        "increase": "人口稳步增长。",
        "and": "在加拿大，法语和英语都有人说。",
        "record": "她把买的每样东西都记了下来。",
    }
    revised_translations = {
        "history": "太空竞赛是历史上一段激动人心的时期。",
        "sense": "在 Tatoeba 上，宁可造句不通，也比一句都不造强！",
        "follow": "你应该听从老师的建议。",
        "however": "不管你怎么做，结果都一样。",
        "real": "我已经很久没好好度个假了。",
        "local": "近年来，当地的许多传统逐渐衰落了。",
        "rate": "照这个进度学下去，他肯定能通过考试。",
        "although": "他虽然上了年纪，却依然充满活力。",
    }
    for key, translation in translations.items():
        entries[key]["ex"][1] = translation
        entries[key]["ex"][2] += " · 芽记修订译文"
    for key, translation in revised_translations.items():
        entries[key]["ex"][1] = translation
        entries[key]["ex"][2] += " · 芽记修订中译"

    # Drop examples with mistaken senses, unsupported claims or poor translations.
    for key in ("ass", "shove", "butt", "cock", "insanity", "shorten", "suck", "seed", "terminate"):
        entries[key].pop("ex", None)
    meanings = {
        "goose": "n. 鹅，鹅肉",
        "seed": "n. 种子，种子选手，萌芽\nv. 播种，去籽",
        "warm": "adj. 温暖的，热情的，暖色调的\nv. 使暖和，变暖",
        "shameful": "adj. 可耻的，丢脸的",
        "intercourse": "n. 交往，交流，性交",
        "junior": "n. 较年幼者，职位较低者，大学三年级学生\nadj. 年少的，初级的",
        "butt": "n. 粗大的一端，烟头，笑柄，臀部\nv. 用头撞",
    }
    for key, zh in meanings.items():
        entries[key]["zh"] = zh

    # Keep relations relevant to the sense being taught.
    for key in ("congress", "fool", "ass", "goose"):
        entries[key].pop("syn", None)
    entries["relation"]["syn"] = ["relative"]
    entries["congress"]["phrase"] = ["a member of Congress · 国会议员"]
    entries["stuff"]["phrase"] = ["personal stuff · 私人物品"]
    drop = {"sex act", "jerk off", "date rape", "sexual relation"}
    for entry in entries.values():
        if "phrase" in entry:
            entry["phrase"] = [
                text for text in entry["phrase"] if text.split(" · ")[0] not in drop
            ]
            if not entry["phrase"]:
                del entry["phrase"]
