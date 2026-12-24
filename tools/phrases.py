"""Render deduplicated, content-addressed sentence fallback packs locally."""

import hashlib
import json
from pathlib import Path
import subprocess
import sys

output = Path(sys.argv[1])
output.mkdir(parents=True, exist_ok=True)
words = json.loads(
    (Path(__file__).resolve().parents[1] / "data/words.json").read_text()
)
count = len({e["ex"][0] for e in words.values() if e.get("ex")})
for accent, voice in [("us", "en-us"), ("gb", "en-gb")]:
    slices = {}
    packs = {}
    pending = {}
    data = bytearray()
    for word, entry in words.items():
        if not entry.get("ex"):
            continue
        phrase = entry["ex"][0]
        if phrase in slices:
            continue
        wav = subprocess.run(
            ["espeak-ng", "-v", voice, "-s", "150", "--stdout", "--stdin"],
            input=phrase.encode(),
            capture_output=True,
            check=True,
        ).stdout
        mp3 = subprocess.run(
            ["lame", "--silent", "-m", "m", "-b", "16", "--resample", "16", "-", "-"],
            input=wav,
            capture_output=True,
            check=True,
        ).stdout
        assert len(mp3) > 500
        slices[phrase] = [len(data), len(data) + len(mp3)]
        pending[phrase] = slices[phrase]
        data.extend(mp3)
        if len(data) >= 650000 or len(slices) == count:
            name = (
                "line-" + accent + "-" + hashlib.sha256(data).hexdigest()[:16] + ".bin"
            )
            (output / name).write_bytes(data)
            for clip in pending.values():
                clip.append(name)
            packs[name] = len(data)
            data.clear()
            pending.clear()
            print(accent, len(slices), flush=True)
    index = {k: slices[v["ex"][0]] for k, v in words.items() if v.get("ex")}
    (output / ("lines-" + accent + ".json")).write_text(
        json.dumps({"packs": packs, "clips": index}, separators=(",", ":")) + "\n"
    )
