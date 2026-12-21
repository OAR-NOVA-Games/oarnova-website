import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectNoHorizontalOverflow, scrollThrough, switcher, watchErrors } from '../e2e/helpers'

for (const prefix of ['', '/fa']) {
  test(`the featured story leads, the rest follow newest first on ${prefix || '/'}`, async ({ page }) => {
    const errors = watchErrors(page)
    const order = [1, 4, 3, 2].map((n) => `${prefix}/news/fixture-${n}/`)
    const hrefs = (scope: string) => page.locator(`${scope} article :is(h2, h3) a`).evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    await page.goto(`${prefix}/news/`, { waitUntil: 'networkidle' })
    expect(await hrefs('main')).toEqual(order)
    // One large feature, then three compact titles, each once.
    await expect(page.locator('main article.lead')).toHaveCount(1)
    await expect(page.locator('main article.compact')).toHaveCount(3)
    await expect(page.locator('main time').nth(1)).toHaveText(prefix ? '۲۱ فروردین ۱۴۰۵' : '10 April 2026')
    await expect(page.locator('[data-preview]')).toHaveCount(0)
    await page.goto(`${prefix}/`)
    expect(await hrefs('#latest')).toEqual(order)
    // The lead is described by its title; compact thumbnails repeat their titles and stay silent.
    await expect(page.locator('#latest article.compact img[alt=""]')).toHaveCount(3)
    await scrollThrough(page)
    await expectNoHorizontalOverflow(page)
    expect(errors).toEqual([])
  })
}

test('choosing News on the news page closes the menu in both languages', async ({ page }, info) => {
  test.skip(info.project.name === 'desktop', 'the full navigation fits')
  for (const path of ['/news/', '/fa/news/']) {
    await page.goto(path, { waitUntil: 'networkidle' })
    await page.locator('.menu-btn').click()
    await page.locator('.panel [aria-current="page"]').click()
    await expect(page.locator('.menu-btn')).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('#mobile-menu')).toBeHidden()
    await expect(page.locator('html')).not.toHaveClass(/menu-open/)
    await expect(page.locator('.menu-btn')).toBeFocused()
  }
})

test('archive, story, language and back keep the same story', async ({ page }) => {
  await page.goto('/news/', { waitUntil: 'networkidle' })
  await page.locator('a[href="/news/fixture-3/"]').click()
  await expect(page.locator('h1')).toHaveText('Fixture story 3')
  await switcher(page, 'فارسی').click()
  await expect(page).toHaveURL('/fa/news/fixture-3/')
  await expect(page.locator('h1')).toHaveText('نوشتهٔ آزمایشی 3')
  await page.locator('nav ol a[href="/fa/news/"]').click()
  await expect(page).toHaveURL('/fa/news/')
  await page.goBack()
  await expect(page).toHaveURL('/fa/news/fixture-3/')
})

test('a story leads to the store page of its own subject', async ({ page }) => {
  const store = 'https://yarizan.oarnova.games'
  for (const prefix of ['', '/fa']) {
    const hint = prefix ? 0 : 1
    // Grade 1 is the subject: its own store page first, the studio page second, no cross-sell to itself.
    await page.goto(`${prefix}/news/fixture-3/`)
    const actions = page.locator('article footer .act')
    await expect(actions).toHaveCount(2)
    await expect(actions.nth(0)).toHaveClass(/primary/)
    await expect(actions.nth(0)).toHaveAttribute('href', `${store}/products/grade-1`)
    await expect(actions.nth(0).locator('small')).toHaveCount(hint)
    await expect(actions.nth(1)).toHaveAttribute('href', `${prefix}/games/yarizan/`)
    await expect(page.locator('article footer .grade')).toHaveCount(0)
    // An independent title leads to its own page and is introduced as separate from Grade 1.
    await page.goto(`${prefix}/news/fixture-1/`)
    await expect(actions.nth(0)).toHaveAttribute('href', `${store}/special-products/number-builder`)
    await expect(actions.nth(0).locator('small')).toHaveCount(hint)
    await expect(page.locator('article footer .grade a')).toHaveAttribute('href', `${store}/products/grade-1`)
  }
})

test('a story carries article metadata and related reading', async ({ page }) => {
  await page.goto('/fa/news/fixture-1/')
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
  expect(ld).toMatchObject({
    '@type': 'Article',
    datePublished: '2026-01-10T09:00:00+03:30',
    inLanguage: 'fa',
    mainEntityOfPage: 'https://oarnova.games/fa/news/fixture-1/',
  })
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://oarnova.games/fa/news/fixture-1/')
  await expect(page.locator('aside article')).toHaveCount(2)
  await expect(page.locator('article a[href="/fa/games/yarizan/"]')).toHaveCount(1)
  await page.goto('/games/yarizan/')
  await expect(page.locator('section[aria-labelledby="related-title"] article')).toHaveCount(2)
  await expect(page.locator('section[aria-labelledby="related-title"] article.lead a')).toHaveAttribute('href', '/news/fixture-1/')
})

test('entries that are not ready are a 404', async ({ page }) => {
  for (const slug of ['fixture-draft', 'fixture-future', 'fixture-untranslated', 'fixture-undated'])
    expect((await page.goto(`/news/${slug}/`))?.status(), slug).toBe(404)
})

test.describe('accessibility', () => {
  test.use({ reducedMotion: 'reduce' })
  test('archive and story pass axe', async ({ page }) => {
    for (const path of ['/news/', '/fa/news/fixture-1/', '/news/fixture-2/']) {
      await page.goto(path, { waitUntil: 'networkidle' })
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
        path,
      ).toEqual([])
    }
  })
})
