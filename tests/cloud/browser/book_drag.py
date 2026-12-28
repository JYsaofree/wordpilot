"""A swipe inside the wide book button must not become an activation."""
import os
import sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("YAJI_CHROMIUM"))
    for touch, selector in ((t, s) for t in (False, True) for s in (".bookTitle", ".bookPlate .cover")):
        context = browser.new_context(viewport=dict(width=390, height=844),has_touch=touch,is_mobile=touch)
        p = context.new_page()
        p.goto(sys.argv[1])
        book = p.locator(selector)
        book.scroll_into_view_if_needed()
        p.wait_for_timeout(700)
        b = book.bounding_box()
        x, y = b["x"]+b["width"]*.25, b["y"]+b["height"]*.5
        distance = min(90, b["width"] * .5)
        if touch:
            cd = context.new_cdp_session(p)
            cd.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[dict(x=x,y=y)]})
            for i in range(1,11):
                cd.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[dict(x=x+i*distance/10,y=y)]})
            cd.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
        else:
            p.mouse.move(x,y)
            p.mouse.down()
            p.mouse.move(x+distance,y,steps=10)
            p.mouse.up()
        assert not p.locator("dialog[open]").count(), "An inside swipe opened the word book"
        assert p.locator("body").get_attribute("data-page")=="home"
        (book.tap if touch else book.click)()
        p.locator('dialog[open] #title:text-is("大学英语四级")').wait_for()
        print("PASS",selector,"touch" if touch else "mouse","inside swipe cancels and next click opens",flush=True)
        context.close()
    browser.close()
