"""Join Tatoeba direct links to attributed English and Mandarin sentences."""
import bz2


def lines(path):
    with bz2.open(path + ".tsv.bz2", "rt") as f:
        for line in f:
            yield line.rstrip("\n").split("\t")


pairs = list(lines("eng-cmn_links"))
enids = {a for a, b in pairs}
zhids = {b for a, b in pairs}


def read(lang, ids):
    result = {}
    for row in lines(lang + "_sentences_detailed"):
        if row[0] in ids and len(row) == 6 and row[3] not in (r"\N", ""):
            result[row[0]] = (row[2], row[3])
    return result


eng = read("eng", enids)
cmn = read("cmn", zhids)
print("pairs", len(pairs), "en", len(eng), "cmn", len(cmn))
with open("direct.txt", "w") as f:
    for a, b in pairs:
        if a in eng and b in cmn:
            print(
                eng[a][0],
                cmn[b][0],
                f"CC-BY 2.0 FR · tatoeba.org #{a} ({eng[a][1]}) & #{b} ({cmn[b][1]})",
                sep="\t",
                file=f,
            )
