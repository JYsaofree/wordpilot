"""Select attributed, direct Tatoeba translations. Prefer an exact headword match."""

from collections import Counter, defaultdict
import re
from opencc import OpenCC

token = re.compile(r"[a-z]+(?:-[a-z]+)*")
exclude = re.compile(
    r"\b(kill\w*|rape|suicide|fuck\w*|sex\w*|shit|murder(?:s|ed|ing)?|naked|drunk|gun|porn\w*|bitch|asshole|idiot|slut|nigger|bastard|damn|bomb|torture|hitler|nazi)\b",
    re.I,
)


# Exclude mismatched translations, medical claims and names used as common nouns.
unsuitable = re.compile(
    r"\b(?:femdom|crap|piss\w*|erotic|penis|prostitut\w*|condom\w*|you suck|big cock)\b",
    re.I,
)
excluded_ids = {"2335946", "2444475", "11272651", "4334397", "825631"}


def inflections(rows):
    owners = defaultdict(set)
    for key, row in rows.items():
        for item in row["exchange"].split("/"):
            code, _, surface = item.partition(":")
            if code in {"3", "s", "d", "p", "i", "r", "t"} and token.fullmatch(surface):
                owners[surface].add(key)
    # A surface shared by several dictionary entries is unsafe for cloze prompts.
    return {
        w: next(iter(keys))
        for w, keys in owners.items()
        if len(keys) == 1 and w not in rows
    }


def select(rows):
    converter = OpenCC("t2s")
    forms = inflections(rows)
    candidates = defaultdict(dict)
    glosses = {k: re.findall("[一-龥]{2,6}", r["translation"]) for k, r in rows.items()}
    phrases = Counter()
    for filename in ("cmn.txt", "direct.txt"):
        with open(filename) as lines:
            for line in lines:
                en, zh, by = line.rstrip().split("\t")
                if not 12 <= len(en) <= 132 or not 4 <= len(zh) <= 68:
                    continue
                if (
                    not re.match("[A-Z]", en)
                    or en[-1] not in ".?!"
                    or exclude.search(en)
                    or unsuitable.search(en)
                    or any(f"#{identifier} " in by for identifier in excluded_ids)
                    or not en.replace("’", "'")
                    .replace("“", '"')
                    .replace("”", '"')
                    .isascii()
                ):
                    continue
                if (
                    len(re.findall("[一-龥]", zh)) < 3
                    or "http" in en
                    or en.count('"') % 2
                ):
                    continue
                zh = converter.convert(zh)
                words = token.findall(en.lower())
                phrases.update(zip(words, words[1:]))
                score = abs(45 - len(en)) + 9 * len(
                    re.findall(r"\b(Tom|Mary|John|Boston|Tatoeba)\b", en)
                )
                for w, count in Counter(words).items():
                    key = forms.get(w, w)
                    if (
                        count != 1
                        or key not in rows
                        or re.search(r"\b" + re.escape(w) + r"['’]", en, re.I)
                    ):
                        continue
                    if re.search(r"(?<![a-z])" + re.escape(w) + r"(?![a-z])", zh, re.I):
                        continue
                    if key != w and key in words:
                        continue
                    if len(re.findall(r"\b" + re.escape(w) + r"\b", en, re.I)) != 1:
                        continue
                    bonus = 28 if any(g in zh for g in glosses[key]) else 0
                    # Prefer common senses over names, films and titles.
                    title = rows[key]["word"].islower() and re.search(
                        r"\s" + re.escape(w.title()) + r"\b", en
                    )
                    rank = (key != w, score - bonus + (65 if title else 0))
                    if en not in candidates[key]:
                        candidates[key][en] = (rank, zh, by, w)
    selected = {}
    used = Counter()
    # Allocate scarce sentences first, then avoid repeating them across cards.
    for key in sorted(candidates, key=lambda k: len(candidates[k])):
        options = candidates[key]
        en = min(
            options, key=lambda e: (options[e][0][0], options[e][0][1] + used[e] * 80)
        )
        rank, zh, by, w = options[en]
        used[en] += 1
        selected[key] = [en, zh, by]
        if key != w:
            selected[key].append(w)
    return selected, phrases
