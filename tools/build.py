"""Run from the directory holding the raw sources listed in SOURCES.md."""

import csv
import json
import re
from pathlib import Path
from collections import defaultdict, Counter
from opencc import OpenCC

root = Path(__file__).resolve().parents[1]
data = root / "data"
pairs = {}
for line in (root / "tools/pairs.txt").read_text().splitlines():
    a, b, note, one, two = line.split("|")
    pairs[a] = [b, note, one]
    pairs[b] = [a, note, two]


def ipa(file):
    return dict(line.rstrip().split("\t") for line in open(file) if "\t" in line)


us = ipa("us.txt")
uk = ipa("uk.txt")
rows = {}
rank = []
for r in csv.DictReader(open("ecdict.csv")):
    w = r["word"]
    k = w.lower()
    tags = [t for t in r["tag"].split() if t in ("cet4", "cet6", "ky")]
    freq = int(r["frq"] or 0)
    if not re.search("[一-龥]", r["translation"]):
        continue
    if 0 < freq < 4000 and re.fullmatch("[a-z]+", w):
        rank.append((freq, k))
    elif not tags and k not in pairs:
        continue
    r["books"] = tags
    rows[k] = r
for _, k in sorted(rank)[:2000]:
    rows[k]["books"].append("core")
for k in pairs:
    rows[k]["books"].append("mix")
rows = {k: r for k, r in rows.items() if r["books"]}

# WordNet pointer indices are hexadecimal and start at 1.
senses = {}
antonyms = defaultdict(list)
synonyms = defaultdict(list)
phrases = defaultdict(list)
for pos in ["noun", "verb", "adj", "adv"]:
    for line in open("wordnet/data." + pos):
        if line.startswith(" "):
            continue
        parts = line.split("|")[0].split()
        end = 4 + 2 * int(parts[3], 16)
        words = [re.sub(r"\(.*", "", s) for s in parts[4:end:2]]
        senses[pos, parts[0]] = words
        for w in words:
            if w in rows:
                synonyms[w].extend(v for v in words if v != w and v in rows)
            if "_" in w and w.islower() and w.count("_") == 1:
                first, last = w.split("_")
                if first in rows and last in rows:
                    phrases[first].append(w.replace("_", " "))
                    phrases[last].append(w.replace("_", " "))
        for i in range(end + 1, end + 1 + 4 * int(parts[end]), 4):
            if parts[i] == "!":
                source = int(parts[i + 3][:2], 16) - 1
                target = int(parts[i + 3][2:], 16) - 1
                antonyms[words[source]].append((pos, parts[i + 1], target))

examples = {}
converter = OpenCC("t2s")
for line in open("cmn.txt"):
    en, zh, by = line.rstrip().split("\t")
    if not 22 <= len(en) <= 95 or not 5 <= len(zh) <= 52:
        continue
    if not re.match("[A-Z]", en) or re.search(
        r"\b(kill|rape|suicide|fuck|sex|shit|murder|naked|drunk|gun)\b", en, re.I
    ):
        continue
    for k, count in Counter(re.findall(r"[a-z]+(?:-[a-z]+)*", en.lower())).items():
        if count != 1 or k not in rows or k in examples:
            continue
        if re.search(r"\b" + re.escape(k) + r"['’]", en, re.I):
            continue
        examples[k] = [en, converter.convert(zh), by]

fix = {
    "the": "art. 定冠词，指特定的人或事物",
    "a": "art. 一（个），某一",
    "can": "aux. 能，会，可以\nn. 罐头，金属罐",
    "an": "art. 一（个），用于元音音素前",
    "as": "prep. 作为\nconj. 当…时，因为\nadv. 同样地",
    "will": "aux. 将，会\nn. 意愿，意志，遗嘱",
    "be": "v. 是，在，存在\naux. 构成进行时或被动语态",
    "ice-cream": "n. 冰淇淋",
    "it": "pron. 它，指代事物或作形式主语、形式宾语",
}
fix.update(
    {
        "hardly": "adv. 几乎不，几乎没有",
        "sensible": "adj. 明智的，合理的",
        "economic": "adj. 经济的，经济学的",
        "continual": "adj. 反复出现的，频繁的",
        "achieve": "vt. 达到，实现，取得",
        "improve": "v. 改善，提高，改进",
        "time": "n. 时间，时候，次数，时期\nvt. 计时，安排时间",
        "effort": "n. 努力，尝试，费力的事",
        "dairy": "n. 乳品店，乳制品厂\nadj. 乳制品的",
        "assess": "vt. 评估，估算，评定",
        "advice": "n. 建议，忠告（不可数）",
    }
)
priority = "achieve improve opportunity challenge explore effort success adapt focus benefit discover knowledge increase support encourage influence experience provide develop environment".split()
common = dict(
    zip(
        priority,
        "achieve a goal|improve skills|seize an opportunity|face a challenge|explore the world|make an effort|achieve success|adapt to change|focus on|benefit from|discover the truth|gain knowledge|increase in value|provide support|encourage participation|have an influence on|gain experience|provide for|develop a habit|protect the environment".split(
            "|"
        ),
    )
)
notes = {
    "achieve": "achieve + -ment → achievement（成就）。把目标和成果一起记。",
    "improve": "improve + -ment → improvement（改进）。",
    "success": "success + -ful → successful（成功的）。注意双写 c 和 s。",
    "develop": "develop + -ment → development（发展）。",
    "encourage": "en-（使）+ courage（勇气）→ 给予勇气。",
    "transport": "trans-（跨越）+ port（搬运）→ 运输。",
    "predict": "pre-（预先）+ dict（说）→ 预言。",
    "inspect": "in-（向内）+ spect（看）→ 仔细检查。",
    "biology": "bio-（生命）+ -logy（学科）→ 生物学。",
    "telephone": "tele-（远）+ phone（声音）→ 远距离传声。",
    "visible": "vis（看）+ -ible（可…的）→ 看得见的。",
}


def order(k):
    return (
        priority.index(k) if k in priority else len(priority),
        int(rows[k]["frq"] or 0) or 999999,
        k,
    )


result = {}
for k in sorted(rows, key=order):
    r = rows[k]
    lines = r["translation"].replace("\\r", "").split("\\n")
    zh = (
        "\n".join(s for s in lines if not s.startswith("[") and re.search("[一-龥]", s))
        or lines[0]
    )
    entry = {
        "w": k if k in ("core", "fax", "conservative") else r["word"],
        "zh": fix.get(k, zh.replace(", ", "，")),
        "b": r["books"],
        "us": us.get(k),
        "forms": r["exchange"] if k != "equipe" else None,
        "ex": examples.get(k),
        "pair": pairs.get(k),
    }
    if k in common:
        phrases[k].insert(0, common[k])
    if k in notes:
        entry["hint"] = notes[k]
    for suffix, meaning in [
        ("ness", "状态或性质"),
        ("less", "没有…的"),
        ("ful", "充满…的"),
        ("ly", "方式或程度"),
        ("ment", "动作或结果"),
    ]:
        base = k.removesuffix(suffix)
        if (
            base != k
            and base in rows
            and len(base) > 2
            and k
            not in (
                "witness",
                "apartment",
                "department",
                "basement",
                "resentment",
                "handful",
                "mouthful",
                "elderly",
                "unlikely",
                "pavement",
                "orderly",
                "homely",
                "manly",
                "namely",
                "business",
                "hardly",
                "lately",
                "likely",
                "especially",
                "only",
                "nearly",
                "timely",
                "pretty",
                "highly",
                "mostly",
                "shortly",
                "costly",
                "friendly",
                "barely",
                "lovely",
                "daily",
                "early",
                "badly",
                "lively",
                "deadly",
                "presently",
            )
        ):
            entry.setdefault(
                "hint", f"拼写联想 · {base} + -{suffix}（常表示{meaning}）"
            )
    for field, items in [
        ("syn", synonyms[k]),
        ("phrase", phrases[k]),
        (
            "ant",
            [senses[p, j][i] for p, j, i in antonyms[k] if senses[p, j][i] in rows],
        ),
    ]:
        entry[field] = list(dict.fromkeys(items))[:3]
    result[k] = {f: v for f, v in entry.items() if v}
    assert re.search("[一-龥]", result[k]["zh"]), (k, lines)
(data / "words.json").write_text(
    json.dumps(result, ensure_ascii=False, separators=(",", ":"))
)
(data / "uk.tsv").write_text("".join(f"{k}\t{uk[k]}\n" for k in result if k in uk))
print(len(result), Counter(b for x in result.values() for b in x["b"]))
print(Counter(f for x in result.values() for f in x), sum(k in uk for k in result))
for k in list(result)[:6]:
    print(k, result[k])
