"""Phone theme, touch cancellation, motion and reading order in the isolated app."""
import run as qa


def trace_input(p, book=False):
    """Record even a failed first tap, before any assertion or wait for a dialog."""
    p.on('console', lambda msg: print(msg.text, flush=True) if msg.text.startswith('TRACE ') else None)
    p.evaluate("""book => {
        let last
        for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'click']) {
            document.addEventListener(type, e => {
                const target = e.target.closest('button')?.dataset.act
                if (!book && target !== 'reveal' && !target?.startsWith('grade')) return
                const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest('button')?.dataset.act
                const row = {type, at:e.timeStamp, pointerType:e.pointerType, x:e.clientX, y:e.clientY,
                             detail:e.detail, target, hit}
                if (type === 'click') {
                    row.gap = last == null ? null : e.timeStamp - last
                    last = e.timeStamp
                }
                // A timer runs after click dispatch, including canceled events.
                setTimeout(() => console.log('TRACE ' + JSON.stringify({...row,
                    score:!!document.querySelector('.touchBloom.score'),
                    dialog:document.querySelector('dialog[open] #title')?.textContent || null
                })), 0)
            }, true)
        }
    }""", book)


def reveal_gestures():
    # Touchscreen.tap exercises Chromium's own click count, hit testing and
    # compatibility mouse events on two different DOM nodes.
    for dx, dy, delay in [(0, 0, 95), (6, 0, 120), (11, 0, 154), (14, 0, 134),
                          (-14, 0, 170), (0, -14, 115), (0, 14, 140), (11, -11, 105)]:
        p = qa.init(True)
        p.tap('[data-act=daily]')
        p.wait_for_selector('.flash h1')
        trace_input(p)
        p.evaluate("""() => {
            window.taps = []
            document.addEventListener('click', e => {
                taps.push([e.timeStamp, e.detail, e.target.closest('button')?.dataset.act])
            }, true)
        }""")
        p.touchscreen.tap(195, 787)
        elapsed = p.evaluate('performance.now() - taps[0][0]')
        p.wait_for_timeout(max(0, delay - elapsed))
        p.touchscreen.tap(195 + dx, 787 + dy)
        first, second = p.evaluate('taps')
        interval = round(second[0] - first[0])
        assert first[2] == 'reveal' and second[2] == 'grade 1' and interval < 250, (first, second)
        assert p.locator('.grade1').is_visible() and p.locator('.flash h1').inner_text() == 'achieve'
        p.reload()
        qa.home(p)
        state = qa.export(p)
        qa.check(state['session']['index'] == 0 and not state['session']['results']
                 and not state['cards'] and not any(d['answers'] for d in state['days'].values()),
                 f'Touch ({dx:+},{dy:+}) {interval}ms detail={second[1]} leaves no grade or due date after reload')
        p.context.close()

    mouse = qa.init()
    mouse.set_viewport_size(dict(width=390, height=844))
    qa.act(mouse, 'daily')
    trace_input(mouse)
    for dx in (0, 6, 11, -14):
        rect = mouse.locator('[data-act=reveal]').bounding_box()
        x, y = rect['x'] + rect['width']/2, rect['y'] + rect['height']/2
        mouse.mouse.click(x, y)
        mouse.mouse.click(x+dx, y)
        assert mouse.locator('.grade1').is_visible()
        qa.act(mouse, 'conceal')
    mouse.reload()
    qa.home(mouse)
    qa.check(not qa.export(mouse)['cards'], 'Separate mouse clicks across reveal cannot schedule a review')
    mouse.context.close()

    p = qa.init(True)
    p.tap('[data-act=daily]')
    # Wait only for the page exit/entry, then keep the rapid grading sequence.
    p.wait_for_selector('[data-act=reveal]')
    for grade in range(3):
        # The middle rating is intentional too: move from the left of reveal.
        p.touchscreen.tap(92 if grade == 1 else 195, 787)
        p.tap(f'.grade{grade}')
        qa.check(f'{grade+2} / 10' in p.locator('.lesson .section').inner_text(),
                 f'Fast deliberate touch grade {grade} advances once')
    p.touchscreen.tap(195, 787)
    p.keyboard.press('2')
    p.touchscreen.tap(195, 787)
    assert p.locator('.grade1').is_visible()
    p.wait_for_timeout(300)
    p.touchscreen.tap(195, 787)
    p.reload()
    qa.home(p)
    state = qa.export(p)
    qa.check(state['session']['results'] == [0, 1, 2, 1, 1] and state['session']['index'] == 5
             and sum(d['answers'] for d in state['days'].values()) == 5,
             'Keyboard, immediate next reveal and deliberate same-position rating persist exactly once')
    p.context.close()


def reveal_burst():
    for touch in (True, False):
        p = qa.init(touch)
        p.set_viewport_size(dict(width=390, height=844))
        qa.act(p, 'daily')
        p.wait_for_selector('.flash h1')
        trace_input(p)
        p.evaluate("""() => {
            window.times = []
            document.addEventListener('click', e => times.push(e.timeStamp), true)
        }""")
        click = p.touchscreen.tap if touch else p.mouse.click
        for x in (195, 206, 198):
            if x != 195:
                elapsed = p.evaluate('performance.now() - times.at(-1)')
                p.wait_for_timeout(max(0, 136 - elapsed))
            click(x, 787)
            assert not p.locator('.touchBloom.score').count()
        a, b, c = p.evaluate('times')
        assert max(c-b, b-a) < 250 < c-a, (a, b, c)
        assert p.locator('.grade1').is_visible()
        p.reload()
        qa.home(p)
        state = qa.export(p)
        qa.check(state['session']['index'] == 0 and not state['session']['results']
                 and not state['cards'] and not any(d['answers'] for d in state['days'].values()),
                 ('Touch' if touch else 'Mouse') +
                 f' triple tap ({b-a:.0f}ms, {c-b:.0f}ms) has no grade feedback or saved result')
        p.context.close()


def companion_gestures():
    for touch in [True, False]:
        p = qa.init(touch)
        p.set_viewport_size(dict(width=390, height=844))
        p.emulate_media(color_scheme='dark')
        qa.act(p, 'daily')
        p.wait_for_timeout(500)
        cdp = p.context.new_cdp_session(p)
        p.evaluate("""() => {
            window.plays = 0
            document.addEventListener('click', e => {
                if (e.target.closest('.companion')) plays++
            })
        }""")

        def slide(x, y, dx):
            if touch:
                for i in range(9):
                    p.wait_for_timeout(28)
                    cdp.send('Input.dispatchTouchEvent', {
                        'type': 'touchMove' if i else 'touchStart',
                        'touchPoints': [dict(x=x+dx*i/8, y=y)]})
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            else:
                p.mouse.move(x, y)
                p.mouse.down()
                p.mouse.move(x+dx, y, steps=8)
                p.mouse.up()

        plane = p.locator('.companion')
        box = plane.bounding_box()
        center = (box['x'] + box['width']/2, box['y'] + box['height']/2)
        if touch:
            plane.tap()
        else:
            plane.click()
        assert p.evaluate("plays") == 1
        p.wait_for_timeout(1000)
        p.evaluate("window.plays=0")
        slide(*center, -25)
        assert plane.is_visible() and p.evaluate('plays') == 0
        for x, y in [(296, 398), (272, 398), center]:
            slide(x, y, -180)
            assert p.locator('.grade1').is_visible() and p.evaluate('plays') == 0
            slide(105, 350, 180)
            assert plane.is_visible() and '1 / 10' in p.locator('.lesson .section').inner_text()
        if touch:
            p.wait_for_timeout(700)
            plane.tap()
        else:
            plane.click()
        qa.check(p.evaluate('plays') == 1 and plane.is_visible(),
                 ('Touch' if touch else 'Mouse') + ' plane tap plays, drag reveals, short drag cancels, reverse never grades')
        p.context.close()


def book_controls():
    for touch in (True, False):
        p = qa.init(touch)
        trace_input(p, book=True)
        cdp = p.context.new_cdp_session(p)
        for selector in ('.readingNow .cover', '.readingNow .bookTitle', '.reader [data-act=switch]', '.courier'):
            control = p.locator(selector)
            control.scroll_into_view_if_needed()
            box = control.bounding_box()
            assert min(box['width'], box['height']) >= 44
            x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
            if touch:
                dx = -110 if x > 240 else 110
                for i in range(9):
                    cdp.send('Input.dispatchTouchEvent', {
                        'type': 'touchMove' if i else 'touchStart',
                        'touchPoints': [dict(x=x+dx*i/8, y=y)]})
                    p.wait_for_timeout(35)
                assert not p.locator('.reader .fingerDown,.courier.fingerDown').count()
                cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
            else:
                p.mouse.move(x, y)
                p.mouse.down()
                p.mouse.move(x+100, y-90, steps=6)
                p.mouse.up()
            assert not p.locator('dialog[open], .courier.flying, .wake').count()
            for mode in (['touch'] if touch else ['mouse', 'keyboard']):
                if mode == 'keyboard':
                    control.locator('xpath=ancestor-or-self::button[1]').focus()
                    p.keyboard.press('Enter')
                elif touch:
                    control.tap()
                else:
                    control.click()
                if selector == '.courier':
                    p.wait_for_function("document.querySelector('.courier .airPost').getAnimations().some(a => a.playState === 'running')")
                    assert not p.locator('dialog[open]').count()
                else:
                    expected = '切换词书' if selector == '.reader [data-act=switch]' else '大学英语四级'
                    assert p.locator('dialog[open] #title').inner_text() == expected
                    qa.act(p, 'close')
                qa.check(p.locator('.hero').is_visible(), f'{mode} {selector} independent after drag-out')
        p.context.close()


def reading_surfaces():
    for width, height in [(320, 568), (390, 844), (1366, 768)]:
        p = qa.init(width < 701)
        p.set_viewport_size(dict(width=width, height=height))
        p.emulate_media(reduced_motion='reduce')
        qa.act(p, 'go library')
        volume = p.locator('.shelf button[data-act="list cet4"]')
        volume.locator('.cover').click()
        assert p.locator('dialog[open] #title').inner_text() == '大学英语四级'
        qa.act(p, 'close')
        volume.focus()
        p.keyboard.press('Enter')
        assert p.locator('dialog[open] #title').inner_text() == '大学英语四级'
        qa.act(p, 'close')
        qa.act(p, 'account')
        p.locator('[data-form="recover"]').click()
        back = p.locator('[data-form="login"]').bounding_box()
        panel = p.locator('dialog[open]').bounding_box()
        assert back['y'] >= panel['y'] and back['y'] + back['height'] <= panel['y'] + panel['height']
        p.locator('[data-form="login"]').click()
        assert p.locator('#yajiLogin').is_visible()
        qa.act(p, 'close')
        qa.act(p, 'go home')
        qa.act(p, 'daily')

        def positions():
            return p.locator('.flash h1, .pron, .actions').evaluate_all(
                'els => els.map(e => [e.getBoundingClientRect().x, e.getBoundingClientRect().y])')

        start = positions()
        qa.act(p, 'context')
        assert p.locator('.companion').is_visible() and p.locator('.example').is_visible()
        assert positions() == start
        qa.act(p, 'context')
        assert positions() == start
        qa.act(p, 'reveal')
        assert positions() == start
        qa.check(True, f'{width}px cover, recovery back, stationary recall and reveal')
        p.context.close()


def home_layout():
    p = qa.init(True)
    qa.act(p, 'switch')
    qa.act(p, 'setbook custom')
    qa.act(p, 'greet')
    qa.check('添加单词' in p.locator('[data-act=daily]').inner_text()
             and '完成' not in p.locator('.vistaCopy').inner_text()
             and not p.locator('.bookmark').count(), 'Empty custom book invites adding words')
    p.context.close()

    for goal in (20, 2):
        p = qa.init(True)
        if goal == 2:
            qa.act(p, 'plan')
            p.fill('#dailyTarget', '2')
            p.tap('#quickPlan .primary')
        qa.act(p, 'daily')
        for score in ('1', '2'):
            qa.act(p, 'reveal')
            p.keyboard.press(score)
        qa.act(p, 'go home')
        expected = '继续学习' if goal == 20 else '自由练习'
        assert expected in p.locator('[data-act=daily]').inner_text()
        p.emulate_media(reduced_motion='reduce')
        for width, height in ((390, 844), (375, 812)):
            p.set_viewport_size(dict(width=width, height=height))
            visible = p.locator('.quick .drill').evaluate_all("""buttons => {
                const nav = document.querySelector('nav').getBoundingClientRect()
                return buttons.length === 4 && buttons.every(button => {
                    const r = button.getBoundingClientRect()
                    return r.bottom <= nav.top && r.height >= 44 &&
                        button.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2))
                })
            }""")
            qa.check(visible, f'{expected} at {width}px keeps all practice targets above navigation')
        p.context.close()


def journey():
    p = qa.init(True)
    check = qa.check

    def tap(action):
        p.locator('[data-act="' + action + '"]:visible').first.tap()

    def appearance(mode, theme):
        p.wait_for_selector(f'html[data-appearance="{mode}"][data-theme="{theme}"]')
        check(p.evaluate('getComputedStyle(document.documentElement).colorScheme') == theme,
              f'{mode} uses {theme} for native controls')

    p.emulate_media(color_scheme='dark')
    appearance('system', 'dark')
    p.emulate_media(color_scheme='light')
    appearance('system', 'light')
    tap('theme')
    appearance('dark', 'dark')
    p.reload()
    qa.home(p)
    appearance('dark', 'dark')
    tap('settings')
    p.select_option('select[name=appearance]', 'system')
    p.tap('#settings .primary')
    appearance('system', 'light')
    p.emulate_media(color_scheme='dark')
    appearance('system', 'dark')

    # Send actual touch events through Chromium. Don't turn scrolling into a click.
    cdp = p.context.new_cdp_session(p)
    box = p.locator('nav [data-act="go stats"]').bounding_box()
    point = dict(x=box['x'] + box['width'] / 2, y=box['y'] + 20)

    def touch(action, points):
        cdp.send('Input.dispatchTouchEvent', {'type': 'touch' + action, 'touchPoints': points})

    touch('Start', [point])
    check(p.locator('nav .fingerDown').count() == 1, 'Press highlights the target')
    touch('Move', [dict(x=point['x'], y=point['y'] - 70)])
    touch('Cancel', [])
    check(not p.locator('.fingerDown').count() and p.locator('.hero').is_visible(),
          'Cancelled drag releases the button without navigating')
    def center(selector):
        box = p.locator(selector).first.bounding_box()
        return dict(x=box['x'] + box['width']/2, y=box['y'] + box['height']/2)

    def drag(start, end, release=True):
        touch('Start', [start])
        for j in range(1, 10):
            touch('Move', [{k: start[k] + (end[k] - start[k])*j/9 for k in start}])
            p.wait_for_timeout(17)
        if release:
            touch('End', [])
            p.wait_for_timeout(510)

    # Cancellation returns the lens on a spring. Measure the next drag from
    # its settled origin, rather than from an arbitrary frame of that return.
    for _ in range(100):
        if abs(center('.dropLens')['x'] - center('nav .current')['x']) < 1:
            break
        p.wait_for_timeout(20)
    check(abs(center('.dropLens')['x'] - center('nav .current')['x']) < 1,
          'Cancelled navigation settles back on the selected tab')
    original = center('.dropLens')
    target = center('nav [data-act="go practice"]')
    drag(original, target, False)
    check(center('.dropLens')['x'] > original['x'] + 65, 'Lens physically follows a finger')
    check(p.locator('nav .preview').get_attribute('aria-label') == '专项练习' and p.locator('.hero').is_visible(),
          'Dragging previews a destination without leaving the page')
    touch('End', [])
    p.wait_for_timeout(530)
    check(p.locator('nav [aria-current=page]').get_attribute('aria-label') == '专项练习' and
          abs(center('.dropLens')['x'] - target['x']) < 1, 'Release selects and settles')
    home_target, study_target = center('nav [data-act="go home"]'), target
    touch('Start', [study_target])
    touch('Move', [home_target])
    touch('Move', [study_target])
    touch('End', [])
    check(p.locator('nav [aria-current=page]').get_attribute('aria-label') == '专项练习',
          'Fast reversal back to the start keeps the selected page')
    drag(study_target, dict(x=home_target['x'], y=study_target['y'] - 130))
    check(p.locator('nav [aria-current=page]').get_attribute('aria-label') == '专项练习',
          'Releasing outside the navigation cancels selection')
    drag(dict(x=90, y=121), dict(x=264, y=121))
    check(p.locator('nav [aria-current=page]').get_attribute('aria-label') == '我的词库',
          'Right swipe opens the previous tab')
    tap('go home')
    p.wait_for_timeout(500)
    tap('plan')
    p.locator('[name=preset][value="30"]').tap()
    p.locator('[name=batch][value="5"]').tap()
    check('6 组' in p.locator('#quickPlan output').inner_text(), 'Daily plan updates group count')
    p.locator('#quickPlan .primary').tap()
    p.reload()
    qa.home(p)
    check('30' in p.locator('.hero h1').inner_text(), 'New plan survives reload')
    p.evaluate("""() => {
      window.animationsSeen = []
      document.addEventListener('animationstart', e => animationsSeen.push(e.animationName))
    }""")
    tap('daily')
    p.wait_for_timeout(400)
    title = p.locator('.flash h1')
    y = title.bounding_box()['y']
    action = p.locator('[data-act=reveal]').bounding_box()['y']
    voice_y = p.locator('.pron button').first.bounding_box()['y']
    drag(dict(x=274,y=367),dict(x=122,y=367))
    check(p.locator('.grade2').is_visible(), 'Drag card to reveal')
    drag(dict(x=100,y=375),dict(x=273,y=375))
    check(p.locator('[data-act=reveal]').is_visible() and '1 / 5' in p.locator('.lesson .section').first.inner_text(),
          'Reverse drag hides the answer without grading')
    tap('reveal')
    p.wait_for_timeout(400)
    check(p.evaluate("animationsSeen.includes('gradeIn')"), 'gradeIn runs on touch')
    check(abs(y - title.bounding_box()['y']) < 1, 'Reveal keeps the word anchored')
    check(abs(action - p.locator('.grade2').bounding_box()['y']) < 1,
          'Reveal keeps the primary action anchored')
    check(abs(voice_y - p.locator('.pron button').first.bounding_box()['y']) < 1,
          'Reveal keeps pronunciation controls anchored')
    tap('grade 2')
    p.wait_for_timeout(400)
    check(p.evaluate("document.documentElement.scrollWidth <= innerWidth"),
          'Next card fits viewport')
    check('2 / 5' in p.locator('.lesson .section').first.inner_text(), 'Grade advances once')
    p.locator('[data-act=reveal]').dblclick()
    check(p.locator('.grade2').is_visible() and
          '2 / 5' in p.locator('.lesson .section').first.inner_text(),
          'Double-clicking reveal cannot grade the card underneath')
    tap('grade 2')
    tap('reveal')
    check(p.locator('.grade2').is_visible() and
          '3 / 5' in p.locator('.lesson .section').first.inner_text(),
          'Fast grading and next-card reveal each run once')
    tap('grade 2')
    tap('reveal')
    p.wait_for_timeout(300)
    tap('grade 1')
    tap('reveal')
    check(p.locator('.grade2').is_visible() and
          '5 / 5' in p.locator('.lesson .section').first.inner_text(),
          'A deliberate middle rating and same-position next reveal remain responsive')
    p.emulate_media(reduced_motion='reduce')
    tap('go home')
    tap('go library')
    library = p.locator('main').inner_text()
    check('个新词' in library and 'ECDICT' not in library,
          'The library shows the remaining workload')
    tap('sources')
    sources = p.locator('dialog').inner_text()
    check('ECDICT' in sources and 'WordNet' in sources, 'Credits remain available')
    tap('close')
    tap('go stats')
    check(not p.evaluate("document.getAnimations().filter(a => a.playState === 'running').length"),
          'Reduced motion prevents panel and navigation effects')
    tap('account')
    login = p.locator('#syncPanel').inner_text()
    check(all(term not in login.lower() for term in ('supabase', '首尔', '我的进度存在哪里')),
          'No infrastructure details or storage explainer on sign-in')
    check(not qa.errors, 'No unexpected requests or page errors')
    desk = qa.init(False)
    check(desk.locator('nav button').evaluate_all(
        'buttons => buttons.every(b => b.getBoundingClientRect().height >= 44)'),
        'Desktop navigation has 44px targets')
    def coord(selector):
        b = desk.locator(selector).first.bounding_box()
        return b['x'] + b['width']/2, b['y'] + b['height']/2
    for n in [3, 1, 2, 0]:
        desk.mouse.move(*coord('nav .current'))
        desk.mouse.down()
        desk.mouse.move(*coord('nav button:nth-of-type(' + str(n+1) + ')'), steps=10)
        check(desk.locator('nav .preview').count() == 1, 'Mouse drag has a preview')
        desk.mouse.up()
        desk.locator('main:not([inert]):not([data-transition])').wait_for(state='attached')
        check(desk.locator('nav button').nth(n).get_attribute('aria-current') == 'page',
              'Mouse release selects intended destination')
    desk.locator('nav .current').focus()
    desk.keyboard.press('ArrowRight')
    check(desk.locator('nav .current:focus').inner_text() == '我的词库', 'Keyboard focus travels with selection')
    check(not qa.errors, 'Desktop interactions have no script errors')
    reveal_gestures()
    reveal_burst()
    companion_gestures()
    book_controls()
    home_layout()
    reading_surfaces()
    check(not qa.errors, 'Repeated touch and pointer gestures have no script errors')


if __name__ == '__main__':
    qa.run = journey
    qa.main()
