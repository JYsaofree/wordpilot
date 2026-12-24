"""Build the optional speech sampler with Kokoro, ONNX Runtime and LAME.

Use Python with kokoro-onnx 0.4.9 and run from the checkout with paths to
kokoro-v1.0.int8.onnx and voices-v1.0.bin. Only public dictionary text enters
this local batch. No browser ever downloads the model.
"""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import wave
from io import BytesIO

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as ort


def clip(model, phrase, voice, language):
    samples, rate = model.create(phrase, voice, speed=0.95, lang=language)
    if (
        not len(samples)
        or not np.isfinite(samples).all()
        or np.max(np.abs(samples)) < 0.001
    ):
        raise ValueError(f"No audible output for {phrase!r}")
    peak = np.max(np.abs(samples))
    pcm = (samples * min(1.8, 0.86 / peak) * 32767).astype("<i2")
    source = BytesIO()
    with wave.open(source, "wb") as wav:
        wav.setparams((1, 2, rate, len(pcm), "NONE", ""))
        wav.writeframes(pcm.tobytes())
    return subprocess.run(
        ["lame", "--silent", "-m", "m", "-b", "40", "-", "-"],
        input=source.getvalue(),
        capture_output=True,
        check=True,
    ).stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model")
    parser.add_argument("voices")
    parser.add_argument("output", type=Path)
    parser.add_argument("--cache", type=Path, required=True)
    parser.add_argument("--accent", choices=("gb", "us"), required=True)
    parser.add_argument("--word-count", type=int, default=46)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    args.cache.mkdir(parents=True, exist_ok=True)
    root = Path(__file__).resolve().parents[1]
    words = json.loads((root / "data/words.json").read_text())
    # First lessons and frequent pronunciation contrasts. Read homographs in
    # context with example audio. Keep the existing word clip for homographs.
    priority = (
        "strength",
        "opportunity",
        "research",
        "comfortable",
        "vegetable",
        "though",
        "thought",
        "through",
        "quiet",
        "quite",
        "schedule",
        "either",
        "focus",
        "learn",
        "learned",
        "has",
        "the",
        "of",
        "a",
        "to",
    )
    keys = list(dict.fromkeys([*list(words)[: args.word_count], *priority]))
    keys = [k for k in keys if k in words]
    homographs = {
        "read",
        "record",
        "lead",
        "live",
        "wind",
        "close",
        "use",
        "does",
        "minute",
    }
    clips = {f"w:{k}": words[k]["w"] for k in keys if k not in homographs}
    for k in [
        *keys[:25],
        "to",
        "strength",
        "record",
        "participant",
        "learned",
        "schedule",
    ]:
        if k in words and (ex := words[k].get("ex")):
            clips[f"s:{k}"] = ex[0]

    language, voice = (
        ("en-gb", "bf_emma") if args.accent == "gb" else ("en-us", "af_heart")
    )
    options = ort.SessionOptions()
    options.intra_op_num_threads = 1
    options.inter_op_num_threads = 1
    session = ort.InferenceSession(
        args.model, sess_options=options, providers=["CPUExecutionProvider"]
    )
    model = Kokoro.from_session(session, args.voices)
    pack = bytearray()
    index = {}
    for key, phrase in clips.items():
        cached = args.cache / (
            hashlib.sha256(f"{voice}:0.95:{phrase}".encode()).hexdigest() + ".mp3"
        )
        if not cached.exists():
            cached.write_bytes(clip(model, phrase, voice, language))
        data = cached.read_bytes()
        index[key] = [len(pack), len(pack) + len(data), phrase]
        pack.extend(data)
        print(args.accent, key, len(data), flush=True)
    filename = (
        "voice-" + args.accent + "-" + hashlib.sha256(pack).hexdigest()[:16] + ".bin"
    )
    (args.output / filename).write_bytes(pack)
    (args.output / f"voice-{args.accent}.json").write_text(
        json.dumps(
            {"pack": filename, "bytes": len(pack), "clips": index},
            ensure_ascii=False,
            separators=(",", ":"),
        )
        + "\n"
    )


if __name__ == "__main__":
    main()
