"""Bundle short eSpeak NG utterances as indexed MP3 ranges."""

from pathlib import Path
import json
import subprocess
import lameenc

data = Path(__file__).resolve().parents[1] / "data"
words = json.loads((data / "words.json").read_text())
index = {}
for locale in ("us", "gb"):
    for number, key in enumerate(words):
        pack = locale + str(number // 250)
        if number % 250 == 0:
            output = bytearray()
        wav = subprocess.check_output(
            [
                "espeak-ng",
                "-v",
                "en-" + locale,
                "-s",
                "138",
                "-z",
                "--stdout",
                words[key]["w"],
            ]
        )
        assert wav[36:40] == b"data" and len(wav) > 500
        encoder = lameenc.Encoder()
        encoder.set_in_sample_rate(22050)
        encoder.set_channels(1)
        encoder.set_bit_rate(24)
        encoder.set_quality(4)
        start = len(output)
        output.extend(encoder.encode(wav[44:]))
        output.extend(encoder.flush())
        index.setdefault(key, {})[locale] = [pack, start, len(output)]
        if number % 250 == 249 or number == len(words) - 1:
            (data / (pack + ".bin")).write_bytes(output)
(data / "audio.json").write_text(json.dumps(index, separators=(",", ":")))
