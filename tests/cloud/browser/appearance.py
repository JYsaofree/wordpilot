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
    p.evaluate("""() => {
      window.animationsSeen = []
      document.addEventListener('animationstart', e => animationsSeen.push(e.animationName))
    }""")
    tap('go practice')
    p.wait_for_timeout(400)
    check(p.evaluate("animationsSeen.includes('tabSlide')"), 'tabSlide runs on touch')
    check(p.locator('nav [aria-current=page]').inner_text() == '专项练习',
          'Active tab follows the selected practice view')
    tap('go home')
    tap('daily')
    p.wait_for_timeout(400)
    title = p.locator('.flash h1')
    y = title.bounding_box()['y']
    action = p.locator('[data-act=reveal]').bounding_box()['y']
    tap('reveal')
    p.wait_for_timeout(400)
    check(p.evaluate("animationsSeen.includes('gradeIn')"), 'gradeIn runs on touch')
    check(abs(y - title.bounding_box()['y']) < 1, 'Reveal keeps the word anchored')
    check(abs(action - p.locator('.grade2').bounding_box()['y']) < 1,
          'Reveal keeps the primary action anchored')
    tap('grade 2')
    p.wait_for_timeout(400)
    check(p.evaluate("document.documentElement.scrollWidth <= innerWidth"),
          'Next card fits viewport')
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
    p.locator('.dataInfo summary').tap()
    info = p.locator('.dataInfo').inner_text()
    check('云端' in info and 'supabase' not in info.lower() and '首尔' not in info,
          'Storage help describes what is saved without implementation details')
    check(not qa.errors, 'No unexpected requests or page errors')


if __name__ == '__main__':
    qa.run = journey
    qa.main()
