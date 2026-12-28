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
    p.locator('.glowing').first.wait_for(state='detached', timeout=500)
    qa.check(p.locator('.glowing').count() == 0, 'Reduced motion clears the moving light')


def transitions(p):
    def sample(selector):
        p.evaluate('''selector => {
            window.phases = [];
            const element = document.querySelector(selector), start = performance.now();
            function read() {
                const style = getComputedStyle(element);
                phases.push({phase:element.dataset.transition, open:element.open,
                    opacity:Number(style.opacity), display:style.display, inert:element.inert});
                const sampling = selector === 'body > dialog'
                    ? style.display !== 'none' : performance.now() - start < 430;
                if (sampling) requestAnimationFrame(read);
            }
            read();
        }''', selector)

    sample('main')
    act(p, 'go library')
    p.wait_for_timeout(460)
    phases = p.evaluate('phases')
    qa.check({'exit', 'enter'} <= {s.get('phase') for s in phases}, 'Switching pages includes departure and arrival')
    qa.check(not p.locator('main').evaluate('e => e.inert'), 'New page is interactive after transition')
    p.locator('nav [data-act="go library"]').focus()
    p.keyboard.press('ArrowRight')
    p.wait_for_timeout(430)
    qa.check(p.evaluate('document.activeElement.dataset.act') == 'go practice', 'Keyboard navigation retains selected-tab focus')

    for method in ('close', 'escape', 'backdrop'):
        act(p, 'settings')
        dialog = p.locator('body > dialog')
        dialog.evaluate('d => Promise.all(d.getAnimations().map(a => a.finished)).then(() => true)')
        sample('body > dialog')
        if method == 'close':
            act(p, 'close')
        elif method == 'escape':
            p.keyboard.press('Escape')
        else:
            p.touchscreen.tap(2, 2)
        dialog.wait_for(state='hidden')
        phases = p.evaluate('() => new Promise(resolve => requestAnimationFrame(() => resolve(phases)))')
        qa.check(any(not s['open'] and s['display'] != 'none' and 0 < s['opacity'] < 1 for s in phases),
                 f'{method} preserves the dialog surface while it fades out')
        qa.check(phases[-1]['display'] == 'none', f'{method} finishes with a hidden dialog')

    act(p, 'search')
    p.locator('#query').fill('achieve')
    p.wait_for_timeout(300)
    sample('body > dialog')
    act(p, 'detail achieve')
    p.wait_for_timeout(460)
    qa.check(any(s.get('phase') == 'exit' for s in p.evaluate('phases')), 'List-to-detail has an outgoing phase')
    sample('body > dialog')
    act(p, 'backList')
    p.wait_for_timeout(460)
    qa.check(any(s.get('phase') == 'exit' for s in p.evaluate('phases')) and p.locator('#query').input_value() == 'achieve',
             'Detail-to-list has an outgoing phase and keeps the query')
    act(p, 'close')
    act(p, 'settings')
    p.wait_for_timeout(300)
    qa.check(p.locator('body > dialog').evaluate('d => d.open && !d.inert'), 'Reopening during dismissal cancels stale closure')
    act(p, 'close')
    p.wait_for_timeout(250)
    act(p, 'account')
    p.locator('#yajiLogin').wait_for()
    p.wait_for_timeout(250)
    sample('body > dialog')
    p.locator('[data-form=recover]').tap()
    p.wait_for_timeout(460)
    qa.check(any(s.get('phase') == 'exit' for s in p.evaluate('phases')) and p.locator('[name=previous]').count() == 1,
             'Account recovery form has a departure phase')
    sample('body > dialog')
    p.locator('[data-form=login]').tap()
    p.wait_for_timeout(460)
    qa.check(any(s.get('phase') == 'exit' for s in p.evaluate('phases')) and p.locator('#yajiLogin').count() == 1,
             'Returning to login has a departure phase')
    act(p, 'close')
    p.wait_for_timeout(250)
    act(p, 'go library')
    act(p, 'go home')
    p.wait_for_timeout(430)
    qa.check(p.locator('body').get_attribute('data-page') == 'home' and not p.locator('main').evaluate('e => e.inert'),
             'Fast page changes commit the final requested page')
    act(p, 'go library')
    p.emulate_media(reduced_motion='reduce')
    p.wait_for_timeout(80)
    qa.check(p.locator('body').get_attribute('data-page') == 'library' and not p.locator('main').evaluate('e => e.inert'),
             'Turning off motion completes a pending navigation immediately')


def word_history(p):
    p.evaluate('''() => {
        window.studyPositions = []
        const main = document.querySelector('main')
        function sample() {
            if (main.querySelector('.wordFace h1')) {
                studyPositions.push(['.wordFace h1', '.pron', '.actions'].map(
                    q => main.querySelector(q).getBoundingClientRect().y))
                if (!main.dataset.transition) return
            }
            requestAnimationFrame(sample)
        }
        requestAnimationFrame(sample)
    }''')
    act(p, 'daily')
    p.locator('main:not([data-transition]) .wordFace h1').wait_for()
    samples = p.evaluate('() => new Promise(resolve => requestAnimationFrame(() => resolve(studyPositions)))')
    qa.check(bool(samples) and all(row == samples[0] for row in samples),
             'Study entry keeps word, audio and actions fixed from the first visible frame')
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


def finish_transition(p):
    act(p, 'daily')
    for _ in range(10):
        act(p, 'reveal')
        p.keyboard.press('3')
    p.keyboard.press('p')
    p.keyboard.press('3')
    p.wait_for_timeout(450)
    saved = state(p)
    qa.check(p.locator('body').get_attribute('data-page') == 'finish'
             and saved['session'] is None and sum(d['answers'] for d in saved['days'].values()) == 10,
             'Keys during the last-card exit keep exactly ten grades and reach results')


def run():
    for test in (navigation, lighting, transitions, word_history, draft_history, finish_transition):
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
