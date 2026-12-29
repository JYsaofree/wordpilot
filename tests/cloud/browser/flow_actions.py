"""Focused interaction checks using actual mouse/keyboard input in three engines."""
import os
import sys

from playwright.sync_api import sync_playwright


def action(p, name):
    if name.startswith("go ") and p.locator(".flowDock.isPocket").count():
        p.locator(".flowPocket").click()
    p.locator(f'[data-act="{name}"]:visible').first.click()
    if name.startswith("go "):
        p.locator(f'body[data-page="{name[3:]}"] main:not([inert])').wait_for()
    if name == "close":
        p.locator("dialog").wait_for(state="hidden")


def rabbit(p):
    button = p.locator(".greet")
    box = button.bounding_box()
    for x,y,pose,part in [(.32,.18,"left",".yj-ear0"), (.68,.18,"right",".yj-ear1"),
                          (.5,.85,"turn",".yj-page"), (.5,.5,"wave",".yj-pawR")]:
        button.click(position={"x":box["width"]*x,"y":box["height"]*y})
        p.locator(f".yj-live[data-motion={pose}]").wait_for()
        assert button.get_attribute("aria-expanded") == "true"
        node = p.locator(".yj-live "+part)
        values = set()
        for _ in range(9):
            p.wait_for_timeout(56)
            values.add(node.get_attribute("d" if pose=="turn" else "transform"))
        assert len(values)>2, (pose,values)
    button.hover()
    p.mouse.down()
    p.locator(".yj-live[data-motion=pet]").wait_for()
    p.mouse.up()
    p.locator(".yj-live[data-motion=cuddle]").wait_for()


def motion(p):
    action(p, "settings")
    p.select_option("[name=wind]", "quiet")
    p.locator("#settings .primary").last.click()
    p.reload()
    p.locator("html[data-life=quiet] .todayGrid").wait_for()
    assert not p.evaluate("document.getAnimations().some(a=>a.playState==='running')")
    action(p, "greet")
    assert p.locator(".greet").get_attribute("aria-expanded") == "true"
    action(p, "settings")
    p.fill("#settings [name=goal]", "53")
    action(p, "runTour")
    p.locator(".watchTrail").wait_for()
    assert p.locator("html").get_attribute("data-life") == "full"
    p.keyboard.press("Escape")
    p.locator(".watchTrail").wait_for(state="detached")
    assert p.locator("html").get_attribute("data-life") == "quiet"
    assert p.evaluate("localStorage.getItem('yaji:wind')") == "quiet"
    assert p.locator("#settings [name=goal]").input_value() == "53"
    p.select_option("[name=wind]", "system")
    p.locator("#settings .primary").last.click()
    p.emulate_media(reduced_motion="reduce")
    p.locator("html[data-life=quiet]").wait_for(state="attached")
    p.emulate_media(reduced_motion="no-preference")
    p.locator("html[data-life=full]").wait_for(state="attached")
    p.evaluate("""() => {
        window.tourPages = []
        new MutationObserver(()=>tourPages.push(document.body.dataset.page))
            .observe(document.body,{attributes:true,attributeFilter:['data-page']})
    }""")
    action(p, "settings")
    action(p, "runTour")
    p.locator(".watchTrail").wait_for()
    p.locator(".flowDock.isPocket").wait_for()
    p.locator(".watchTrail").wait_for(state="detached", timeout=22000)
    assert {'home','stats','library','practice'} <= set(p.evaluate("tourPages"))
    p.locator("body[data-page=home] main:not([inert])").wait_for()
    p.locator("dialog[open] #settings").wait_for()
    action(p, "close")
    assert p.locator("main h1:focus").count() == 1
    p.reload()
    p.locator(".todayGrid").wait_for()
    assert not p.locator(".watchTrail").count()


def study(p):
    action(p, "plan")
    p.locator("#dailyTarget").fill("100")
    p.locator('[name=batch][value="30"]').locator('..').click()
    p.locator("#quickPlan .primary").click()
    action(p, "daily")
    p.locator(".flash").wait_for()
    for n in range(30):
        p.keyboard.press("Space")
        p.locator(".grade2").wait_for()
        p.keyboard.press("3")
        if n < 29:
            count = p.locator(".wordPager [aria-live]").inner_text()
            assert count == f"{n+2} / 30", (n, count)
    p.locator(".finish").wait_for()
    saved = p.evaluate("async()=> (await import('./storage.js?v=37recall2')).load()")
    assert saved["session"] is None and sum(d["answers"] for d in saved["days"].values()) == 30
    action(p, "go home")
    action(p, "go library")
    action(p, "add")
    p.locator("#add textarea").fill(
        "antidisestablishmentarianism," + "这是一条用于检查窄屏换行的长释义" * 14)
    p.locator("#add .primary").click()
    action(p, "setbook custom")
    action(p, "daily")
    p.locator(".flash").wait_for()
    for size in [(320,568),(375,667),(390,844),(412,915),(430,932)]:
        p.set_viewport_size(dict(zip(("width","height"),size)))
        for state in ("reveal","conceal"):
            action(p,state)
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert p.locator(".flash h1").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
            for q in ['.wordPager','.actions']:
                assert p.locator(q).evaluate("""e=>{
                    const r=e.getBoundingClientRect()
                    return r.top>=0 && r.bottom<=innerHeight &&
                        e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                }"""), q
    action(p, "go home")
    action(p, "go practice")
    action(p, "start spell")
    action(p, "replace spell")
    p.locator("dialog").wait_for(state="hidden")
    p.locator("#spelling").wait_for()
    p.locator("#spelling:focus").wait_for()
    p.locator("#spelling").fill("unfinished")
    assert p.locator("#spelling").input_value() == "unfinished"
    # Reduced visual viewport approximates a keyboard, without claiming a device keyboard.
    p.set_viewport_size(dict(width=390,height=430))
    p.locator("#spelling").scroll_into_view_if_needed()
    assert p.locator("#spelling").evaluate("""e=>{
        const r=e.getBoundingClientRect()
        return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=innerHeight
    }""")
    p.reload()
    action(p,"daily")
    assert p.locator("#spelling").input_value() == "unfinished"


def return_to_calendar(p):
    p.keyboard.press("Escape")
    # The restored session was resumed from Home after reload.
    p.locator("body[data-page=home] main:not([inert])").wait_for()
    action(p, "go stats")
    action(p, "month -1")
    label = p.locator('[data-act="month 0"]')
    month = label.inner_text()
    label.scroll_into_view_if_needed()
    position = p.evaluate("scrollY")
    assert position > 0
    action(p, "settings")
    action(p, "runTour")
    p.locator(".watchTrail").wait_for()
    p.locator("body[data-page=home] main:not([inert])").wait_for()
    p.keyboard.press("Escape")
    p.locator("body[data-page=stats] main:not([inert])").wait_for()
    assert label.inner_text() == month
    assert p.evaluate("scrollY") == position
    p.locator("dialog[open] #settings").wait_for()
    action(p, "close")
    assert p.locator("main h1:focus").count() == 1


def spelling_cursor(p):
    action(p, "go practice")
    action(p, "start spell")
    action(p, "unknown")
    action(p, "advance")
    field = p.locator("#spelling")
    field.fill("uninished")
    field.evaluate("input => input.setSelectionRange(2, 2)")
    action(p, "browse -1")
    action(p, "wordDirectory")
    action(p, "jumpWord 1")
    p.locator("dialog").wait_for(state="hidden")
    p.locator("#spelling:focus").wait_for()
    p.keyboard.type("f")
    assert field.input_value() == "unfinished", field.input_value()


def main():
    with sync_playwright() as pw:
        for name in sys.argv[2:] or ("chromium","webkit","firefox"):
            options = {}
            if name == "chromium":
                options["executable_path"] = os.environ.get("YAJI_CHROMIUM")
            if name == "webkit" and os.getenv("YAJI_WEBKIT_GTK"):
                options["headless"] = False
            browser = getattr(pw, name).launch(**options)
            context=browser.new_context(viewport=dict(width=390,height=844),locale="zh-CN")
            page=context.new_page()
            page.set_default_timeout(10000)
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.goto(sys.argv[1])
            page.locator(".todayGrid").wait_for()
            for test in (rabbit,motion,study,return_to_calendar):
                print(name,test.__name__,flush=True)
                test(page)
                assert not errors, errors
                print("PASS",name,test.__name__,flush=True)
            fresh = browser.new_page(viewport=dict(width=390, height=844), locale="zh-CN")
            fresh.on("pageerror", lambda e: errors.append(str(e)))
            fresh.goto(sys.argv[1])
            fresh.locator(".todayGrid").wait_for()
            spelling_cursor(fresh)
            assert not errors, errors
            print("PASS", name, "spelling_cursor", flush=True)
            browser.close()


if __name__ == "__main__":
    main()
