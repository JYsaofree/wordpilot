"""Select concise WordNet 3.0 glosses for the primary dictionary part of speech."""

from pathlib import Path
import re

from examples import exclude

labels = {"noun": "n.", "verb": "v.", "adj": "adj.", "adv": "adv."}
parts = {
    "n": "noun",
    "adj": "adj",
    "a": "adj",
    "adv": "adv",
    "v": "verb",
    "vi": "verb",
    "vt": "verb",
}


# WordNet 3.0 offsets for the matching everyday noun sense when the
# first sense refers to an uncommon object or a form of address.
preferred_nouns = {
    "lorry": "03690473",
    "junior": "10227266",
    "cock": "01792158",
}


def definitions(entries):
    # Use index order (tagged senses first) rather than data-file order.
    # Do not substitute an obscure sense when the first one fails the checks.
    targets = {}
    for key, entry in entries.items():
        part = parts.get(entry["zh"].partition(".")[0])
        if part and len(key) >= 4 and entry["w"].islower():
            targets[key] = part

    for part, label in labels.items():
        first = {}
        for line in Path("wordnet/index." + part).open():
            if line.startswith(" "):
                continue
            fields = line.split()
            key = fields[0]
            if targets.get(key) == part:
                offset = fields[-int(fields[2])]
                if part == "noun" and key in preferred_nouns:
                    offset = preferred_nouns[key]
                    assert offset in fields[-int(fields[2]):]
                first.setdefault(offset, []).append(key)

        for line in Path("wordnet/data." + part).open():
            keys = first.get(line[:8])
            if not keys:
                continue
            head, _, gloss = line.partition("|")
            definition = (
                gloss.partition(';"')[0].partition('; "')[0].strip().rstrip(";")
            )
            if (
                not 17 <= len(definition) <= 132
                or definition.startswith("(")
                or '"' in definition
                or exclude.search(definition)
                or re.search(
                    r"\d{4}|\b(?:vulgar|offensive|slang|obscene)\b", definition
                )
            ):
                continue
            fields = head.split()
            lemmas = fields[4 : 4 + 2 * int(fields[3], 16) : 2]
            for key in keys:
                if key not in lemmas or key in definition.lower():
                    continue
                entries[key]["en"] = [label, definition]
