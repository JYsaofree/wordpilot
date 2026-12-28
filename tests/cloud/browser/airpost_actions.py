"""Focused interaction checks using actual mouse/keyboard input in three engines."""
import os
import sys
from time import monotonic

from playwright.sync_api import sync_playwright


def wait(p, expression, timeout=6000):
    end = monotonic() + timeout / 1000
    while not p.evaluate(expression):
        assert monotonic() < end, expression
        p.wait_for_timeout(40)


def action(p, name):
    if name.startswith("go ") and p.locator(".flowDock.isPocket").count():
        p.locator(".flowPocket").click()
    p.locator(f'[data-act="{name}"]:visible').first.click()
    if name.startswith("go "):
        p.locator(f'body[data-page="{name[3:]}"] main:not([inert])').wait_for()
    if name == "close":
        p.locator("dialog").wait_for(state="hidden")


def launch(p):
    plane = p.locator(".courier")
    p.wait_for_timeout(800)
    plane.click()
    wait(p, "()=>document.querySelector('.courier .airPost').getAnimations().length===1")
    plane.locator(".airPost").evaluate("e=>Promise.all(e.getAnimations().map(a=>a.finished)).then(()=>true)")
    assert not plane.locator(".airPost").evaluate("e=>e.getAnimations().length")
    box = plane.bounding_box()
    x, y = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x-65, y+32, steps=12)
    assert plane.get_attribute("class").endswith("flying")
    assert p.locator(".wake path").get_attribute("d")
    p.mouse.up()
    assert not p.locator(".wake,.flying").count()
    p.wait_for_timeout(720)
    assert not plane.locator(".airPost").evaluate("e=>e.getAnimations().length")
    assert p.locator("body").get_attribute("data-page") == "home"
    # Losing the pointer cancels the launch, then a fresh click works.
    p.mouse.move(x, y)
    p.mouse.down()
    p.mouse.move(x-25, y-12, steps=3)
    p.evaluate("window.dispatchEvent(new Event('blur'))")
    p.mouse.up()
    assert not p.locator(".wake,.flying,.courier.fingerDown").count()
    plane.click()
    wait(p, "()=>document.querySelector('.courier .airPost').getAnimations().length===1")


def motion(p):
    action(p, "movement")
    action(p, "wind quiet")
    action(p, "close")
    assert p.locator("html").get_attribute("data-life") == "quiet"
    p.reload()
    p.locator(".vista").wait_for()
    assert p.locator("html").get_attribute("data-life") == "quiet"
    assert not p.evaluate("document.getAnimations().some(a=>a.playState==='running')")
    p.locator(".courier").click()
    assert p.locator(".courier .loopLine.marked").count() == 1
    action(p, "movement")
    action(p, "runTour")
    p.locator(".watchTrail").wait_for()
    assert p.locator("html").get_attribute("data-life") == "full"
    p.keyboard.press("Escape")
    p.locator(".watchTrail").wait_for(state="detached")
    assert p.locator("html").get_attribute("data-life") == "quiet"
    assert p.evaluate("localStorage.getItem('yaji:wind')") == "quiet"
    action(p, "movement")
    action(p, "wind system")
    action(p, "close")
    p.emulate_media(reduced_motion="reduce")
    p.locator("html[data-life=quiet]").wait_for(state="attached")
    p.emulate_media(reduced_motion="no-preference")
    p.locator("html[data-life=full]").wait_for(state="attached")
    p.evaluate("""() => {
        window.tourPages = []
        new MutationObserver(()=>tourPages.push(document.body.dataset.page))
            .observe(document.body,{attributes:true,attributeFilter:['data-page']})
    }""")
    action(p, "movement")
    action(p, "runTour")
    p.locator(".watchTrail").wait_for()
    p.locator(".watchTrail").wait_for(state="detached",timeout=22000)
    assert {'home','stats','library','practice'} <= set(p.evaluate("tourPages"))
    assert not p.locator("html[data-demo-sky],.trailDot").count()
    assert p.locator("body").get_attribute("data-page") == "home"
    p.reload()
    p.locator(".vista").wait_for()
    assert not p.locator(".watchTrail").count()


def study(p):
    p.emulate_media(reduced_motion="reduce")
    action(p, "plan")
    p.locator("#dailyTarget").fill("100")
    p.locator('[name=batch][value="30"]').check()
    p.locator("#quickPlan .primary").click()
    action(p, "daily")
    p.locator(".flash").wait_for()
    for n in range(30):
        p.keyboard.press("Space")
        p.locator(".grade2").wait_for()
        p.keyboard.press("3")
        if n < 29:
            assert p.locator(".wordPager").inner_text().replace("\n"," ").startswith(f"{n+2} / 30")
    p.locator(".finish").wait_for()
    saved = p.evaluate("async()=> (await import('./storage.js')).load()")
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
    p.locator("#spelling").wait_for()
    p.locator("#spelling").fill("unfinished")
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


def main():
    with sync_playwright() as pw:
        for name in sys.argv[2:] or ("chromium","webkit","firefox"):
            browser = getattr(pw, name).launch(**(
                {"executable_path":os.environ.get("YAJI_CHROMIUM")} if name=="chromium" else {}))
            context=browser.new_context(viewport=dict(width=390,height=844),locale="zh-CN")
            page=context.new_page()
            page.set_default_timeout(10000)
            errors=[]
            page.on("pageerror",lambda e: errors.append(str(e)))
            page.goto(sys.argv[1])
            page.locator(".vista").wait_for()
            for test in (launch,motion,study):
                print(name,test.__name__,flush=True)
                test(page)
                assert not errors, errors
                print("PASS",name,test.__name__,flush=True)
            browser.close()


if __name__ == "__main__":
    main()
