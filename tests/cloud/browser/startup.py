"""Exercise the Pages build with slow, damaged and disconnected vocabulary requests.

Run from the checkout: python3 tests/cloud/browser/startup.py dist/yaji
"""
import json
import os
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        path = urlsplit(self.path).path
        if self.server.hold and path in ("/data/words.json", "/data/uk.tsv"):
            if not self.server.release.wait(25):
                return self.send_error(503)
        if path in self.server.damage:
            body = self.server.damage[path]
            if body is None:
                return self.send_error(404)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        try:
            return super().do_GET()
        except (BrokenPipeError, ConnectionResetError):
            pass


def action(page, name):
    page.locator(f'[data-act="{name}"]:visible').first.click()


def read_state(page):
    return page.evaluate("async()=> (await import('./storage.js?v=37recall3')).load()")


def ready(page):
    page.evaluate("""()=>Promise.race([
        navigator.serviceWorker.ready,
        new Promise((_,reject)=>setTimeout(()=>reject(Error('Offline installation timed out')),18000))
    ]).then(()=>true)""")


def state_fixture(page, key):
    page.evaluate("""async key=>{
      const {initial, record} = await import('./engine.js?v=37recall3')
      const {load, save} = await import('./storage.js?v=37recall3')
      await load()
      const state = initial()
      record(state,key,1)
      state.notes[key] = '恢复原词与草稿'
      state.stars.push(key)
      state.session = {mode:'spell',book:'cet4',items:[{k:key,type:'spell'}],index:0,results:[],draft:'sav'}
      await new Promise((resolve,reject)=>save(state,reject,resolve))
    }""", key)


site = Path(sys.argv[1]).resolve()
assert (site / "data/starter.json").is_file(), "Build the Pages bundle first"
starter = json.loads((site / "data/starter.json").read_text())
sample = {row[0] for row in starter["sample"]}
key = next(row[0] for row in starter["heads"][2000:] if row[0] not in sample)
chunk = next(i for i, row in enumerate(starter["heads"]) if row[0] == key) // starter["chunkSize"]
server = ThreadingHTTPServer(("127.0.0.1", 0), lambda *a: Handler(*a, directory=site))
server.damage = {}
server.hold = False
server.release = threading.Event()
threading.Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("YAJI_CHROMIUM"))
        def page():
            context = browser.new_context(viewport={"width": 320, "height": 568}, reduced_motion="reduce")
            p = context.new_page()
            p.set_default_timeout(8000)
            return p

        # A new visitor can grade without either full data file or an active worker.
        p = page()
        server.hold = True
        p.goto(url, wait_until="domcontentloaded")
        action(p, "daily")
        p.locator('.flash h1:text-is("achieve")').wait_for()
        action(p, "reveal")
        action(p, "grade 2")
        p.locator('.flash h1:text-is("improve")').wait_for()
        assert read_state(p)["session"]["results"] == [2]
        assert not p.evaluate("!!navigator.serviceWorker.controller")
        p.context.set_offline(True)
        assert read_state(p)["session"]["index"] == 1
        p.context.set_offline(False)
        server.release.set()
        ready(p)
        p.context.set_offline(True)
        p.reload(wait_until="domcontentloaded")
        action(p, "daily")
        p.locator('.flash h1:text-is("improve")').wait_for()
        assert read_state(p)["session"]["results"] == [2]
        p.context.close()
        print("PASS hold full files, first-word grade, disconnect, install, offline refresh and resume")

        # A retry only needs the missed entries in the just-completed batch.
        server.release.clear()
        p = page()
        p.goto(url, wait_until="domcontentloaded")
        action(p, "daily")
        p.locator('.flash h1:text-is("achieve")').wait_for()
        items = read_state(p)["session"]["items"]
        for i, item in enumerate(items):
            p.locator(".flash h1", has_text=item["k"]).wait_for()
            action(p, "reveal")
            action(p, "grade 2" if i else "grade 0")
        action(p, "retry")
        p.locator("#spelling").wait_for()
        retry = read_state(p)["session"]
        assert retry["mode"] == "retry"
        assert [item["k"] for item in retry["items"]] == ["achieve"]
        assert not p.evaluate("!!navigator.serviceWorker.controller")
        server.release.set()
        p.context.close()
        print("PASS retry missed first-batch words while full dictionary is held")

        # Missing or damaged shortcuts fall back without drawing a partial queue.
        server.hold = False
        for damaged in (None, b'{"heads": []}'):
            p = page()
            server.damage = {"/data/starter.json": damaged}
            p.goto(url, wait_until="domcontentloaded")
            action(p, "daily")
            p.locator('.flash h1:text-is("achieve")').wait_for()
            ready(p)
            p.context.set_offline(True)
            p.reload(wait_until="domcontentloaded")
            action(p, "daily")
            p.locator('.flash h1:text-is("achieve")').wait_for()
            p.context.close()
        server.damage = {}
        print("PASS missing and damaged starter preserve word order and install for offline resume")

        # Seed genuine progress before a first visit to the new app, with the
        # complete dictionary still held. The old choice and draft must survive.
        p = page()
        p.route("**/fixture.html", lambda route: route.fulfill(content_type="text/html", body="<!doctype html>"))
        p.goto(url + "fixture.html")
        state_fixture(p, key)
        original = read_state(p)
        server.release.clear()
        server.hold = True
        p.goto(url, wait_until="domcontentloaded")
        action(p, "daily")
        p.locator("#spelling").wait_for()
        assert p.locator("#spelling").input_value() == "sav"
        assert read_state(p) == original
        action(p, "unknown")
        p.locator(".flash h1", has_text=key).wait_for()
        server.release.set()
        p.context.close()
        print("PASS restore off-starter word, spelling draft and saved state before full data finishes")

        server.hold = False
        p = page()
        p.route("**/fixture.html", lambda route: route.fulfill(content_type="text/html", body="<!doctype html>"))
        p.goto(url + "fixture.html")
        state_fixture(p, key)
        original = read_state(p)
        server.damage = {f"/data/cards-{chunk}.json": b"[]"}
        p.goto(url, wait_until="domcontentloaded")
        action(p, "daily")
        assert p.locator("#spelling").input_value() == "sav"
        assert read_state(p) == original
        p.context.close()
        print("PASS damaged detail chunk falls back with the original state and draft")

        server.damage = {}
        p = page()
        interrupted = []
        def abort_once(route):
            interrupted.append(route.request.url)
            route.abort("connectionreset")
        p.route("**/data/words.json?v=34yaji1", abort_once, times=1)
        p.goto(url, wait_until="domcontentloaded")
        action(p, "daily")
        p.locator('.flash h1:text-is("achieve")').wait_for()
        ready(p)
        assert len(interrupted) == 1
        p.context.set_offline(True)
        p.reload(wait_until="domcontentloaded")
        action(p, "daily")
        p.locator('.flash h1:text-is("achieve")').wait_for()
        p.context.close()
        browser.close()
        print("PASS interrupted first dictionary request recovers and enables offline resume")
finally:
    server.release.set()
    server.shutdown()
    server.server_close()
