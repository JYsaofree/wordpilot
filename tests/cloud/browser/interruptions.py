"""Verify dialog exits and mouse releases against actual animation and input events."""
import json

import run as qa


def dialogs(p, reduced):
    settings = p.locator('header [data-act=settings]')
    dialog = p.locator('body > dialog')
    for phase in ('settled', 'immediate'):
        for method in ('button', 'escape', 'backdrop'):
            settings.click()
            if phase == 'settled':
                dialog.evaluate('d => Promise.all(d.getAnimations().map(a => a.finished)).then(() => true)')
            dialog.evaluate("""d => {
                const frames = window.exitFrames = []
                function sample() {
                    const css = getComputedStyle(d)
                    frames.push({t: performance.now(), open: d.open,
                        opacity: Number(css.opacity), display: css.display})
                    if (css.display !== 'none' && frames.length < 180) requestAnimationFrame(sample)
                }
                sample()
            }""")
            if method == 'button':
                # Avoid Playwright's click stability wait during the entrance.
                x, y = center(dialog.locator('[data-act=close]'))
                p.mouse.click(x, y)
            elif method == 'escape':
                p.keyboard.press('Escape')
            else:
                p.mouse.click(2, 2)
            dialog.wait_for(state='hidden')
            frames = p.evaluate('() => new Promise(resolve => requestAnimationFrame(() => resolve(exitFrames)))')
            focus = p.evaluate('document.activeElement.dataset.act')
            intermediate = [f for f in frames if not f['open'] and 0 < f['opacity'] < 1 and f['display'] != 'none']
            print(json.dumps(dict(reduced=reduced, phase=phase, method=method, focus=focus,
                                  intermediate=len(intermediate), frames=frames)), flush=True)
            assert not frames[-1]['open'] and frames[-1]['display'] == 'none'
            assert focus == 'settings'
            if reduced:
                assert not intermediate
            elif phase == 'settled':
                assert frames[0]['opacity'] == 1 and intermediate


def center(button):
    box = button.bounding_box()
    return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2


def drags(p, reduced):
    p.evaluate("""() => {
        window.inputs = []
        for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'lostpointercapture']) {
            document.addEventListener(type, e => inputs.push([type, e.clientX, e.clientY, e.timeStamp]), true)
        }
    }""")
    for target in ('stats', 'library', 'practice', 'home', 'cancel'):
        start = p.locator('nav .current')
        expected = start.get_attribute('data-act').split()[1] if target == 'cancel' else target
        x, y = center(start)
        end = (x + 130, y + 110) if target == 'cancel' else center(p.locator(f'nav [data-act="go {target}"]'))
        p.mouse.move(x, y)
        p.mouse.down()
        p.mouse.move(*end, steps=10)
        if target != 'cancel':
            assert p.locator('nav .preview').get_attribute('data-act') == 'go ' + target
        p.mouse.up()
        p.locator('main:not([inert]):not([data-transition])').wait_for(state='attached')
        actual = p.locator('body').get_attribute('data-page')
        events = p.evaluate('inputs.splice(0)')
        print(json.dumps(dict(reduced=reduced, target=target, final=actual, events=events)), flush=True)
        assert [e[0] for e in events if e[0] != 'lostpointercapture'] == ['pointerdown', 'pointerup']
        assert actual == expected
        assert p.locator('nav [aria-current=page]').get_attribute('data-act') == 'go ' + expected
        assert p.locator('nav.held, nav .preview').count() == 0


def run():
    for reduced in (False, True):
        p = qa.init()
        try:
            p.emulate_media(reduced_motion='reduce' if reduced else 'no-preference')
            dialogs(p, reduced)
            drags(p, reduced)
        finally:
            p.context.close()
    assert not qa.errors, qa.errors


if __name__ == '__main__':
    qa.run = run
    qa.main()
