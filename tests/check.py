"""Run against a clean HTTP deployment at the supplied base URL."""

from pathlib import Path
import sys, json, re, os
from datetime import datetime, timezone
from time import monotonic
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
words = json.loads((root / "data/words.json").read_text())
audio = json.loads((root / "data/audio.json").read_text())
assert words.keys() == audio.keys()
assert len(words) == 7341
assert not {"reservior", "uptodate"} & words.keys()
assert all(w.get("ex") for w in words.values())
assert sum("en" in w for w in words.values()) == 5708
assert all(
    w["en"][0] in ("n.", "v.", "adj.", "adv.") and k not in w["en"][1].lower()
    for k, w in words.items()
    if "en" in w
)
assert sum("usage" in w for w in words.values()) == 230
assert all(
    key in words
    for key in dict(
        line.strip().split("\t")
        for line in (root / "data/uk.tsv").read_text().splitlines()
    )
)
pack_names = set()
for lang in ("gb", "us"):
    prev = {}
    for k in audio:
        v = words[k]
        assert k == v["w"].lower() and re.search("[一-龥]", v["zh"])
        assert not re.search(r"(?<![a-z])" + re.escape(k) + r"(?![a-z])", v["zh"], re.I)
        assert all(not re.search(r"[<>\[\]]", text) for text in v.get("phrase", []))
        if "pair" in v:
            assert words[v["pair"][0]]["pair"][0] == k
        if "ex" in v:
            en, zh, credit, *variant = v["ex"]
            target = variant[0] if variant else k
            assert not re.search(r"(?<![a-z])" + re.escape(target) + r"(?![a-z])", zh, re.I)
            assert re.fullmatch(r"[a-z]+(?:-[a-z]+)*|(?:[a-z]\.)+", target)
            assert len(re.findall(r"(?<!\w)" + re.escape(target) + r"(?!\w)", en, re.I)) == 1, (
                k,
                en,
            )
            assert re.search("[一-龥]", zh)
            if credit != "芽记单词原创例句":
                assert "tatoeba.org" in credit and len(re.findall("#[0-9]+", credit)) == 2
            if variant:
                assert ":" + target in v["forms"]
        for field in ("syn", "ant", "related"):
            assert all(item in words for item in v.get(field, []))
        pack, a, b = audio[k][lang]
        assert pack.startswith(lang) and a == prev.get(pack, 0) and a < b
        prev[pack] = b
        pack_names.add(pack + ".bin")
        with (root / "data" / (pack + ".bin")).open("rb") as f:
            f.seek(a)
            assert f.read(1) == b"\xff"
    assert all(
        (root / "data" / (p + ".bin")).stat().st_size == n for p, n in prev.items()
    )
for lang in ("gb", "us"):
    voice = json.loads((root / "data" / f"voice-{lang}.json").read_text())
    pack_names.add(voice["pack"])
    pack_names.update(voice["studio"]["packs"])
    pack_names.update(json.loads((root / "data" / f"lines-{lang}.json").read_text())["packs"])
retired = set(re.findall(r'"([^"]+\.bin)": \[', (root / "sw.js").read_text()))
assert {file.name for file in (root / "data").glob("*.bin")} == pack_names | retired
print("Data and audio offsets OK", len(words), len(audio) * 2, flush=True)
base = sys.argv[1]
browser = sys.argv[2] if len(sys.argv) > 2 else "chrome"
errors = []
compatibility_notices = []
with sync_playwright() as pw, TemporaryDirectory(prefix="yaji-check-") as profile:
    options = dict(locale="zh-CN", timezone_id="Asia/Shanghai",
                   viewport={"width": 1366, "height": 900})
    if browser == "chrome" and os.environ.get("YAJI_CHROMIUM"):
        ctx = pw.chromium.launch_persistent_context(
            profile, executable_path=os.environ["YAJI_CHROMIUM"],
            args=["--disable-gpu", "--disable-dev-shm-usage"], **options)
        version = "Chromium (isolated profile)"
    else:
        b = (pw.chromium.connect_over_cdp("http://localhost:29229")
             if browser == "chrome" else getattr(pw, browser).launch())
        ctx = b.new_context(**options)
        version = b.version
    page = ctx.new_page()
    page.set_default_timeout(15000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    def console(message):
        if message.type != "error":
            return
        # WebKit diagnoses Chromium's optional keyboard viewport hint on each load.
        # Preserve it in the result, while rejecting all other console errors.
        if (browser == "webkit" and message.text ==
                'Viewport argument key "interactive-widget" not recognized and ignored.'):
            compatibility_notices.append(message.text)
        else:
            errors.append(message.text)

    page.on("console", console)
    page.on(
        "response",
        lambda r: errors.append((r.status, r.url)) if r.status >= 400 else None,
    )
    page.add_init_script(
        """window.played=0; document.addEventListener('playing',()=>window.played++,true);
    const nativePlay=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){
      this.addEventListener('ended',()=>window.finished=true);
      this.addEventListener('playing',()=>window.played++);
      return nativePlay.call(this);
    }"""
    )

    def wait_until(expression, timeout=15000):
        # WebKit implements wait_for_function via eval, blocked by the site's CSP.
        deadline = monotonic() + timeout / 1000
        while not page.evaluate(expression):
            if monotonic() >= deadline:
                raise AssertionError(expression)
            page.wait_for_timeout(50)

    def click(a):
        if a.startswith("go "):
            if (page.locator(".lesson").is_visible()
                    and not page.locator(f'main [data-act="{a}"]:visible').count()):
                pause = page.locator('main .lesson .section button[data-act^="go "]').first
                click(pause.get_attribute("data-act"))
            if page.locator(".flowDock.isPocket").count():
                page.locator(".flowPocket").click()
        page.locator(f'[data-act="{a}"]:visible').first.click()
        if a.startswith("go "):
            page.locator(f'body[data-page="{a[3:]}"]').wait_for()
        elif a == "daily" or a.startswith("start "):
            page.locator('body[data-page="study"], dialog[open] [data-act^="replace "]').first.wait_for()
        elif a == "close":
            page.locator("dialog").wait_for(state="hidden")

    def has(t):
        assert t in page.locator("body").inner_text(), (
            t,
            page.locator("body").inner_text()[:500],
        )

    def state():
        return page.evaluate(
            """async()=>new Promise(resolve=>{
          const db=indexedDB.open('vocabulary-garden')
          db.onsuccess=()=>{const req=db.result.transaction('local').objectStore('local').get('progress')
          req.onsuccess=()=>{resolve(req.result);db.result.close()}}
        })"""
        )

    def load():
        page.goto(base)
        page.wait_for_selector(".hero")

    def item():
        a = state()["session"]
        return a["items"][a["index"]]

    def complete(m):
        click("start " + m)
        while state()["session"]:
            i = item()
            if i.get("choices"):
                if i["type"] == "definition":
                    assert len(set(i["choices"])) == 4
                    assert len({words[k]["en"][0] for k in i["choices"]}) == 1
                    has(words[i["k"]]["en"][1])
                click("choice " + str(i["choices"].index(i["k"])))
            elif i["type"] in ("card", "back"):
                click("reveal")
                click("grade 2")
                continue
            else:
                if i["type"] == "blank":
                    has("______")
                target = i["k"]
                if i["type"] == "blank" and len(words[target]["ex"]) == 4:
                    target = words[target]["ex"][3]
                page.fill("#spelling", target.upper())
                page.press("#spelling", "Enter")
            has("回答正确")
            click("advance")
        page.locator(".finish").wait_for()
        click("go practice")
        print(m, "OK", flush=True)

    load()
    assert state() is None
    print(
        browser,
        version,
        "home ms",
        round(page.evaluate("performance.now()")),
        flush=True,
    )
    if not base.startswith("file:"):
        wait_until("!!navigator.serviceWorker.controller", timeout=60000)
        page.evaluate(
            """async()=>{
          const {initial,record,day,schedule,dueList}=await import('./engine.js')
          const first=new Date(2026,1,28,23,59,59).getTime()
          const test=(v,m)=>{if(!v)throw Error(m)}
          const s=initial()
          record(s,'word',2,first)
          test(dueList(s,first).length===0,'early')
          test(dueList(s,first+1000)[0]==='word','midnight')
          record(s,'word',2,first+1000)
          test(s.cards.word.interval===6,'second')
          const next=schedule(s.cards.word,2,s.cards.word.due)
          test(next.interval>6,'increase')
          test(schedule(next,1,next.due).interval<next.interval,'shorten')
          const fail=schedule(next,0,next.due)
          test(fail.interval===0 && fail.due===next.due+600000,'relearn')
          test(schedule(next,'skip').due===null,'skip')
        }"""
        )
    click("settings")
    page.fill("[name=goal]", "5")
    page.select_option("[name=batch]", "5")
    page.select_option("[name=voice]", "offline")
    page.click("#settings button.primary")
    click("daily")
    click("star achieve")
    click("sound us achieve")
    wait_until("window.finished===true")
    click("sound gb achieve")
    wait_until("window.played>=2")
    click("reveal")
    has("达到")
    page.locator(".details summary").focus()
    page.keyboard.press("Space")
    assert page.locator(".details").evaluate("e => e.open")
    note = "搭配小记 <goal>\nachieve a goal"
    page.locator(".note summary").click()
    page.fill("[data-note]", note)
    click("grade 0")
    page.reload()
    page.wait_for_selector(".hero")
    has("继续学习")
    click("daily")
    has("improve")
    page.keyboard.press("Space")
    page.keyboard.press("2")
    click("grade skip")
    for _ in range(2):
        click("reveal")
        click("grade 2")
    page.locator(".finish").wait_for()
    d = state()
    assert (
        len(d["cards"]) == 5
        and d["cards"]["achieve"]["error"]
        and d["cards"]["opportunity"]["skipped"]
    )
    print("Learn, skip, sound, keyboard, reload OK", flush=True)
    page.clock.install(time=datetime.now(timezone.utc))
    page.clock.fast_forward(611000)
    click("go home")
    has("开始复习")
    click("daily")
    assert page.locator(".note").count() == 0
    assert page.locator(".pron").count() == 0
    page.fill("#spelling", "achieve")
    page.press("#spelling", "Enter")
    assert page.locator(".note span").text_content() == note
    click("advance")
    assert not state()["cards"]["achieve"]["error"]
    # Change the calendar without running a day's worth of animation timers.
    tomorrow = page.evaluate("Date.now()") + 86400000
    page.clock.set_system_time(datetime.fromtimestamp(tomorrow / 1000, timezone.utc))
    assert page.evaluate("Date.now()") >= tomorrow
    click("go home")
    has("开始复习")
    click("go practice")
    complete("review")
    complete("spell")
    click("settings")
    with page.expect_download() as saved:
        click("export")
    saved_state = json.loads(saved.value.path().read_text())
    assert saved_state == state()
    page.locator("#backup").set_input_files(
        {"name": "bad.json", "mimeType": "application/json", "buffer": b'{"version":1}'}
    )
    wait_until(
        "document.querySelector('#toast').textContent.includes('无效')"
    )
    assert saved_state == state()
    click("close")
    click("theme")
    click("settings")
    page.locator("#backup").set_input_files(
        {
            "name": "backup.json",
            "mimeType": "application/json",
            "buffer": json.dumps(saved_state).encode(),
        }
    )
    click("confirm")
    assert (
        state()["theme"] == saved_state["theme"]
        and state()["cards"] == saved_state["cards"]
    )
    print("Backup export, invalid rejection, restore OK", flush=True)
    click("search")
    page.fill("#query", "搭配小记")
    assert page.locator(".result").count() == 1
    assert state()["notes"] == {"achieve": note}
    page.fill("#query", "achieve")
    click("detail achieve")
    click("collect achieve")
    click("backList")
    click("close")
    click("go library")
    click("add")
    page.fill("textarea", "achieve\nmoon garden,月光花园")
    page.click("#add button")
    assert len(state()["custom"]) == 2
    click("list custom")
    click("detail moon garden")
    page.locator("dialog[open] .meaning", has_text="月光花园").wait_for(state="visible")
    click("close")
    click("setbook cet6")
    has("大学英语六级")
    click("switch")
    click("setbook cet4")
    click("go practice")
    for m in (
        "stars",
        "blank",
        "listen",
        "recall",
        "reverse",
        "random",
        "contrast",
        "definition",
        "stage",
    ):
        complete(m)
    click("start spell")
    page.fill("#spelling", "fragm")
    page.reload()
    page.wait_for_selector(".hero")
    click("daily")
    assert page.input_value("#spelling") == "fragm"
    click("unknown")
    wrong_state = state()
    page.reload()
    page.wait_for_selector(".hero")
    click("daily")
    has("正确拼写")
    assert state()["cards"] == wrong_state["cards"]
    click("advance")
    click("go practice")
    click("start errors")
    click("replace errors")
    click("reveal")
    click("grade 2")
    page.locator(".finish").wait_for()
    click("go stats")
    has("未来复习")
    click("theme")
    for w in (320, 390, 768, 1024, 1440):
        page.set_viewport_size({"width": w, "height": 844})
        for name in ("home", "library", "practice", "stats"):
            click("go " + name)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (
                w,
                name,
            )
    print("Library, custom, errors, statistics and width checks OK", flush=True)
    if not base.startswith("file:"):
        # A stale tab can queue two writes. The second one may have the right
        # revision number but must never overwrite another tab's saved session.
        other = ctx.new_page()
        other.goto(base)
        other.wait_for_selector(".hero")
        click("theme")
        expected = state()
        other.evaluate(
            """() => {
                document.querySelector('[data-act=theme]').click()
                document.querySelector('[data-act=theme]').click()
            }"""
        )
        other.wait_for_selector('[data-act="reload"]')
        other.close()
        assert state() == expected
        print("Stale tab queued writes rejected OK", flush=True)
    if browser == "chrome" and not base.startswith("file:"):
        click("settings")
        click("offline")
        wait_until(
            "document.querySelector('[data-act=offline]').innerText.includes('已就绪')",
            timeout=120000,
        )
        cached = page.evaluate(
            """async () => {
              const names = await caches.keys()
              const audio = names.find(name => name.includes(':audio-'))
              return (await (await caches.open(audio)).keys()).map(r=>r.url.split("/").pop())
            }"""
        )
        assert set(cached) == pack_names, (
            pack_names - set(cached),
            set(cached) - pack_names,
        )
        click("close")
        page.reload()
        page.wait_for_selector(".hero")
        click("settings")
        wait_until(
            "document.querySelector('[data-act=offline]').innerText.includes('已就绪')"
        )
        click("close")
        ctx.set_offline(True)
        page.reload()
        page.wait_for_selector(".hero")
        has("今日学习")
        assert len(state()["cards"]) > 5
        click("start listen")
        wait_until("window.played>=1")
        print("Offline reload and audio OK", flush=True)
    assert not errors, errors
    if compatibility_notices:
        print("COMPATIBILITY", compatibility_notices[0], len(compatibility_notices), "loads")
    ctx.close()
    if browser != "chrome":
        b.close()
    print("PASS", flush=True)
