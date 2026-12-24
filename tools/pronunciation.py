"""Combine dictionary transcriptions without inferring phonemes from spelling."""

import re
from collections import defaultdict


def ipa(file):
    return dict(line.rstrip().split("\t") for line in open(file) if "\t" in line)


def pronunciations():
    us = ipa("us.txt")
    uk = ipa("uk.txt")
    british = defaultdict(list)
    with open("britfone.csv") as lines:
        for line in lines:
            word, sounds = line.strip().split(",", 1)
            key = re.sub(r"\(\d+\)$", "", word.lower())
            british[key].append("/" + sounds.replace(" ", "") + "/")
    for key, sounds in british.items():
        uk.setdefault(key, ", ".join(dict.fromkeys(sounds)))
    equivalents = {
        "analyse": "analyze",
        "offence": "offense",
        "appal": "appall",
        "favourable": "favorable",
        "jewellery": "jewelry",
        "gaol": "jail",
        "dependant": "dependent",
        "sceptical": "skeptical",
        "despatch": "dispatch",
        "manoeuvre": "maneuver",
        "wilful": "willful",
        "dishonour": "dishonor",
        "flavour": "flavor",
        "gramme": "gram",
        "litre": "liter",
        "paralyse": "paralyze",
        "pedlar": "peddler",
        "pyjamas": "pajamas",
        "reflexion": "reflection",
        "rigour": "rigor",
        "tumour": "tumor",
        "vapour": "vapor",
        "vigour": "vigor",
        "waggon": "wagon",
        "vitamine": "vitamin",
        "cigaret": "cigarette",
        "by-product": "byproduct",
        "world-wide": "worldwide",
        "anemia": "anaemia",
        "cozy": "cosy",
        "distill": "distil",
        "endeavor": "endeavour",
        "fulfill": "fulfil",
        "glamor": "glamour",
        "fertilizer": "fertiliser",
        "centralize": "centralise",
        "civilize": "civilise",
        "dramatize": "dramatise",
        "energize": "energise",
        "mobilize": "mobilise",
        "modernization": "modernisation",
        "normalization": "normalisation",
        "polarize": "polarise",
        "publicize": "publicise",
        "realization": "realisation",
        "recognize": "recognise",
        "specialize": "specialise",
    }
    for word, variant in equivalents.items():
        for dialect in [uk, us]:
            if variant in dialect:
                dialect.setdefault(word, dialect[variant])
            elif word in dialect:
                dialect[variant] = dialect[word]
    return us, uk
