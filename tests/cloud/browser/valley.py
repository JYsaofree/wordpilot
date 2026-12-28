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


def hold(p):
    control = p.locator(".courier")
    box = control.bounding_box()
    point = {"x": box["x"] + box["width"] / 2, "y": box["y"] + box["height"] / 2}
    cd = p.context.new_cdp_session(p)
    cd.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [point]})
    control.locator("..").locator(".fingerDown").wait_for(state="attached")
    return cd, point


def interrupted_hold(p):
    cd, _ = hold(p)
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    p.evaluate("window.dispatchEvent(new Event('focus'))")
    cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    plane = p.locator(".courier .airPost")
    qa.check(not plane.evaluate("e => e.getAnimations().length")
             and not p.locator(".courier.fingerDown,.wake,.flying").count(),
             "Releasing a suspended hold does not launch the plane")
    act(p, "greet")
    qa.check(plane.evaluate("e => e.getAnimations().length === 1"),
             "First fresh tap after suspension launches exactly once")


def motion(p):
    act(p, "greet")
    qa.check(p.locator(".stitched").evaluate("e => e.getAnimations().some(a=>a instanceof Animation && !a.animationName)"),
             "Launch animates the flight path")
    p.emulate_media(reduced_motion="reduce")
    p.wait_for_selector('html[data-life=quiet]')
    qa.check(not p.locator(".courier").evaluate("e => e.getAnimations({subtree:true}).length"),
             "Turning off motion clears the plane and its trail immediately")
    p.emulate_media(reduced_motion="no-preference")
    p.wait_for_selector('html[data-life=full]')
    cd, _ = hold(p)
    p.emulate_media(reduced_motion="reduce")
    p.wait_for_selector('html[data-life=quiet]')
    cd.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    qa.check(not p.locator(".loopLine.marked,.courier.fingerDown").count(),
             "Motion change cancels a held gesture through release")
    act(p, "greet")
    qa.check(p.locator(".courier .loopLine.marked").count() == 1
             and not p.locator(".courier").evaluate("e => e.getAnimations({subtree:true}).length"),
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
