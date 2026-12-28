"""Exercise the actual dock and learning card on a loopback Pages build.

Run with python3 tests/cloud/browser/flow.py http://127.0.0.1:8655/yaji/
Optional extra arguments select browser engines.
"""
import os
import sys
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

SIZES = [(320, 568), (375, 667), (390, 844), (412, 915), (430, 932),
         (768, 1024), (1024, 768), (1280, 800), (1366, 768), (1440, 900), (1920, 1080)]


def start_trace(page):
    page.evaluate("""() => {
        const dock = document.querySelector('.flowDock')
        const fill = dock.querySelector('.flowWater')
        const edge = dock.querySelector('.flowRim path')
        const lens = dock.querySelector('.dropLens')
        const coords = path => path.match(/-?\\d+(?:\\.\\d+)?/g)?.map(Number) || []
        window.samples = []
        function sample(now) {
            const box = dock.getBoundingClientRect()
            const rim = coords(edge.getAttribute('d'))
            const water = coords(getComputedStyle(fill).clipPath)
            const aligned = rim.length > 0 && rim.length === water.length &&
                rim.every((n,i) => Math.abs(n-water[i]) < .02)
            const gap = Math.abs(fill.getBoundingClientRect().x -
                edge.ownerSVGElement.getBoundingClientRect().x)
            samples.push({now, left: box.left, bottom: box.bottom, width: box.width,
                x: lens.getBoundingClientRect().left, y: lens.getBoundingClientRect().top,
                span: edge.getBBox().width, aligned, gap,
                phase: document.querySelector('main').dataset.transition})
            window.sampling = requestAnimationFrame(sample)
        }
        sample(performance.now())
    }""")


def end_trace(page):
    return page.evaluate("() => { cancelAnimationFrame(window.sampling); return window.samples }")


def spread(samples, key):
    values = [row[key] for row in samples]
    return max(values) - min(values)


def center(button):
    box = button.bounding_box()
    assert box and min(box["width"], box["height"]) >= 44, (button, box)
    return box["x"] + box["width"] / 2, box["y"] + box["height"] / 2


def target(page, selector):
    button = page.locator(selector)
    x, y = center(button)
    assert button.evaluate("(b, [x,y]) => b.contains(document.elementFromPoint(x,y))", [x,y]), selector
    return x, y


def visit(page, name):
    page.locator(f'body[data-page="{name}"] main:not([inert])').wait_for()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def click(page, selector, touch):
    x, y = target(page, selector)
    if touch:
        page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y)


def travel(page, touch):
    first = 'nav [data-act="go home"]'
    last = 'nav [data-act="go stats"]'
    original, _ = target(page, first)
    dest, _ = target(page, last)
    start_trace(page)
    click(page, last, touch)
    visit(page, "stats")
    page.wait_for_timeout(1060)
    frames = end_trace(page)
    assert len(frames) >= 6, len(frames)
    assert all(f["aligned"] and f["gap"] < .25 for f in frames), next(
        f for f in frames if not f["aligned"] or f["gap"] >= .25)
    assert spread(frames, "y") < .25 and spread(frames, "bottom") < .25
    assert spread(frames, "x") > dest - original - 1
    assert spread(frames, "span") > 12, "liquid path did not stretch"
    assert {"exit", "enter"} <= {s.get("phase") for s in frames}
    assert abs(center(page.locator(".dropLens"))[0] - dest) < 1
    # Interrupt twice, including a return to the origin before its departure finishes.
    for tab in (first, last, first):
        click(page, tab, touch)
        page.wait_for_timeout(34)
    visit(page, "home")
    page.wait_for_timeout(1050)
    assert abs(center(page.locator(".dropLens"))[0] - original) < 1
    return len(frames)


def pocket(page, touch):
    page.locator(".flowDock:not(.isPocket)").wait_for()
    page.wait_for_timeout(550)
    start_trace(page)
    compact = page.evaluate("document.documentElement.scrollHeight <= innerHeight+2")
    if not compact:
        page.evaluate("scrollTo(0, 240)")
    elif touch and page.context.browser.browser_type.name == "webkit":
        # Mobile WebKit has no Playwright mouse wheel. Exercise the compact
        # page's touch-intent handler with the same start/end coordinates.
        page.evaluate("""() => {
            const target = document.querySelector('main')
            for (const [type, y] of [['touchstart', 360], ['touchend', 100]]) {
                const point = { clientX: 130, clientY: y }
                const event = new Event(type, {bubbles:true})
                event.touches = type === 'touchstart' ? [point] : []
                event.changedTouches = [point]
                target.dispatchEvent(event)
            }
        }""")
    else:
        page.mouse.wheel(0, 260)
    page.locator(".flowDock.isPocket").wait_for()
    page.wait_for_timeout(560)
    frames = end_trace(page)
    assert spread(frames, "width") > 150, frames
    assert spread(frames, "bottom") < .25, "dock jumped while folding"
    assert len({f["width"] for f in frames}) >= 4
    assert frames[-1]["left"] < 40
    click(page, ".flowPocket", touch)
    page.locator(".flowDock:not(.isPocket)").wait_for()
    page.wait_for_timeout(550)
    assert not page.locator("nav").evaluate("e=>e.inert")
    page.evaluate("scrollTo(0,0)")


def check_layout(page, url, size, mode):
    width, height = size
    touch = width <= 1024
    page.goto(url)
    page.locator(".todayGrid").wait_for()
    page.locator(f'html[data-theme="{mode}"][data-life=full]').wait_for(state="attached")
    visit(page, "home")
    for selector in (".greet", ".todayHeading .link", ".fd-envelope", ".bookPlate .cover", ".todayGrid .primary"):
        target(page, selector)
    count = travel(page, touch)
    pocket(page, touch)
    page.locator("nav .current").focus()
    page.keyboard.press("ArrowRight")
    visit(page, "library")
    page.locator("nav .current:focus").wait_for()
    page.emulate_media(reduced_motion="reduce")
    page.locator("html[data-life=quiet]").wait_for(state="attached")
    page.keyboard.press("Home")
    visit(page, "home")
    assert not page.evaluate("document.getAnimations().some(a => a.playState==='running')")
    click(page, ".todayGrid .primary", touch)
    visit(page, "study")
    assert page.locator(".flash h1").inner_text() == "achieve"
    controls = ".flash h1, .flash .pron, .flash .actions"
    positions = "els=>els.map(e=>e.getBoundingClientRect().top)"
    before = page.locator(controls).evaluate_all(positions)
    click(page, "[data-act=reveal]", touch)
    assert page.locator(controls).evaluate_all(positions) == before and len(before) == 3
    for grade in range(3):
        target(page, f".grade{grade}")
    page.keyboard.press("3")
    assert page.locator(".flash h1").inner_text() == "improve"
    page.reload()
    click(page, ".todayGrid .primary", touch)
    visit(page, "study")
    assert page.locator(".flash h1").inner_text() == "improve"
    return count


def main():
    url = sys.argv[1]
    assert urlparse(url).hostname in ("localhost", "127.0.0.1")
    with sync_playwright() as pw:
        for name in sys.argv[2:] or ["chromium", "firefox", "webkit"]:
            options = {}
            if name == "chromium":
                options["executable_path"] = os.environ.get("YAJI_CHROMIUM")
            if name == "webkit" and os.getenv("YAJI_WEBKIT_GTK"):
                # Linux Playwright uses WebKitGTK for headed sessions and WPE
                # for headless sessions. Exercise the same assertions on both.
                options["headless"] = False
            browser = getattr(pw, name).launch(**options)
            print(name, browser.version, flush=True)
            for width, height in SIZES:
                for mode in ["light", "dark"]:
                    print(width, height, mode, flush=True)
                    context = browser.new_context(
                        viewport=dict(width=width, height=height), locale="zh-CN",
                        has_touch=width <= 1024, is_mobile=width <= 1024 and name != "firefox",
                        color_scheme=mode, reduced_motion="no-preference")
                    errors = []
                    try:
                        page = context.new_page()
                        page.set_default_timeout(6000)
                        page.on("pageerror", lambda error: errors.append(str(error)))
                        frames = check_layout(page, url, (width, height), mode)
                        assert not errors, errors
                        print("PASS", width, height, mode, frames, "frames", flush=True)
                    finally:
                        context.close()
            browser.close()


if __name__ == "__main__":
    main()
