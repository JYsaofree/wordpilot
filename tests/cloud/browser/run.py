# Local browser regression. Uses synthetic addresses against the local-only fake Auth service.
from pathlib import Path
import subprocess, os, re
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout
from time import monotonic
from urllib.request import Request, urlopen
import secrets, sys, json

base = "http://127.0.0.1:8571/wordpilot/yaji/"
errors = []
who = "leaf"+secrets.token_hex(6)
secret=secrets.token_hex(10)
started = monotonic()


def observe(event):
    if os.environ.get("YAJI_OBSERVE"):
        print(f"OBS {monotonic()-started:.3f}s {event}", flush=True)


def seed_original(handle, password, **fields):
    # Use a fresh loopback connection independent of the page's lifetime
    # and the browser request pool's idle keep-alive sockets.
    data = json.dumps(dict(handle=handle, secret=password, **fields)).encode()
    request = Request("http://127.0.0.1:8571/seed-original", data,
                      headers={"Content-Type": "application/json"})
    observe("seed start")
    with urlopen(request, timeout=10) as response:
        assert response.status == 200 and json.load(response) == {}
    observe("seed committed")


def check(a, descr):
    if not a:
        raise AssertionError(descr)
    print("PASS", descr, flush=True)


def init(mobile=False):
    c = browser.new_context(
        viewport=(
            {"width": 390, "height": 844} if mobile else {"width": 1360, "height": 850}
        ),
        locale="zh-CN",
        is_mobile=mobile,
        has_touch=mobile,
    )
    p = c.new_page()
    p.set_default_timeout(15000)
    p.on("pageerror", lambda event: errors.append(str(event)[:140]))
    p.on(
        "request",
        lambda r: (
            errors.append("unexpected external network")
            if not r.url.startswith(("http://127.0.0.1:8571/", "blob:", "data:"))
            else None
        ),
    )
    p.on("dialog", lambda d: d.accept())
    if os.environ.get("YAJI_OBSERVE"):
        device = "phone" if mobile else "desktop"
        p.on("response", lambda r: observe(f"{device} {r.url.split('/')[-1]} {r.status}")
             if "/rest/v1/rpc/yaji_" in r.url else None)
        p.on("console", lambda m: observe(device + " " + m.text) if m.text.startswith("panel ") else None)
        p.add_init_script("""(() => {
            let last
            new MutationObserver(() => {
                const panel = document.querySelector('dialog[open] #syncPanel')
                const state = [
                    document.querySelector('.accountBadge')?.dataset.status,
                    panel?.getAttribute('aria-busy'),
                    ...['sync','mine','theirs','logout'].map(key => {
                        const b = panel?.querySelector('[data-cloud='+key+']')
                        return b ? key + (b.disabled ? '-busy' : '') : '-'
                    })
                ].join(' ')
                if (state !== last) console.log('panel ' + (last = state))
            }).observe(document, {childList:true, subtree:true, attributes:true,
                                  attributeFilter:['data-status','aria-busy','disabled','open']})
        })()""")
    p.goto(base)
    home(p)
    return p


def home(p):
    p.wait_for_selector("header [data-act=settings]")


def act(p, k, touch=False):
    button = p.locator('[data-act="' + k + '"]:visible').first
    if k.startswith("go ") and p.locator(".flowDock.isPocket").count():
        if button.locator("xpath=ancestor::nav").count():
            p.locator(".flowPocket").click()
    (button.tap if touch else button.click)()


def cloud(p, k):
    observe("click " + k)
    p.locator('[data-cloud="' + k + '"]:visible').first.click()


def panel(p):
    act(p, "settings")
    act(p, "cloud")
    p.wait_for_selector("#syncPanel")


def getstate(p):
    return " ".join(p.locator("#syncPanel").inner_text().split())


def login(p, username):
    seed_original(username, secret)
    panel(p)
    p.fill("[name=username]", username)
    p.fill("[name=password]", secret)
    with p.expect_navigation(wait_until="domcontentloaded"):
        p.click("#yajiLogin button")
    home(p)
    panel(p)
    check(username in getstate(p), "Account profile opened through locally simulated Auth")


def synced(p):
    p.locator("#syncPanel [role=status]", has_text=re.compile("已同步|已载入最新进度")).wait_for()


def one(p):
    act(p, "daily")
    act(p, "reveal")
    act(p, "grade 2")
    p.reload(wait_until="domcontentloaded")
    home(p)


def export(p):
    act(p, "settings")
    with p.expect_download() as dl:
        act(p, "export")
    act(p, "close")
    return json.load(open(dl.value.path()))


def run():
    global p
    p = init()
    one(p)
    before = export(p)
    check(
        len(before["cards"]) == 1 and before["session"]["index"] == 1,
        "Guest grade & immediate reload",
    )
    panel(p)
    check("游客" in getstate(p), "Explicit guest onboarding")
    act(p, "close")
    login(p, who)
    check("0 个已学词" in getstate(p), "Empty cloud has not imported the guest")
    check("设置恢复码" in getstate(p) and "云端还没有学习记录" in getstate(p), "Existing account can create a recovery code and sees an empty-cloud indicator")
    cloud(p, "preview")
    p.wait_for_selector("[data-cloud=import]", state="visible")
    check("1 个已学词" in getstate(p), "Guest preview before consent")
    cloud(p, "import")
    synced(p)
    check("1 个已学词" in getstate(p), "Guest copy after consent")
    cloud(p, "snap")
    p.locator("#syncPanel", has_text="快照已保存").wait_for()
    cloud(p, "history")
    with p.expect_download() as dl:
        p.locator("[data-cloud^=file]").first.click()
    snapshot = json.load(open(dl.value.path()))
    check(
        snapshot["cards"] == before["cards"]
        and snapshot["session"] == before["session"],
        "Snapshot download with correct study + session",
    )
    cloud(p, "back")
    act(p, "close")
    desk = p
    p = init(True)
    login(p, who)
    check(
        p.evaluate(
            "()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth"
        ),
        "Mobile viewport 390 px no overflow",
    )
    act(p, "close")
    after = export(p)
    check(
        after["session"] == before["session"] and after["cards"] == before["cards"],
        "Second isolated browser profile receives unfinished lesson",
    )
    p.evaluate("()=>navigator.serviceWorker.ready.then(()=>true)")
    p.reload(wait_until="domcontentloaded")
    home(p)
    check(
        p.evaluate("()=>!!navigator.serviceWorker.controller"),
        "Offline app shell controls the page",
    )
    p.context.set_offline(True)
    p.reload(wait_until="domcontentloaded")
    home(p)
    act(p, "daily")
    # Aim at the left of reveal, then explicitly move to the middle rating.
    p.locator('[data-act=reveal]').click(position={"x": 30, "y": 20})
    act(p, "grade 1")
    p.reload(wait_until="domcontentloaded")
    home(p)
    check(
        len(export(p)["cards"]) == 2,
        "Offline reload, continue study, grade, immediate reload",
    )
    desk.request.get("http://127.0.0.1:8571/simulate-loss")
    with p.expect_response(lambda r: r.url.endswith("yaji_push") and r.status == 503):
        p.context.set_offline(False)
    p.locator('.accountBadge[data-status="待重试"]').wait_for()
    panel(p)
    check("同步未完成" in getstate(p), "A failed response keeps the user informed")
    act(p, "close")
    act(p, "daily")
    act(p, "reveal")
    act(p, "grade 0")
    p.reload(wait_until="domcontentloaded")
    home(p)
    panel(p)
    cloud(p, "sync")
    synced(p)
    act(p, "close")
    after = export(p)
    check(
        len(after["cards"]) == 3
        and sum(d["answers"] for d in after["days"].values()) == 3,
        "Lost response, more learning, exactly three answers",
    )
    mobile = p
    p = desk
    panel(p)
    cloud(p, "sync")
    synced(p)
    act(p, "close")
    latest = export(p)
    check(
        latest["cards"] == after["cards"]
        and latest["session"] == after["session"]
        and latest["days"] == after["days"],
        "Desktop receives all three answers and latest question",
    )

    def change_goal(q, n):
        act(q, "settings")
        q.fill("input[name=goal]", str(n))
        q.click("#settings button.primary")

    mobile.context.set_offline(True)
    change_goal(mobile, 43)
    change_goal(desk, 32)
    panel(desk)
    cloud(desk, "sync")
    synced(desk)
    act(desk, "close")
    panel(mobile)
    observe("reconnect after phone=43 desktop=32")
    mobile.context.set_offline(False)
    # Exercise both paths. An automatic pull may replace the sync control
    # between resolving the locator and dispatching the manual click.
    if not os.environ.get("YAJI_AUTO_CONFLICT"):
        try:
            mobile.locator('[data-cloud=sync]').click(timeout=1500)
            observe("manual sync dispatched")
        except PlaywrightTimeout:
            if not mobile.locator('[data-cloud=mine]').is_visible():
                raise
            observe("automatic conflict won the click race")
    mobile.wait_for_selector("[data-cloud=mine]")
    values = mobile.locator(".versions .choiceText").all_inner_texts()
    observe(f"conflict local/remote {values}")
    assert values == ["43", "32"]
    check(
        "43" in getstate(mobile) and "32" in getstate(mobile),
        "Both offline and desktop goals shown on collision",
    )
    cloud(mobile, "theirs")
    synced(mobile)
    act(mobile, "close")
    check(export(mobile)["goal"] == 32, "Explicit selection keeps the desired setting")
    assert export(desk)["goal"] == 32
    observe("both devices selected 32")
    extra = desk.context.new_page()
    extra.set_default_timeout(15000)
    extra.goto(base)
    home(extra)
    panel(extra)
    check(
        "游客记录" in getstate(extra) and who not in getstate(extra),
        "A second tab cannot write to the locked profile",
    )
    extra.close()
    panel(p)
    with p.expect_navigation(wait_until="domcontentloaded"):
        cloud(p, "logout")
    home(p)
    check(export(p) == before, "Sign-out returns to unchanged guest")
    login(p, "test"+secrets.token_hex(6))
    check(
        who not in getstate(p) and "0 个已学词" in getstate(p),
        "New identity on the same device cannot see previous account",
    )
    act(p, "close")
    check(not export(p)["cards"], "Second account export is empty")
    change_goal(p, 51)
    act(p, "account")
    cloud(p, "sync")
    synced(p)
    with p.expect_navigation(wait_until="domcontentloaded"):
        cloud(p, "logout")
    home(p)
    login(p, who)
    act(p, "close")
    a = export(p)
    check(
        a["goal"] == 32 and a["cards"] == latest["cards"],
        "Original profile reopens with its own progress",
    )
    check(
        all(
            token not in json.dumps([a, snapshot])
            for token in [
                "access_token",
                "refresh_token",
                "password",
                "local-",
                "@example.invalid",
            ]
        ),
        "Exports and cloud snapshot contain study data only",
    )
    p.context.set_offline(True)
    act(p, "daily")
    act(p, "reveal")
    act(p, "grade 2")
    with p.expect_response(lambda r: r.url.endswith("yaji_push") and r.status == 200):
        p.context.set_offline(False)
    p.wait_for_selector('.accountBadge[data-status="待载入"]')
    check(
        p.locator(".flash").count() == 1,
        "Reconnect uploads during a lesson without replacing the card",
    )
    panel(mobile)
    cloud(mobile, "sync")
    synced(mobile)
    act(mobile, "close")
    check(
        sum(d["answers"] for d in export(mobile)["days"].values()) == 4,
        "Other device receives the fourth grade automatically uploaded mid-lesson",
    )
    check(
        p.evaluate(
            r"""async()=>{for(const name of await caches.keys())for(const r of await (await caches.open(name)).keys())if(/auth\/v1|rest\/v1/.test(r.url))return false;return true}"""
        ),
        "No Auth or RPC responses in service worker caches",
    )
    p.context.set_offline(True)
    p.reload(wait_until="domcontentloaded")
    home(p)
    act(p, "account")
    with p.expect_navigation(wait_until="domcontentloaded"):
        cloud(p, "logout")
    home(p)
    check(export(p) == before, "Offline sign-out returns to original guest data")
    check(not errors, "No unexpected requests or page errors")


def main():
    if len(sys.argv) != 2:
        sys.exit("python tests/cloud/browser/run.py dist/yaji")
    site = Path(sys.argv[1]).resolve()
    server = subprocess.Popen(
        ["node", str(Path(__file__).with_name("server.mjs")), str(site)],
        stdout=subprocess.PIPE,
        text=True,
    )
    try:
        if "QA only ready" not in server.stdout.readline():
            raise RuntimeError("Local server is not ready. Check port 8571.")
        with sync_playwright() as pw:
            global browser
            browser = pw.chromium.launch(
                executable_path=os.environ.get("YAJI_CHROMIUM") or None,
                headless=True,
                args=["--disable-dev-shm-usage", "--disable-gpu"],
            )
            try:
                run()
            finally:
                browser.close()
    finally:
        server.terminate()
        try:
            server.wait(5)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait()


if __name__ == "__main__":
    main()
