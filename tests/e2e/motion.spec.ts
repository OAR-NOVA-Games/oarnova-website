import { expect, test } from '@playwright/test'
import { AT_REST, hiddenIntro, hydrated, openMenu, scrollThrough, switcher, watchErrors } from './helpers'

test.describe('GSAP motion', () => {
  test('runs on the game page and settles every animated element', async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto('/games/dooma/', { waitUntil: 'networkidle' })
    await hydrated(page)
    const first = page.locator('h1[data-intro]')
    if (test.info().project.name === 'mobile') {
      // Phones skip the entrance (fast LCP): the hero is never touched by GSAP.
      await expect(first).not.toHaveAttribute('style', /transform/)
    } else {
      // The heading was driven by GSAP (inline transform) and came to rest.
      await expect(first).toHaveAttribute('style', /transform/)
      await expect.poll(() => first.evaluate((el) => getComputedStyle(el).transform)).toMatch(AT_REST)
    }
    await scrollThrough(page)
    expect(await hiddenIntro(page)).toBe(0)
    expect(errors).toEqual([])
  })

  test('ScrollTriggers are destroyed on client-side navigation', async ({ page }, info) => {
    test.skip(info.project.name === 'mobile', 'covered by desktop and tablet')
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.waitForFunction(() => (window.__oarMotion?.contexts ?? 0) >= 3)
    expect(await page.evaluate(() => window.__oarMotion!.triggers())).toBeGreaterThan(0)
    await openMenu(page)
    await page
      .locator('header')
      .getByRole('link', { name: /^studio$/i })
      .filter({ visible: true })
      .click()
    await expect(page).toHaveURL('/about/')
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => window.__oarMotion!.orphans())).toBe(0)
    await switcher(page, 'فارسی').click()
    await expect(page).toHaveURL('/fa/about/')
    await page.waitForTimeout(800)
    expect(await page.evaluate(() => window.__oarMotion!.orphans())).toBe(0)
  })

  test('does not hijack or pin scrolling', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.evaluate(() => window.scrollTo(0, 1500))
    await page.waitForTimeout(300)
    expect(await page.evaluate(() => Math.round(window.scrollY))).toBe(1500)
    expect(await page.locator('.pin-spacer').count()).toBe(0)
  })
})

test('phones paint the hero without waiting for JavaScript', async ({ page }, info) => {
  test.skip(info.project.name !== 'mobile')
  await page.route(/\/_nuxt\/.*\.js(\?.*)?$/, (route) => route.abort())
  await page.goto('/about/', { waitUntil: 'domcontentloaded' })
  expect(await hiddenIntro(page)).toBe(0)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('skips GSAP and shows final states immediately', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    expect(await page.evaluate(() => window.__oarMotion)).toBeUndefined()
    expect(await hiddenIntro(page)).toBe(0)
    await expect(page.locator('#origin-title')).toBeVisible()
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('content is complete and visible', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('#origin-title')).toBeVisible()
    for (const id of ['#dooma-title', '#chista-title', '#yarizan-title', '#tabletop-title', '#nova-title']) await expect(page.locator(id)).toBeAttached()
    expect(await hiddenIntro(page)).toBe(0)
    await expect(page.locator('a[href="mailto:info@oarnova.games"]').first()).toBeAttached()
  })
})

test.describe('motion gate fallback', () => {
  test('reveals content when the app bundle never loads', async ({ page }) => {
    await page.route(/\/_nuxt\/.*\.js(\?.*)?$/, (route) => route.abort())
    await page.goto('/about/')
    // Wide screens hold the intro for GSAP; without it the 3 s failsafe still reveals everything.
    if (test.info().project.name !== 'mobile') expect(await hiddenIntro(page)).toBeGreaterThan(0)
    await page.waitForTimeout(3400)
    expect(await hiddenIntro(page)).toBe(0)
  })
})
