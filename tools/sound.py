"""Rebuild MP3 ranges. The shipped audio index also defines stable pack membership."""

from collections import defaultdict
from pathlib import Path
import json
import subprocess
import lameenc

data = Path(__file__).resolve().parents[1] / "data"
words = json.loads((data / "words.json").read_text())
manifest = data / "audio.json"


def pronounce(word, locale):
    wav = subprocess.check_output(
        ["espeak-ng", "-v", "en-" + locale, "-s", "138", "-z", "--stdout", word]
    )
    assert wav[36:40] == b"data" and len(wav) > 500
    encoder = lameenc.Encoder()
    encoder.set_in_sample_rate(22050)
    encoder.set_channels(1)
    encoder.set_bit_rate(24)
    encoder.set_quality(4)
    return encoder.encode(wav[44:]) + encoder.flush()


def layout():
    # Keep existing filenames and order so a new deck cannot reshuffle
    # previously downloaded recordings. Rename packs that lose entries.
    old = json.loads(manifest.read_text()) if manifest.exists() else {}
    groups = defaultdict(list)
    for key, entry in old.items():
        groups[entry["us"][0][2:]].append(key)
    for suffix, members in groups.items():
        kept = [key for key in members if key in words]
        if kept:
            yield suffix if kept == members else suffix + "b", kept
    added = [key for key in words if key not in old]
    for start in range(0, len(added), 250):
        yield str(len(groups) + start // 250), added[start : start + 250]


index = {}
for suffix, keys in layout():
    for locale in ("us", "gb"):
        pack = locale + suffix
        output = bytearray()
        for key in keys:
            start = len(output)
            output.extend(pronounce(words[key]["w"], locale))
            index.setdefault(key, {})[locale] = [pack, start, len(output)]
        (data / (pack + ".bin")).write_bytes(output)
assert index.keys() == words.keys()
manifest.write_text(json.dumps(index, separators=(",", ":")))
