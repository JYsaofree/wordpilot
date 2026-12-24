"""Build a self-contained copy for browsers with file:// IndexedDB support."""

import base64
import json
import mimetypes
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("font/woff2", ".woff2")
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]


def read(name):
    return (root / name).read_text()


def encoded(file):
    return base64.b64encode(file.read_bytes()).decode("ascii")


html = read("index.html")
html = re.sub(r"<link[^>]+(?:manifest|preload|apple-touch-icon)[^>]+>", "", html)
html = re.sub(
    r"<link[^>]+stylesheet[^>]+>",
    lambda m: "<style>" + read("style.css") + "</style>",
    html,
)
icons = (
    read("assets/icons.svg")
    .replace('id="', 'id="symbol-')
    .replace("<svg ", '<svg style="display:none" ')
)
html = html.replace("<body>", "<body>" + icons)
code = "\n".join(read(f + ".js") for f in ("engine", "storage", "sound", "app"))
code = re.sub(r"^import .*?from [^\n]+", "", code, flags=re.M | re.S)
# The web entry uses namespaces. The standalone bundle already inlines
# storage.js and never evaluates the web-only branch.
code = code.replace("guest.load()", "load()").replace("guest.save", "save").replace("guest.flushPending", "flushPending")
code = code.replace("./assets/icons.svg#", "#symbol-")
code = code.replace("fetch(", "readAsset(")
files = {f"./data/{f.name}": encoded(f) for f in (root / "data").glob("*")}
license_text = (
    read("SOURCES.md")
    + "\n\n"
    + "\n\n".join(
        f.name + "\n" + f.read_text() for f in (root / "licenses").glob("*.txt")
    )
)
code = code.replace(
    'href="./SOURCES.md"',
    'download="SOURCES.txt" href="data:text/plain;base64,'
    + base64.b64encode(license_text.encode()).decode()
    + '"',
)
code = code.replace("./assets/${m}.png", "${illustrations[m]}")
start = """
const dataFiles=DATA
const illustrations=IMAGES
async function readAsset(path) {
    const data = dataFiles[path]
    if (Uint8Array.fromBase64) return new Response(Uint8Array.fromBase64(data))
    const binary = atob(data)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return new Response(bytes)
}
"""
images = {
    n: f"./assets/{n}.png" for n in ("spell", "listen", "blank", "errors", "random")
}
start = start.replace("IMAGES", json.dumps(images)).replace("DATA", json.dumps(files))
html = re.sub(
    r"<script[^>]+app.js[^>]*></script>",
    lambda m: '<script type="module">' + start + code + "</script>",
    html,
)
for f in (root / "assets").iterdir():
    ref = "./assets/" + f.name
    if ref in html:
        mime = mimetypes.guess_type(f.name)[0]
        html = html.replace(ref, "data:" + mime + ";base64," + encoded(f))
assert "./assets/" not in html
Path(sys.argv[1]).write_text(html)
