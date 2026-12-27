"""Focused regressions for the Valley letter and its optional detour from study."""
import run as qa


def state(p):
    return p.evaluate("async () => (await import('./storage.js')).load()")


def act(p, action):
    p.locator(f'[data-act="{action}"]:visible').first.tap()


def sticky_letter(p):
    p.set_viewport_size({"width": 320, "height": 568})
    p.emulate_media(color_scheme="dark")
    act(p, "mail")
    act(p, "openLetter")
    p.locator('.fd-letterBody').wait_for()
    p.locator("dialog").evaluate("(d) => { d.scrollTop = d.scrollHeight }")
    title, close, dialog = [p.locator(q).bounding_box() for q in
                            (".fd-mail #title", ".fd-mail [data-act=close]", "dialog")]
    hit = p.evaluate("([x,y]) => document.elementFromPoint(x,y)?.closest('button')?.dataset.act",
                     [close["x"] + close["width"] / 2, close["y"] + close["height"] / 2])
    qa.check(dialog["y"] <= title["y"] < dialog["y"] + 50 and hit == "close"
             and close["height"] >= 44, f"320px letter title and 44px close remain reachable: {title}, {close}, {dialog}, hit={hit}")
    p.locator(".fd-mail .modalTitle [data-act=close]").tap()
    p.wait_for_selector("dialog", state="hidden")
    qa.check(p.evaluate("document.activeElement.dataset.act") == "mail", "Focus returns to envelope after scrolling and closing")


def detour(p):
    act(p, "daily")
    act(p, "reveal")
    p.keyboard.press("3")
    p.get_by_role("heading", name="improve", exact=True).wait_for()
    act(p, "go home")
    p.locator('.hero').wait_for()
    before = state(p)
    act(p, "mail")
    p.locator('.fd-postmark').wait_for()
    for i in range(3):
        word = p.locator(".fd-letter .pron button").first.get_attribute("data-act").split(" ", 2)[2]
        qa.check(word not in [item["k"] for item in before["session"]["items"]], f"Letter {i + 1} omits every word in active group")
        act(p, "openLetter")
        act(p, "nextLetter" if i < 2 else "close")
    p.reload()
    p.wait_for_selector(".hero")
    after = state(p)
    qa.check(all(after[k] == before[k] for k in ("cards", "days", "session")),
             "All three letters preserve scoring, review and session after reload")
    act(p, "daily")
    qa.check(p.locator(".flash h1").inner_text() == "improve", "Resumes at the same second word")


def custom(p):
    act(p, "go library")
    act(p, "setbook custom")
    qa.check(p.locator("[data-act=mail]").count() == 0, "Empty custom book has no envelope")
    act(p, "daily")
    p.locator("#add textarea").fill("moonberryglade," + "测试长释义需要按阅读顺序自然折行" * 15)
    p.locator("#add button").tap()
    p.wait_for_selector('[data-act="setbook custom"]:visible')
    act(p, "setbook custom")
    act(p, "mail")
    qa.check(p.locator(".fd-postmark").inner_text().endswith("1 / 1"), "One-word book generates one letter")
    act(p, "openLetter")
    p.locator('.fd-letterBody').wait_for()
    qa.check(p.locator(".fd-letterTools button").inner_text().strip() == "读完啦"
             and p.locator(".fd-letterBody").evaluate("(e)=>e.scrollWidth <= e.clientWidth"),
             "Single letter wraps its contents and has a direct exit")
    act(p, "close")
    act(p, "daily")
    p.locator('.flash').wait_for()
    act(p, "go home")
    act(p, "mail")
    qa.check(not p.locator("dialog[open]").count() and "先学完这一组" in p.locator("#toast").inner_text(),
             "Single word never leaks while active")


def interrupted_hold(p):
    button = p.locator(".greet")
    box = button.bounding_box()
    point = {"x": box["x"] + box["width"] / 2, "y": box["y"] + box["height"] / 2}
    cd = p.context.new_cdp_session(p)
    cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [point]})
    p.wait_for_selector('.yj-live[data-motion="pet"]', state="attached")
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    p.evaluate("window.dispatchEvent(new Event('focus'))")
    cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    qa.check(button.get_attribute("aria-expanded") == "false"
             and not p.locator(".yj-live[data-motion]").count(),
             "Releasing a suspended hold gives no greeting")
    button.tap()
    qa.check(button.get_attribute("aria-expanded") == "true"
             and p.locator(".yj-live").get_attribute("data-motion") == "wave",
             "First fresh tap after suspension greets once")


def motion(p):
    act(p, "greet")
    qa.check(p.locator(".fd-fly").evaluate("(e) => e.getAnimations().some(a=>a.id==='hop')"),
             "Greeting animates the butterfly")
    p.emulate_media(reduced_motion="reduce")
    p.locator(".yj-live[data-motion]").wait_for(state="detached", timeout=500)
    qa.check(not p.locator(".fd-fly").evaluate("(e) => e.getAnimations().some(a=>a.id==='hop')"),
             "Turning off motion clears butterfly and bunny immediately")

    p.emulate_media(reduced_motion="no-preference")
    box = p.locator(".greet").bounding_box()
    cd = p.context.new_cdp_session(p)
    cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{
        "x": box["x"] + box["width"] / 2, "y": box["y"] + box["height"] * .42
    }]})
    p.wait_for_selector('.yj-live[data-motion="pet"]', state="attached")
    p.emulate_media(reduced_motion="reduce")
    p.locator(".yj-live[data-motion]").wait_for(state="detached", timeout=500)
    cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    qa.check(p.locator(".greet").get_attribute("aria-expanded") == "false",
             "Motion change cancels a held gesture through release")
    act(p, "greet")
    qa.check(p.locator(".greet").get_attribute("aria-expanded") == "true"
             and not p.locator(".yj-live[data-motion]").count(),
             "Next reduced-motion tap gives static feedback")


def run():
    for test in (sticky_letter, detour, custom, interrupted_hold, motion):
        p = qa.init(True)
        try:
            p.wait_for_selector(".hero")
            test(p)
        finally:
            p.context.close()
    assert not qa.errors, qa.errors


if __name__ == "__main__":
    qa.run = run
    qa.main()
