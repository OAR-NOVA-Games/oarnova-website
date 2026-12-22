import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import { expectNoHorizontalOverflow, openMenu, switcher, watchErrors } from './helpers'

const ids = ['origin', 'dooma', 'chista', 'yarizan', 'tabletop', 'nova']
const live = (page: Page) => expect(page.locator('.journey.live')).toBeAttached()
const open = async (page: Page, path = '/') => {
  await page.goto(path, { waitUntil: 'networkidle' })
  await live(page)
}
/** Scroll offset of a stop, from the journey's own box. */
const offset = (page: Page, i: number) =>
  page.evaluate((i) => {
    const j = document.querySelector<HTMLElement>('.journey')!
    return (i / 5) * (j.offsetHeight - document.querySelector<HTMLElement>('.hud')!.offsetHeight)
  }, i)
const goTo = async (page: Page, i: number) => page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), await offset(page, i))
const expectChapter = async (page: Page, i: number) => {
  await expect(page.locator('.chapter.current')).toHaveAttribute('id', ids[i]!)
  await expect(page.locator('.orbit [aria-current]')).toHaveAttribute('href', new RegExp(`#${ids[i]}$`))
}
/** The router scrolls after the page transition; a test must not race it. */
const settled = (page: Page) => expect(page.locator('.page-enter-active, .page-leave-active')).toHaveCount(0)
const y = (page: Page) => page.evaluate(() => window.scrollY)

for (const path of ['/', '/fa/']) {
  test.describe(`journey on ${path}`, () => {
    test('every stop shows its chapter with reachable, uncovered actions', async ({ page }) => {
      const errors = watchErrors(page)
      await open(page, path)
      for (const i of [0, 1, 2, 3, 4, 5, 2, 0]) {
        await goTo(page, i)
        await expectChapter(page, i)
        const covered = await page.locator(`#${ids[i]} .act`).evaluateAll((els) =>
          els
            .filter((e) => {
              const r = e.getBoundingClientRect()
              const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
              return r.height < 44 || r.left < 0 || r.right > innerWidth || !e.contains(hit)
            })
            .map((e) => e.textContent),
        )
        expect(covered, ids[i]).toEqual([])
        // Text and orbit never overlap.
        const gap = await page.evaluate((id) => {
          const rights = [...document.querySelectorAll(`#${id} .text > :not(.actions), #${id} .act`)].map((e) => {
            const range = document.createRange()
            range.selectNodeContents(e)
            // Hidden screen-reader text has no visual extent.
            const text = e.matches('.act') ? [e.getBoundingClientRect()] : [...range.getClientRects()]
            return Math.max(0, ...text.map((r) => r.right))
          })
          const stops = [...document.querySelectorAll('.stop')].map((s) => s.getBoundingClientRect().left)
          return Math.min(...stops) - Math.max(...rights)
        }, ids[i])
        expect(gap, `${ids[i]} text to orbit`).toBeGreaterThanOrEqual(0)
      }
      await expectNoHorizontalOverflow(page)
      expect(errors).toEqual([])
    })

    test('the orbit stays on the physical right with 44px targets', async ({ page }) => {
      await open(page, path)
      for (const stop of await page.locator('.stop').all()) {
        const box = (await stop.boundingBox())!
        expect(box.x).toBeGreaterThan(page.viewportSize()!.width * 0.75)
        expect(box.width).toBeGreaterThanOrEqual(44)
        expect(box.height).toBeGreaterThanOrEqual(44)
      }
      await page.locator('.stop').nth(4).click()
      await expect(page).toHaveURL(/#tabletop$/)
      await expectChapter(page, 4)
      await expect.poll(async () => Math.abs((await y(page)) - (await offset(page, 4)))).toBeLessThan(40)
    })
  })
}

test('deep links, the old #work anchor and refresh land on their chapter', async ({ page }) => {
  for (const [hash, i] of [
    ['#chista', 2],
    ['#tabletop', 4],
    ['#work', 1],
  ] as const) {
    await page.goto('about:blank')
    await open(page, `/${hash}`)
    await expectChapter(page, i)
  }
  await goTo(page, 3)
  await expectChapter(page, 3)
  await page.reload({ waitUntil: 'networkidle' })
  await live(page)
  await expectChapter(page, 3)
  // A key pressed while the page starts is not a navigation.
  await page.reload({ waitUntil: 'commit' })
  await page.keyboard.press('Shift')
  await page.waitForLoadState('networkidle')
  await live(page)
  await expectChapter(page, 3)
  // A link to the chapter in the address bar still works after a refresh.
  await page.locator('.stop').nth(1).click()
  await expectChapter(page, 1)
})

test('links from inner pages and browser back reach the right place', async ({ page }) => {
  await page.goto('/about/', { waitUntil: 'networkidle' })
  await page.goto('/games/dooma/', { waitUntil: 'networkidle' })
  await openMenu(page)
  await page
    .locator('header')
    .getByRole('link', { name: /Board Games/ })
    .filter({ visible: true })
    .click()
  await expect(page).toHaveURL('/platforms/meepluna/')
  await settled(page)
  await page.locator('main a[href="/#tabletop"]').click()
  await live(page)
  await expectChapter(page, 4)
  await settled(page)
  await goTo(page, 1)
  await expectChapter(page, 1)
  await page.locator('#dooma [data-action="discover"]').click()
  await expect(page).toHaveURL('/games/dooma/')
  await settled(page)
  await page.goBack()
  await live(page)
  await expectChapter(page, 1)
})

test('the language switch keeps the chapter', async ({ page }) => {
  await open(page)
  await goTo(page, 2)
  await expectChapter(page, 2)
  await switcher(page, 'فارسی').click()
  await expect(page).toHaveURL('/fa/#chista')
  await live(page)
  await expectChapter(page, 2)
})

test('playback is opt-in and ends when the visitor takes over', async ({ page }) => {
  await open(page)
  await page.waitForTimeout(600)
  expect(await y(page)).toBe(0)
  const play = page.locator('[data-play]')
  const takeOver = [
    () => page.mouse.wheel(0, 10),
    () => page.keyboard.press('Escape'),
    () => page.locator('.orbit .stop').first().focus(),
    () => page.locator('.chapter.current .actions').dispatchEvent('pointerover'),
  ]
  // Mobile Chromium has no wheel input in Playwright's touch emulation.
  for (const act of test.info().project.name === 'mobile' ? takeOver.slice(1) : takeOver) {
    await play.click()
    await expect(play).toContainText('Pause')
    const from = await y(page)
    await expect.poll(() => y(page)).toBeGreaterThan(from)
    await act()
    await expect(play).toContainText('Play the journey')
    await page.waitForTimeout(150)
    const rest = await y(page)
    await page.waitForTimeout(250)
    expect(await y(page)).toBe(rest)
  }
})

test('skip to studio leaves the journey, stops playback and moves focus', async ({ page }) => {
  await open(page)
  await page.locator('[data-play]').click()
  await page.locator('.skip-studio').click()
  await expect(page.locator('#studio-title')).toBeFocused()
  await expect(page.locator('#studio-title')).toBeInViewport()
  const title = (await page.locator('#studio-title').boundingBox())!
  const header = (await page.locator('header.header').boundingBox())!
  expect(title.y).toBeGreaterThanOrEqual(header.y + header.height)
  const at = await y(page)
  await page.waitForTimeout(300)
  expect(await y(page)).toBe(at)
})

test('content below the journey never changes its scroll range', async ({ page }) => {
  await open(page)
  await goTo(page, 3)
  await expectChapter(page, 3)
  const before = await page.locator('.trail').getAttribute('style')
  await page.evaluate(() => document.querySelector('#studio')!.insertAdjacentHTML('beforeend', '<div style="height:1000px"></div>'))
  await page.evaluate(() => window.dispatchEvent(new Event('resize')))
  await expectChapter(page, 3)
  expect(await page.locator('.trail').getAttribute('style')).toBe(before)
})

test('tabbing into an off-screen chapter brings it on screen', async ({ page, browserName }, info) => {
  test.skip(browserName === 'webkit', 'Safari moves Tab to links only with a system setting')
  test.skip(info.project.name === 'mobile', 'no hardware keyboard on the phone profile')
  await open(page)
  await page.locator('#origin .act').focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('#dooma [data-action="discover"]')).toBeFocused()
  await expectChapter(page, 1)
})

test('Meepluna leads to its platform page', async ({ page }) => {
  await open(page, '/fa/')
  await goTo(page, 4)
  await page.locator('#tabletop [data-action="explore"]').click()
  await expect(page).toHaveURL('/fa/platforms/meepluna/')
})

test('every world around the emblem returns to its chapter', async ({ page }) => {
  await open(page)
  for (const i of [1, 2, 3, 4]) {
    await goTo(page, 5)
    await expectChapter(page, 5)
    await page
      .locator('.planet')
      .nth(i - 1)
      .click()
    await expectChapter(page, i)
    await expect.poll(async () => Math.abs((await y(page)) - (await offset(page, i)))).toBeLessThan(40)
  }
})

test('the props between chapters follow the scroll position both ways and leave nothing behind', async ({ page }) => {
  const errors = watchErrors(page)
  await open(page)
  const shown = () =>
    page
      .locator('.transit .plate > *')
      .evaluateAll((els) => els.filter((e) => getComputedStyle(e).visibility === 'visible').map((e) => e.getAttribute('class')))
  const at = async (t: number, props: unknown) => {
    await goTo(page, t)
    await expect.poll(shown, `at ${t}`).toEqual(props)
  }
  await at(1.4, ['star'])
  await at(2.1, ['shard'])
  await at(2.25, ['pane'])
  await at(3.7, ['trail-path', 'wake'])
  await at(3.95, expect.arrayContaining(['wake', 'edge']))
  for (const t of [5, 4.2, 3, 2, 1, 0]) await at(t, [])
  await at(3.7, ['trail-path', 'wake'])
  await expect(page.locator('.transit [fill]')).toHaveCount(0)
  expect(errors).toEqual([])
})

/** What is visible: the travelling objects, the patches over their places, and Dooma's centre O on the board. */
const liftState = (page: Page) =>
  page.evaluate(() => {
    const seen = (s: string) => getComputedStyle(document.querySelector(s)!).visibility === 'visible'
    return {
      lifts: [...document.querySelectorAll('.lifts > *')]
        .filter((e) => getComputedStyle(e).visibility === 'visible')
        .map((e) => e.classList[e.classList.length - 1]),
      patches: [...document.querySelectorAll('.scene .patch')]
        .filter((e) => getComputedStyle(e).visibility === 'visible')
        .map((e) => (e as HTMLElement).dataset.lift),
      piece: seen('.c-dooma .tile:nth-of-type(5) .piece'),
    }
  })
const liftAt = async (page: Page, t: number, lifts: string[], patches: string[], piece: boolean) => {
  await goTo(page, t)
  // Two frames: the journey has drawn this position (states before and after a flight can look alike).
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await expect.poll(() => liftState(page), `at ${t}`).toEqual({ lifts, patches, piece })
}
/** The first scroll fetches the cut-outs; wait until they and the patches are decoded. */
const liftsReady = async (page: Page) => {
  await goTo(page, 0.02)
  await expect(page.locator('.lifts img:not([data-ready]), .scene .patch:not([data-ready])')).toHaveCount(0)
}
/** Images on screen that failed: a broken-image box would show. */
const broken = (page: Page) =>
  page.evaluate(
    () => [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src') && getComputedStyle(i).visibility === 'visible').length,
  )

test('an object lifted from a plate is never shown twice and leaves no hole', async ({ page }) => {
  test.slow() // twenty positions of the journey
  await open(page)
  await liftsReady(page)
  const at = (t: number, lifts: string[], patches: string[], piece: boolean) => liftAt(page, t, lifts, patches, piece)
  for (const order of [
    [0, 0.3, 1, 1.3, 2, 3, 3.5, 4, 4.6, 5],
    [5, 4.6, 4, 3.5, 3, 2, 1.3, 1, 0.3, 0],
  ])
    for (const t of order) {
      const states: Record<number, [string[], string[], boolean]> = {
        0: [[], [], true],
        0.3: [['energy', 'fragment'], ['fragment'], true],
        1: [[], ['fragment'], true],
        1.3: [['carry'], ['fragment'], false],
        2: [[], ['fragment'], false],
        3: [[], ['fragment'], false],
        3.5: [['plane'], ['fragment', 'plane'], false],
        4: [[], ['fragment', 'plane'], false],
        4.6: [['meeple'], ['fragment', 'plane'], false],
        5: [[], ['fragment', 'plane'], false],
      }
      await at(t, ...states[t]!)
    }
})

test.describe('the painted object stays until its cut-out is ready', () => {
  test.skip(({ isMobile }) => !!isMobile, 'one viewport is enough: the logic does not depend on it')
  const lift = /\/media\/journey\/(lift|patch)-[a-z]+\.webp$/

  test('failed cut-outs and patches leave the plates whole, with no broken images', async ({ page }) => {
    test.slow() // eleven positions of the journey
    await page.route(lift, (route) => route.abort())
    await open(page)
    for (const t of [0.02, 0.3, 1.3, 2, 3.5, 4.6, 5, 4.6, 3.5, 0.3, 0]) {
      // Dooma's O is not an image: it still travels.
      await liftAt(page, t, t === 1.3 ? ['carry'] : [], [], t < 1.06)
      expect(await broken(page), `at ${t}`).toBe(0)
    }
  })

  test('a slow cut-out is never waited for in flight: fast scroll, reverse, then the lift once it is ready', async ({ page }) => {
    let release!: () => void
    const gate = new Promise<void>((r) => (release = r))
    await page.route(lift, async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await live(page)
    // Cold, and straight into the flights before anything has arrived: the plates keep their objects.
    await liftAt(page, 0.3, [], [], true)
    await liftAt(page, 3.5, [], [], false)
    await liftAt(page, 0, [], [], true)
    release()
    await expect(page.locator('.lifts img:not([data-ready]), .scene .patch:not([data-ready])')).toHaveCount(0)
    // Arriving during a flight does not start it halfway…
    await liftAt(page, 0.3, [], [], true)
    // …the next one, entered from outside, lifts the object.
    await liftAt(page, 0, [], [], true)
    await liftAt(page, 0.3, ['energy', 'fragment'], ['fragment'], true)
    await liftAt(page, 3.5, ['plane'], ['fragment', 'plane'], false)
  })

  test('a deep link into a later chapter fetches the cut-outs and lifts once they are ready', async ({ page }) => {
    let release!: () => void
    const gate = new Promise<void>((r) => (release = r))
    await page.route(lift, async (route) => {
      await gate
      await route.continue()
    })
    await page.goto('/#yarizan', { waitUntil: 'domcontentloaded' })
    await live(page)
    await expect(page.locator('.chapter.current')).toHaveAttribute('id', 'yarizan')
    await liftAt(page, 3.5, [], [], false)
    release()
    await expect(page.locator('.lifts img:not([data-ready]), .scene .patch:not([data-ready])')).toHaveCount(0)
    await liftAt(page, 3, [], ['fragment'], false)
    await liftAt(page, 3.5, ['plane'], ['fragment', 'plane'], false)
    await liftAt(page, 4.6, ['meeple'], ['fragment', 'plane'], false)
  })

  test('no cut-out or patch comes with the page; all wait for the first scroll', async ({ page }) => {
    const asked: string[] = []
    page.on('request', (r) => lift.test(r.url()) && asked.push(r.url().split('/').pop()!))
    await open(page)
    expect(asked).toEqual([])
    await liftsReady(page)
    expect(asked).toHaveLength(5)
  })
})

test('each incoming scene grows over the previous one both ways, with no jump at the midpoint', async ({ page }) => {
  test.setTimeout(150_000) // fifty full-page frames
  await open(page)
  await page.locator('.effects').click() // a still field, so only the scenes change between frames
  // Every plate is there before the first picture: on the live stage they all lie in the viewport.
  await expect
    .poll(() =>
      page.locator('.scene .art').evaluateAll((els) => els.every((e) => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth > 0)),
    )
    .toBe(true)
  await page.addStyleTag({ content: '.transit, .lifts, .text, .bar, .orbit { visibility: hidden !important }' })
  let before: { t: number; x: Buffer } | undefined
  const frame = async (t: number) => {
    await goTo(page, t)
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    // WebKit may present a position a frame late: another position counts once its picture is another one.
    for (;;) {
      const x = await sharp(await page.screenshot({ scale: 'css' }))
        .resize(240)
        .removeAlpha()
        .raw()
        .toBuffer()
      if (before && before.t !== t && before.x.equals(x)) continue
      before = { t, x }
      return x
    }
  }
  // Of the pixels that differ between the two stops, the share that already shows the incoming one.
  const shown = (a: Buffer, b: Buffer, x: Buffer) => {
    let differ = 0
    let incoming = 0
    for (let p = 0; p < a.length; p += 3) {
      const d = (u: Buffer, q: number) => Math.abs(u[q]! - x[q]!)
      const da = d(a, p) + d(a, p + 1) + d(a, p + 2)
      const db = d(b, p) + d(b, p + 1) + d(b, p + 2)
      if (Math.abs(a[p]! - b[p]!) + Math.abs(a[p + 1]! - b[p + 1]!) + Math.abs(a[p + 2]! - b[p + 2]!) < 30) continue
      differ++
      if (db < da) incoming++
    }
    return incoming / differ
  }
  for (let i = 0; i < 5; i++) {
    const [a, b] = [await frame(i), await frame(i + 1)]
    for (const order of [
      [0.35, 0.45, 0.49, 0.51],
      [0.51, 0.49, 0.45, 0.35],
    ]) {
      const s: Record<number, number> = {}
      for (const f of order) s[f] = shown(a, b, await frame(i + f))
      expect(s[0.45]! - s[0.35]!, `${ids[i + 1]} is visible before the midpoint (${order[0]} first)`).toBeGreaterThan(0.1)
      expect(Math.abs(s[0.51]! - s[0.49]!), `${ids[i + 1]} does not jump at the midpoint (${order[0]} first)`).toBeLessThan(0.25)
    }
  }
})

test('the light in the window is where the plate shows one', async ({ page }) => {
  await open(page)
  await goTo(page, 2.25)
  const gap = await page.evaluate(() => {
    const art = document.querySelector<HTMLImageElement>('.c-chista .art')!
    const pane = document.querySelector('.transit .pane')!.getBoundingClientRect()
    const k = Math.max(art.offsetWidth / 1672, art.offsetHeight / 941)
    const pos = parseFloat(getComputedStyle(art).objectPosition) / 100
    return Math.abs(pane.left + pane.width / 2 - ((art.offsetWidth - 1672 * k) * pos + 590 * k))
  })
  expect(gap).toBeLessThan(2)
})

test('switching to the live stage and scrolling through it shift no layout', async ({ page }) => {
  test.slow() // two whole journeys
  await page.addInitScript(() => {
    const w = window as unknown as { cls: number }
    w.cls = 0
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) w.cls += (e as unknown as { value: number }).value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  for (const path of ['/', '/fa/#chista']) {
    await page.goto('about:blank')
    await open(page, path)
    for (const i of [1, 2, 3, 4, 5]) {
      await goTo(page, i)
      await expectChapter(page, i)
    }
    expect(await page.evaluate(() => (window as unknown as { cls: number }).cls)).toBeLessThan(0.05)
  }
})

test('ten route changes leave no triggers, stages or scroll behaviour behind', async ({ page }) => {
  test.slow()
  const errors = watchErrors(page)
  await open(page)
  const triggers = await page.evaluate(() => window.__oarMotion!.triggers())
  for (let i = 0; i < 5; i++) {
    await goTo(page, 1)
    await expectChapter(page, 1)
    await page.locator('#dooma [data-action="discover"]').click()
    await expect(page).toHaveURL('/games/dooma/')
    await expect(page.locator('.journey')).toHaveCount(0)
    await page.locator('header .identity').click()
    await expect(page).toHaveURL('/')
    await live(page)
    await settled(page)
  }
  await expect.poll(() => page.evaluate(() => [window.__oarMotion!.triggers(), window.__oarMotion!.orphans()])).toEqual([triggers, 0])
  expect(errors).toEqual([])
})

test('the live stage passes axe at a dark and a light chapter', async ({ page }, info) => {
  test.slow() // four audits
  test.skip(info.project.name === 'tablet', 'desktop and mobile cover the layouts')
  await open(page)
  for (const i of [0, 3]) {
    await goTo(page, i)
    await expectChapter(page, i)
    const { violations } = await new AxeBuilder({ page }).include('.journey').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
  }
})

test.describe('plain sections', () => {
  const stacked = async (page: Page) => {
    const tops = await page.locator('.chapter').evaluateAll((s) => s.map((e) => e.getBoundingClientRect().top + window.scrollY))
    const bottoms = await page.locator('.chapter').evaluateAll((s) => s.map((e) => e.getBoundingClientRect().bottom + window.scrollY))
    tops.slice(1).forEach((top, i) => expect(Math.abs(top - bottoms[i]!)).toBeLessThan(2))
    await expect(page.locator('.journey.live')).toHaveCount(0)
    await expect(page.locator('[data-play]')).toHaveCount(0)
  }

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })
    test('are unpinned and the orbit follows', async ({ page }) => {
      await page.goto('/', { waitUntil: 'networkidle' })
      await stacked(page)
      await page.locator('.stop').nth(3).click()
      await expectChapter(page, 3)
    })
  })

  test('are used on short landscape screens and at 200% zoom', async ({ page }) => {
    for (const size of [
      { width: 683, height: 384 },
      { width: 844, height: 390 },
    ]) {
      await page.setViewportSize(size)
      await page.goto('/fa/', { waitUntil: 'networkidle' })
      await stacked(page)
      await expectNoHorizontalOverflow(page)
    }
  })

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false })
    test('keep every chapter, link and heading', async ({ page }) => {
      await page.goto('/')
      await expect(page.locator('.chapter')).toHaveCount(6)
      for (const id of ids) await expect(page.locator(`#${id}-title`)).toBeVisible()
      await page.locator('.stop').nth(2).click()
      await expect(page.locator('#chista-title')).toBeInViewport()
    })
  })

  test('each chapter still comes on screen when the app bundle never loads', async ({ page }) => {
    await page.route(/\/_nuxt\/.*\.js(\?.*)?$/, (route) => route.abort())
    await page.goto('/')
    for (const i of [0, 1, 3, 5]) {
      await goTo(page, i)
      const onTop = await page.evaluate(() => document.elementFromPoint(40, innerHeight * 0.6)?.closest('.chapter')?.id)
      expect(onTop).toBe(ids[i])
    }
  })
})
