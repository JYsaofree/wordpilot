"""Phone theme, touch cancellation, motion and reading order in the isolated app."""
import run as qa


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
    check(p.locator('nav .preview').inner_text() == '专项练习' and p.locator('.hero').is_visible(),
          'Dragging previews a destination without leaving the page')
    touch('End', [])
    p.wait_for_timeout(530)
    check(p.locator('nav [aria-current=page]').inner_text() == '专项练习' and
          abs(center('.dropLens')['x'] - target['x']) < 1, 'Release selects and settles')
    home_target, study_target = center('nav [data-act="go home"]'), target
    touch('Start', [study_target])
    touch('Move', [home_target])
    touch('Move', [study_target])
    touch('End', [])
    check(p.locator('nav [aria-current=page]').inner_text() == '专项练习',
          'Fast reversal back to the start keeps the selected page')
    drag(study_target, dict(x=home_target['x'], y=study_target['y'] - 130))
    check(p.locator('nav [aria-current=page]').inner_text() == '专项练习',
          'Releasing outside the navigation cancels selection')
    drag(dict(x=90, y=121), dict(x=264, y=121))
    check(p.locator('nav [aria-current=page]').inner_text() == '我的词库',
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
    def coord(selector):
        b = desk.locator(selector).first.bounding_box()
        return b['x'] + b['width']/2, b['y'] + b['height']/2
    for n in [3, 1, 2, 0]:
        desk.mouse.move(*coord('nav .current'))
        desk.mouse.down()
        desk.mouse.move(*coord('nav button:nth-of-type(' + str(n+1) + ')'), steps=10)
        check(desk.locator('nav .preview').count() == 1, 'Mouse drag has a preview')
        desk.mouse.up()
        desk.wait_for_timeout(520)
        check(desk.locator('nav button').nth(n).get_attribute('aria-current') == 'page',
              'Mouse release selects intended destination')
    desk.locator('nav .current').focus()
    desk.keyboard.press('ArrowRight')
    check(desk.locator('nav .current:focus').inner_text() == '我的词库', 'Keyboard focus travels with selection')
    check(not qa.errors, 'Desktop interactions have no script errors')


if __name__ == '__main__':
    qa.run = journey
    qa.main()
