import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { expectNoHorizontalOverflow, scrollThrough, switcher, watchErrors } from '../e2e/helpers'

for (const prefix of ['', '/fa']) {
  test(`stories appear newest first on ${prefix || '/'}`, async ({ page }) => {
    const errors = watchErrors(page)
    await page.goto(`${prefix}/news/`, { waitUntil: 'networkidle' })
    const links = page.locator('main article h2 a')
    expect(await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual([4, 3, 2, 1].map((n) => `${prefix}/news/fixture-${n}/`))
    await expect(page.locator('main time').first()).toHaveText(prefix ? '۲۱ فروردین ۱۴۰۵' : '10 April 2026')
    await expect(page.locator('[data-preview]')).toHaveCount(0)
    await page.goto(`${prefix}/`)
    await expect(page.locator('#latest article')).toHaveCount(3)
    await scrollThrough(page)
    await expectNoHorizontalOverflow(page)
    expect(errors).toEqual([])
  })
}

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
