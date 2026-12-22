import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import sharp from 'sharp'
import { expectNoHorizontalOverflow, openMenu } from './helpers'

const goTo = (page: Page, i: number) =>
  page.evaluate((i) => {
    const j = document.querySelector<HTMLElement>('.journey')!
    window.scrollTo({ top: (i / 5) * (j.offsetHeight - document.querySelector<HTMLElement>('.hud')!.offsetHeight), behavior: 'instant' })
  }, i)
const open = async (page: Page, path = '/') => {
  await page.goto(path, { waitUntil: 'networkidle' })
  await expect(page.locator('.journey.live')).toBeAttached()
}
const shell = async (page: Page) => (await page.locator('.header .shell').boundingBox())!
const channel = (v: number) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)
const luminance = (r: number, g: number, b: number) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)

for (const path of ['/', '/fa/']) {
  test(`the glass header stays readable over every scene on ${path}`, async ({ page }) => {
    test.slow() // one screenshot per word and scene
    await open(page, path)
    // At rest: the pointer is away from the bar.
    await page.mouse.move(10, page.viewportSize()!.height - 10)
    for (const [i, id] of ['origin', 'dooma', 'chista', 'yarizan', 'tabletop', 'nova'].entries()) {
      await goTo(page, i)
      await expect(page.locator('.chapter.current')).toHaveAttribute('id', id)
      await expect(page.locator('.header')).toHaveClass(/cinema/)
      if (i && i < 5) await expect(page.locator('.header')).toHaveClass(new RegExp(`at-${id}`))
      await page.waitForTimeout(700)
      // The pane is clear glass; each word sits on its own lens. What is behind every word of the bar, in its own box,
      // with the letters and the mark made invisible.
      const boxes = await page.$$eval('.header .row :is(.word, .nav-link, .lang)', (els) =>
        els
          .filter((e) => (e as HTMLElement).offsetParent)
          .map((e) => e.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number }),
      )
      expect(boxes.length).toBeGreaterThan(1)
      for (const clip of boxes) {
        const png = await page.screenshot({
          clip,
          style:
            '.header .row *{color:transparent!important;-webkit-text-fill-color:transparent!important;border-color:transparent!important;transition:none!important} .header .row img{visibility:hidden}',
        })
        const raw = await sharp(png).removeAlpha().raw().toBuffer()
        let brightest = 0
        let darkest = 1
        for (let p = 0; p < raw.length; p += 3) {
          const l = luminance(raw[p]!, raw[p + 1]!, raw[p + 2]!)
          brightest = Math.max(brightest, l)
          darkest = Math.min(darkest, l)
        }
        // On YariZan the words are ink (#4a3020, the lightest) over paper; elsewhere #d6dae2, the darkest light text.
        const ratio = id === 'yarizan' ? (darkest + 0.05) / (luminance(74, 48, 32) + 0.05) : (luminance(214, 218, 226) + 0.05) / (brightest + 0.05)
        expect(ratio, `${id} contrast`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })

  test(`floats over the journey and becomes a compact bar after it on ${path}`, async ({ page }) => {
    await open(page, path)
    const width = page.viewportSize()!.width
    const floating = await shell(page)
    expect(floating.x).toBeGreaterThanOrEqual(8)
    expect(floating.y).toBeGreaterThanOrEqual(8)
    const main = await page.evaluate(() => document.querySelector('main')!.getBoundingClientRect().top + scrollY)
    await page.locator('.skip-studio').click()
    await expect.poll(async () => (await shell(page)).width).toBe(width)
    await expect(page.locator('.header')).not.toHaveClass(/cinema/)
    const compact = await shell(page)
    expect(compact.height).toBeLessThan(floating.height)
    expect(await page.evaluate(() => document.querySelector('main')!.getBoundingClientRect().top + scrollY), 'content did not move').toBe(main)
    await page.goto(`${path}about/`)
    expect(await shell(page)).toMatchObject({ x: 0, y: 0, width, height: compact.height })
    await expectNoHorizontalOverflow(page)
  })
}

test('the clear glass turns solid under the pointer and for the keyboard', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'pointer hover')
  await open(page)
  await goTo(page, 3)
  const alpha = () => page.locator('.header .shell').evaluate((e) => Number(/[\d.]+(?=\)$)/.exec(getComputedStyle(e).backgroundColor)?.[0] ?? 1))
  await page.mouse.move(10, 600)
  await expect.poll(alpha).toBeLessThan(0.1)
  await page.locator('.header .nav-link').first().hover()
  await expect.poll(alpha).toBeGreaterThan(0.95)
  await page.mouse.move(10, 600)
  await expect.poll(alpha).toBeLessThan(0.1)
  await page.locator('.header .identity').focus()
  await expect.poll(alpha).toBeGreaterThan(0.95)
})

test('an opaque header replaces the glass when less transparency is preferred', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium can emulate the preference')
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] })
  await page.goto('/')
  const style = await page.locator('.header .shell').evaluate((e) => [getComputedStyle(e).backdropFilter, getComputedStyle(e).backgroundColor])
  expect(style).toEqual(['none', 'rgb(7, 11, 18)'])
})

test('the menu covers the screen, hides the orbit and passes axe in both languages', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'the full navigation fits')
  test.slow() // two journeys and two audits
  for (const [path, name, dir] of [
    ['/', 'Menu', 'ltr'],
    ['/fa/', 'منو', 'rtl'],
  ] as const) {
    await open(page, path)
    await goTo(page, 3)
    if (dir === 'ltr') await openMenu(page)
    else await page.getByRole('button', { name: 'باز کردن منو' }).click()
    const panel = (await page.locator('.panel').boundingBox())!
    expect([panel.x, panel.y, panel.width]).toEqual([0, 0, page.viewportSize()!.width])
    expect(panel.height).toBeGreaterThanOrEqual(page.viewportSize()!.height)
    await expect(page.locator('.orbit')).toBeHidden()
    await page.waitForTimeout(900)
    const links = page.getByRole('navigation', { name, exact: true }).getByRole('link')
    for (const link of await links.all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    const word = await links.first().evaluate((a) => {
      const r = document.createRange()
      r.selectNodeContents(a)
      return r.getBoundingClientRect().left + r.getBoundingClientRect().width / 2
    })
    expect(word < page.viewportSize()!.width / 2).toBe(dir === 'ltr')
    const { violations } = await new AxeBuilder({ page }).include('.header').analyze()
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    // Turning the device to a wide screen closes the menu.
    const size = page.viewportSize()!
    await page.setViewportSize({ width: 1200, height: 800 })
    await expect(page.locator('html')).not.toHaveClass(/menu-open/)
    await page.setViewportSize(size)
  }
})

test('choosing the page already on screen closes the menu and returns focus to its button', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'the full navigation fits')
  test.slow() // six pages, twice each
  const button = page.locator('.menu-btn')
  const closed = async () => {
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('#mobile-menu')).toBeHidden()
    await expect(page.locator('html')).not.toHaveClass(/menu-open/)
    await expect(button).toBeFocused()
  }
  for (const path of ['/games/', '/about/', '/contact/', '/fa/games/', '/fa/about/', '/fa/contact/']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    await button.click()
    await page.locator('.panel [aria-current="page"]').click()
    await closed()
    await expect(page).toHaveURL(path)
    // Keyboard activation too.
    await button.click()
    await page.locator('.panel [aria-current="page"]').press('Enter')
    await closed()
  }
  // A modified click is for a new tab: the menu stays as it is. The test cancels the click so no tab opens.
  await button.click()
  await page.evaluate(() => {
    addEventListener('click', (e) => e.preventDefault(), { capture: true, once: true })
    document.querySelector('.panel [aria-current="page"]')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }))
  })
  await expect(button).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('html')).toHaveClass(/menu-open/)
  // A section page leads to its index: real navigation, which closes the menu as before.
  await page.goto('/games/dooma/', { waitUntil: 'networkidle' })
  await button.click()
  await page.locator('.panel [aria-current="page"]').click()
  await expect(page).toHaveURL('/games/')
  await expect(button).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('html')).not.toHaveClass(/menu-open/)
})

test('the spark at the end of the footer leads back to the top', async ({ page }) => {
  for (const path of ['/', '/fa/games/']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    const spark = page.locator('footer .spark')
    await spark.scrollIntoViewIfNeeded()
    const box = (await spark.boundingBox())!
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
    // The curve ends in the spark, in both directions.
    const off = await page.evaluate(() => {
      const line = document.querySelector('footer .arc path')!.getBoundingClientRect()
      const s = document.querySelector('footer .spark')!.getBoundingClientRect()
      const end = document.dir === 'rtl' || document.documentElement.dir === 'rtl' ? line.left : line.right
      return Math.hypot(end - (s.left + s.width / 2), line.top - (s.top + s.height / 2))
    })
    expect(off).toBeLessThan(6) // Firefox counts the line width
    await spark.click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  }
})
