"""Subset the Simplified Chinese face from Ubuntu fonts-noto-cjk."""

from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
ui = (
    "".join(p.read_text() for p in root.glob("*.js"))
    + "".join(p.read_text() for p in (root / "cloud").glob("*.mjs"))
    + (root / "index.html").read_text()
)
for weight, text in [
    ("Bold", ui),
    ("Regular", ui + (root / "data/words.json").read_text()),
]:
    font = TTFont(
        "/usr/share/fonts/opentype/noto/NotoSansCJK-" + weight + ".ttc", fontNumber=2
    )
    part = subset.Subsetter()
    part.populate(text="".join(set(c for c in text if ord(c) > 255)))
    part.subset(font)
    for rec in font["name"].names:
        if rec.nameID in [1, 4, 6]:
            rec.string = ("BudSC" + weight).encode(rec.getEncoding())
    font.flavor = "woff2"
    font.save(root / "assets" / ("bud" + weight + ".woff2"))
