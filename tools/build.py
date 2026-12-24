"""Run from the directory holding the raw sources listed in SOURCES.md."""

import csv
import json
import re
from pathlib import Path
from collections import defaultdict, Counter
from examples import select
from review import review
from definitions import definitions
from pronunciation import pronunciations

root = Path(__file__).resolve().parents[1]
data = root / "data"
usage_notes = {}
for line in (root / "tools/usage.txt").read_text().splitlines():
    key, phrase, note = line.split("|")
    assert key not in usage_notes
    usage_notes[key] = [phrase, note]
pairs = {}
for line in (root / "tools/pairs.txt").read_text().splitlines():
    a, b, note, one, two = line.split("|")
    assert a not in pairs and b not in pairs
    pairs[a] = [b, note, one]
    pairs[b] = [a, note, two]


us, uk = pronunciations()
rows = {}
rank = []
collocations = {}
for r in csv.DictReader(open("ecdict.csv")):
    w = r["word"]
    k = w.lower()
    tags = [t for t in r["tag"].split() if t in ("cet4", "cet6", "ky")]
    freq = int(r["frq"] or 0)
    if not re.search("[一-龥]", r["translation"]):
        continue
    if re.fullmatch("[a-z]+ [a-z]+", w) and not r["translation"].lstrip().startswith(
        "["
    ):
        collocations[w] = r["translation"].split(r"\n")[0].strip()
    if k in {"reservior", "uptodate"}:
        continue
    if k == "reservoir":
        tags.insert(0, "cet4")
    if 0 < freq < 6000 and re.fullmatch("[a-z]+", w):
        rank.append((freq, k))
    elif not tags and k not in pairs:
        continue
    r["books"] = tags
    rows[k] = r
for _, k in sorted(rank)[:4000]:
    rows[k]["books"].append("core")
for k in pairs:
    rows[k]["books"].append("mix")
rows = {k: r for k, r in rows.items() if r["books"]}

# Exclude proper names, duplicated glosses and accidental dictionary matches.
collocations.pop("a snake", None)
collocations.update(
    {
        "miracle play": "中世纪宗教奇迹剧",
        "live in": "住在；寄宿在",
        "come to": "达到；苏醒；谈到",
        "on it": "正在处理此事",
        "make it": "成功做到；及时赶到",
        "put on": "穿上；上演；增加（体重）",
        "go on": "继续；发生",
        "have to": "不得不；必须",
        "must have": "一定有；接过去分词时表示对过去的肯定推测",
        "waiting list": "等候名单",
        "long time": "很长时间；很久",
        "gas pedal": "油门踏板",
        "bird cage": "鸟笼",
        "cream puff": "奶油泡芙",
        "fresh fish": "鲜鱼",
        "gift horse": "受赠的马，喻免费得到的东西",
        "do with": "处理；将就使用",
        "in that": "因为；在于",
        "thank you": "谢谢你",
        "up with": "支持；拥护",
        "direct support": "直接支持",
        "close support": "近距离支援",
        "work experience": "工作经验",
        "sense experience": "感官经验",
        "the world": "世界",
        "the same": "相同的事物；相同的",
        "all the": "更加",
        "be on": "正在进行；正在播出",
        "be sick": "生病；呕吐",
        "go and": "去做…",
        "a lot": "很多；非常",
        "a few": "几个；一些",
        "a little": "一点儿；少许",
        "kind of": "有几分；有点儿",
        "out of": "从…中出来；用完",
        "think of": "想到；认为",
        "for example": "例如",
        "equal opportunity": "平等的机会",
        "photo opportunity": "拍照机会",
        "benefit from": "从…中受益",
        "focus on": "集中于；专注于",
    }
)


def phrase_text(phrase):
    meaning = collocations.get(phrase, "")
    if not meaning or len(meaning) > 22 or not re.search("[一-龥]", meaning):
        return phrase
    meaning = re.sub(r"^(?:un|n|vi|vt|v|a|adj|adv|prep|conj)\.\s*", "", meaning)
    meaning = re.sub(r"[<\[]([^<>\[\]]+)[>\]]", r"（\1）", meaning)
    meaning = re.sub(r"[,;]\s*", lambda m: "；" if m[0][0] == ";" else "，", meaning)
    return phrase + " · " + meaning.replace("...", "…")


# WordNet pointer indices are hexadecimal and start at 1.
senses = {}
antonyms = defaultdict(list)
derived = defaultdict(list)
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
            if parts[i] in ("!", "+"):
                source = int(parts[i + 3][:2], 16) - 1
                target = int(parts[i + 3][2:], 16) - 1
                target_pos = {
                    "n": "noun",
                    "v": "verb",
                    "a": "adj",
                    "s": "adj",
                    "r": "adv",
                }[parts[i + 2]]
                pointers = antonyms if parts[i] == "!" else derived
                if source >= 0 and target >= 0:
                    pointers[words[source]].append((target_pos, parts[i + 1], target))

examples, usage = select(rows)
# Keep dictionary phrases observed in the sentence corpus ahead of rarer compounds.
for first, last in sorted(usage, key=usage.get, reverse=True):
    phrase = first + " " + last
    if phrase in collocations and usage[first, last] >= 2:
        for key in (first, last):
            if key in rows and len(key) > 2:
                phrases[key].append(phrase)
for key, values in phrases.items():
    values.sort(key=lambda p: (p not in collocations, -usage[tuple(p.split())]))

fix = {
    "separately": "adv. 分别地，单独地",
    "steal": "v. 偷窃，窃取，悄悄移动\nn. 偷窃；便宜货",
    "bit": "n. 一点，少量，比特，钻头\nv. bite 的过去式",
    "run": "v. 奔跑，经营，运转，流动\nn. 跑步，一段行程，连续的一段时间",
    "crew": "n. 全体船员，机组人员，工作队\nv. 当船员",
    "go": "v. 去，离开，进行，变得，运转\nn. 尝试，轮次",
    "like": "v. 喜欢，想要\nprep. 像，如同\nadj. 相似的",
    "just": "adv. 刚刚，正好，仅仅\nadj. 公正的，正当的",
    "my": "det. 我的",
    "admit": "v. 承认，准许进入，接收（入学、入院等）",
    "state": "n. 状态，情况，国家，州\nv. 陈述，说明",
    "against": "prep. 反对，靠着，抵御，以…为背景",
    "point": "n. 要点，观点，分数，点\nv. 指向，指出",
    "internet": "n. 互联网，因特网",
    "funding": "n. 资金，资助，经费",
    "remaining": "adj. 剩余的，留下的",
    "increasing": "adj. 越来越多的，不断增长的",
    "depending": "v. 依赖，取决于（depend 的现在分词）",
    "trading": "n. 交易，贸易",
    "processing": "n. 加工，处理",
    "emerging": "adj. 新兴的，逐渐出现的",
    "faster": "adj. 更快的\nadv. 更快地（fast 的比较级）",
    "laptop": "n. 笔记本电脑",
    "rainforest": "n. 雨林",
    "cyberspace": "n. 网络空间",
    "bipedal": "adj. 两足的，用两足行走的",
    "grants": "n. 助学金，拨款（grant 的复数）\nv. 批准，授予（grant 的第三人称单数）",
    "reflexion": "n. 反射，倒影，思考（亦作 reflection）",
    "pro": "n. 专业人士，赞成的理由\nadj. 专业的\nprep. 支持，赞成",
    "re": "prep. 关于（常见于信件或邮件主题）",
    "gop": "abbr. 美国共和党（Grand Old Party）",
    "record": "n. 记录，纪录，唱片\nv. 录制，记录",
    "conduct": "v. 进行，实施，指挥，传导\nn. 行为，举止",
    "increase": "v. 增长，增加\nn. 增加，增幅",
    "provide": "v. 提供，供应，规定",
    "develop": "v. 发展，开发，培养，逐渐形成",
    "discover": "v. 发现，发觉，找到",
    "support": "v. 支持，支撑，赡养\nn. 支持，帮助，支撑物",
    "credit": "n. 信用，学分，赞扬，信贷\nv. 归功于，认可",
    "present": "adj. 现在的，出席的\nn. 礼物，目前\nv. 展示，提出，颁发",
    "address": "n. 地址，演讲\nv. 处理，向…讲话，称呼",
    "issue": "n. 议题，问题，期号\nv. 发布，发行",
    "subject": "n. 主题，学科，主语，实验对象\nadj. 受…支配的\nv. 使遭受",
    "vitamine": "n. 维生素（旧拼法，现多写 vitamin）",
    "cigaret": "n. 香烟（亦作 cigarette）",
    "gramme": "n. 克（亦作 gram）",
    "equipe": "n. 运动队（源自法语）",
    "attent": "adj. 留心的（古语，今常用 attentive）",
    "up-to-date": "adj. 最新的，跟上时代的",
    "online": "adj. 在线的，联网的\nadv. 在线地",
    "greatest": "adj. 最伟大的，最大的（great 的最高级）",
    "benefit": "n. 益处，好处，福利\nv. 使受益，得益",
    "opportunity": "n. 机会，时机",
    "challenge": "n. 挑战，质疑\nvt. 向…挑战，质疑",
    "explore": "v. 探索，探究，探讨",
    "adapt": "v. 适应，改编，改造",
    "focus": "n. 焦点，重点\nv. 集中，聚焦",
    "influence": "n. 影响，影响力\nvt. 影响",
    "experience": "n. 经验，经历\nvt. 经历，体验",
    "environment": "n. 环境，周围状况",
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
        "beat": "v. 打败，敲打，跳动，搅拌\nn. 节拍，心跳，巡逻区域",
        "basic": "adj. 基本的，基础的，碱性的\nn. 基本原理，要素",
        "moor": "n. 荒野，旷野\nv. 系泊，停泊",
        "drunk": "adj. 喝醉的，陶醉的\nv. drink 的过去分词",
        "crippling": "adj. 造成严重损害的，极其不利的，致残的",
        "tv": "abbr. 电视，电视机",
        "etc": "abbr. 等等，诸如此类",
        "antisocial": "adj. 不爱交际的，危害社会的",
        "b.c.": "abbr. 公元前",
        "p.m.": "abbr. 下午，午后",
        "given": "adj. 给定的，指定的\nprep. 考虑到，鉴于\nv. give 的过去分词",
        "major": "adj. 主要的，重大的\nn. 专业，主修学生，少校\nv. 主修（常与 in 连用）",
        "minor": "adj. 较小的，次要的，轻微的\nn. 未成年人，辅修科目\nv. 辅修",
        "matter": "n. 事情，问题，物质\nv. 要紧，有关系",
        "object": "n. 物体，目标，对象，宾语\nv. 反对，不赞成（常与 to 连用）",
        "mean": "v. 意思是，意味着，打算\nadj. 吝啬的，刻薄的，平均的\nn. 平均数",
        "due": "adj. 到期的，预定的，应得的，应支付的\nn. 应得之物，应付款",
        "manage": "v. 设法做到，管理，经营，应付",
        "charge": "n. 费用，指控，电荷，负责，冲锋\nv. 收费，指控，充电，冲向",
        "account": "n. 账户，账目，描述，解释\nv. 解释，占（比例），通常与 for 连用",
        "rate": "n. 比率，速率，费用，等级\nv. 评价，估价，给…评级",
        "lead": "n. 领先地位，线索，主角，铅\nv. 带领，引导，导致，过（某种生活）",
        "still": "adv. 仍然，还是，更\nadj. 静止的，平静的\nn. 剧照，蒸馏器",
        "even": "adv. 甚至，连…都，更加\nadj. 平坦的，均匀的，相等的，偶数的",
        "live": "v. 居住，生活，生存\nadj. 活的，现场直播的\nadv. 在现场，实时地",
        "figure": "n. 数字，人物，身材，图表\nv. 认为，计算，出现",
        "practice": "n. 实践，练习，惯例，执业\nv. 练习，实行，从事（美式拼写）",
        "result": "n. 结果，后果，成绩\nv. 导致（与 in 连用），起因于（与 from 连用）",
        "fair": "adj. 公平的，合理的，尚可的，晴朗的\nn. 集市，展览会",
        "right": "n. 权利，右边，正义\nadj. 正确的，合适的，右边的\nadv. 正好，直接，向右",
        "service": "n. 服务，公共事业，服役，维修\nv. 保养，维修",
        "case": "n. 情况，实例，案件，病例，箱子，外壳",
        "close": "v. 关闭，结束，缩小差距\nadj. 靠近的，亲密的，密切的\nn. 结束",
        "power": "n. 能力，权力，力量，电力，功率，幂\nv. 为…提供动力",
        "may": "aux. 可能，可以，祝愿\nn. 五月（首字母大写）",
        "cock": "n. 公鸡，旋塞\nv. 翘起，歪向一边",
        "perceived": "adj. 感知到的，认为的\nv. 感觉，理解（perceive 的过去式和过去分词）",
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
        "usage": usage_notes.get(k),
    }
    if k in {"gop", "ceo"}:
        entry["w"] = k.upper()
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
        (
            "related",
            [
                senses[p, j][i]
                for p, j, i in derived[k]
                if senses[p, j][i] in rows and senses[p, j][i] != k
            ],
        ),
        ("phrase", phrases[k]),
        (
            "ant",
            [senses[p, j][i] for p, j, i in antonyms[k] if senses[p, j][i] in rows],
        ),
    ]:
        entry[field] = list(dict.fromkeys(items))[:3]
    entry["phrase"] = [phrase_text(p) for p in entry["phrase"]]
    if k in common:
        entry["phrase"] = [
            p
            for p in entry["phrase"]
            if p.split(" · ")[0]
            not in {
                "direct support",
                "close support",
                "photo opportunity",
                "benefit album",
                "supplementary benefit",
            }
        ]
    result[k] = {f: v for f, v in entry.items() if v}
    assert re.search("[一-龥]", result[k]["zh"]), (k, lines)
assert usage_notes.keys() <= result.keys()
review(result)
definitions(result)
(data / "words.json").write_text(
    json.dumps(result, ensure_ascii=False, separators=(",", ":"))
)
(data / "uk.tsv").write_text("".join(f"{k}\t{uk[k]}\n" for k in result if k in uk))
print(len(result), Counter(b for x in result.values() for b in x["b"]))
print(Counter(f for x in result.values() for f in x), sum(k in uk for k in result))
for k in list(result)[:6]:
    print(k, result[k])
