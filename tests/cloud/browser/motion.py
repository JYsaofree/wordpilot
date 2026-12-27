"""Touch navigation geometry, pointer lighting and non-grading word history."""
import run as qa


def act(p, action):
    p.locator(f'[data-act="{action}"]:visible').first.tap()


def state(p):
    return p.evaluate("async () => (await import('./storage.js')).load()")


def navigation(p):
    for motion in ('no-preference', 'reduce'):
        p.emulate_media(reduced_motion=motion)
        for tab in ('home', 'library', 'practice', 'stats', 'home'):
            p.wait_for_timeout(360)
            p.evaluate('''() => {
                window.geometry = [];
                const start = performance.now();
                function sample() {
                    const rail = document.querySelector('nav').getBoundingClientRect();
                    const lens = document.querySelector('.dropLens').getBoundingClientRect();
                    geometry.push([rail.top, lens.top, lens.height, document.documentElement.scrollWidth, innerHeight]);
                    if (performance.now() - start < 540) requestAnimationFrame(sample);
                }
                sample();
            }''')
            act(p, 'go ' + tab)
            p.wait_for_timeout(560)
            samples = p.evaluate('geometry')
            ranges = [max(row[i] for row in samples) - min(row[i] for row in samples) for i in range(5)]
            qa.check(max(ranges) < .25, f'{motion} {tab} keeps dock, lens and viewport stable {ranges}')


def lighting(p):
    p.emulate_media(reduced_motion='no-preference')
    target = p.locator('.drill').first
    target.scroll_into_view_if_needed()
    rect = target.bounding_box()
    point = {'x': rect['x'] + rect['width'] / 2, 'y': rect['y'] + rect['height'] / 2}
    cd = p.context.new_cdp_session(p)
    cd.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [point]})
    p.wait_for_timeout(70)
    before = target.evaluate("e => e.style.getPropertyValue('--light-x')")
    point['x'] += 18
    cd.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [point]})
    p.wait_for_timeout(70)
    after = target.evaluate("e => e.style.getPropertyValue('--light-x')")
    qa.check(before != after and 'glowing' in target.get_attribute('class'), 'Touch light follows the contact point')
    cd.send('Input.dispatchTouchEvent', {'type': 'touchCancel', 'touchPoints': []})
    qa.check(p.locator('.glowing').count() == 0, 'Cancelled contact clears light without opening practice')
    qa.check(p.locator('body').get_attribute('data-page') == 'home', 'Short drag stays on home')
    p.mouse.move(point['x'], point['y'])
    p.wait_for_timeout(70)
    qa.check(p.locator('.glowing').count() > 0, 'Mouse movement also lights nearby controls')
    p.emulate_media(reduced_motion='reduce')
    qa.check(p.locator('.glowing').count() == 0, 'Reduced motion clears the moving light')


def word_history(p):
    act(p, 'daily')
    p.wait_for_timeout(400)
    qa.check(p.locator('.wordPager svg use').evaluate_all('(nodes) => nodes.every(n => n.getBBox().width > 0)'),
             'Both word pager icons resolve to visible symbols')
    positions = lambda: [p.locator(q).bounding_box()['y'] for q in ('.wordFace h1', '.pron', '.actions')]
    before = positions()
    for _ in range(3):
        p.keyboard.press('Space')
        p.locator('[data-act=conceal]').wait_for()
        qa.check(positions() == before, 'Reveal pins the word, audio and actions')
        p.keyboard.press('Space')
        p.locator('[data-act=reveal]').wait_for()
        qa.check(positions() == before, 'Conceal pins the word, audio and actions')
    qa.check(not state(p)['cards'], 'Repeated front/back turns do not score')
    act(p, 'reveal')
    p.keyboard.press('3')
    p.get_by_role('heading', name='improve', exact=True).wait_for()
    act(p, 'reveal')
    p.keyboard.press('2')
    p.get_by_role('heading', name='opportunity', exact=True).wait_for()
    act(p, 'reveal')
    saved = state(p)
    act(p, 'browse -1')
    qa.check(p.locator('.flash h1').inner_text() == 'improve', 'Previous word opens the last studied word')
    act(p, 'browse -1')
    qa.check(p.locator('.flash h1').inner_text() == 'achieve', 'Previous word reaches the first word')
    qa.check(p.locator('[data-act="browse -1"]').is_disabled(), 'First-word boundary is disabled')
    p.keyboard.press('3')
    qa.check(not p.locator('.grade').count(), 'History has no grading controls or numeric grading action')
    p.keyboard.press('ArrowRight')
    qa.check(p.locator('.flash h1').inner_text() == 'improve', 'Right arrow browses forward')
    act(p, 'returnStudy')
    qa.check(p.locator('.flash h1').inner_text() == 'opportunity' and p.locator('.grade').count() == 3,
             'Returning restores the current answer side')
    after = state(p)
    qa.check(saved['cards'] == after['cards'] and saved['session'] == after['session'],
             'Browsing preserves scores, review deadlines and the live session')
    act(p, 'browse -1')
    box = p.locator('[data-act=returnStudy]').bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    p.touchscreen.tap(x, y)
    p.touchscreen.tap(x + 11, y)
    qa.check(p.locator('.flash h1').inner_text() == 'opportunity', 'Return-to-study burst cannot become a rating')
    p.reload()
    qa.home(p)
    act(p, 'daily')
    qa.check(p.locator('.flash h1').inner_text() == 'opportunity' and state(p)['session']['results'] == [2, 1],
             'Reload resumes the original word with exactly two recorded grades')


def draft_history(p):
    act(p, 'go practice')
    act(p, 'start spell')
    act(p, 'unknown')
    act(p, 'advance')
    p.locator('#spelling').fill('myunfinishedanswer')
    act(p, 'browse -1')
    act(p, 'browse 1')
    qa.check(p.locator('#spelling').input_value() == 'myunfinishedanswer', 'Round-trip history preserves spelling draft')


def run():
    for test in (navigation, lighting, word_history, draft_history):
        print('RUN', test.__name__, flush=True)
        p = qa.init(True)
        try:
            test(p)
        finally:
            p.context.close()
    assert not qa.errors, qa.errors


if __name__ == '__main__':
    qa.run = run
    qa.main()
