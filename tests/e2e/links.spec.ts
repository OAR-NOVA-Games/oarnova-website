import { expect, test } from '@playwright/test'

import { productActions, products } from '../../app/content/products'
import { hydrated } from './helpers'

const destinations = [
  ...Object.values(products).flatMap((p) => productActions(p).filter((a) => a.external)),
  { href: products.yarizan.store!.legal }, // footer
]
const sites = {
  dooma: 'https://dooma.oarnova.games',
  chista: 'https://chista.oarnova.games',
  yarizan: 'https://yarizan.oarnova.games',
}

for (const route of ['/', '/fa/']) {
  test(`journey chapters link to the approved destinations only on ${route}`, async ({ page }) => {
    await page.goto(route)
    const fa = route === '/fa/' ? '/fa' : ''
    const href = (chapter: string, action: string) => page.locator(`#${chapter} [data-action="${action}"]`)
    for (const g of ['dooma', 'chista'] as const) {
      await expect(href(g, 'discover')).toHaveAttribute('href', `${fa}/games/${g}/`)
      await expect(href(g, 'website')).toHaveAttribute('href', sites[g])
    }
    await expect(href('yarizan', 'get')).toHaveAttribute('href', 'https://yarizan.oarnova.games/products')
    await expect(href('yarizan', 'learn')).toHaveAttribute('href', `${fa}/games/yarizan/`)
    await expect(href('yarizan', 'download')).toHaveAttribute('href', 'https://yarizan.oarnova.games/download')
    for (const a of await page.locator('a[href^="http"]').all()) {
      expect(destinations.map((d) => d.href)).toContain(await a.getAttribute('href'))
      await expect(a).toHaveAttribute('rel', /noopener/)
    }
    // Pages in another language say so on the link.
    await expect(page.locator('#yarizan small')).toHaveText(fa ? [] : ['Persian storefront', 'Download page in Persian'])
    // Meepluna has no verified site yet: it leads to its page here and nowhere else.
    await expect(page.locator('#tabletop .text a')).toHaveCount(1)
    await expect(href('tabletop', 'explore')).toHaveAttribute('href', `${fa}/platforms/meepluna/`)
    await expect(page.locator('a[href*="meepluna.oarnova"]')).toHaveCount(0)
  })
}

for (const route of ['/games/', '/fa/games/']) {
  test(`game links point at the permanent sites on ${route}`, async ({ page }) => {
    await page.goto(route)
    for (const [slug, url] of Object.entries(sites)) {
      const link = page.locator(`a[data-game-url="${slug}"]`).first()
      await expect(link).toHaveAttribute('href', url)
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', /noopener/)
    }
    const hrefs = await page.locator('a[href^="http"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
    for (const h of hrefs) expect([...Object.values(sites), ...destinations.map((d) => d.href)]).toContain(h)
  })
}

for (const [slug, url] of Object.entries(sites)) {
  test(`detail page ${slug} links to ${url}`, async ({ page }) => {
    for (const prefix of ['', '/fa']) {
      await page.goto(`${prefix}/games/${slug}/`)
      await expect(page.locator(`a[data-game-url="${slug}"]`)).toHaveAttribute('href', url)
      await expect(page.locator(`a[href="${prefix}/#${slug}"]`)).toHaveCount(1)
    }
  })
}

for (const route of ['/contact/', '/fa/contact/']) {
  test(`contact addresses are visible mailto links on ${route}`, async ({ page }) => {
    await page.goto(route)
    for (const email of ['info@oarnova.games', 'support@oarnova.games']) {
      const link = page.locator('main').locator(`a[href="mailto:${email}"]`)
      await expect(link).toBeVisible()
      await expect(link).toContainText(email)
    }
    const phone = page.locator('main').locator('a[href="tel:+989369642754"]')
    await expect(phone).toBeVisible()
    await expect(phone).toContainText(route.startsWith('/fa/') ? '۰۹۳۶-۹۶۴-۲۷۵۴' : '0936-964-2754')
    await expect(page.locator('form')).toHaveCount(0)
  })
}

test('the homepage leads to the matching contact channel', async ({ page }) => {
  for (const key of ['business', 'support']) {
    await page.goto('/')
    await hydrated(page)
    const link = page.locator(`section[aria-labelledby="contact-title"] a[href="/contact/#${key}"]`)
    await link.scrollIntoViewIfNeeded()
    // The section rises 26 px as it appears; a press that starts before it rests can end beside the link.
    const block = page.locator('section[aria-labelledby="contact-title"] [data-reveal]', { has: page.locator(`a[href="/contact/#${key}"]`) })
    await expect.poll(() => block.evaluate((e) => getComputedStyle(e).opacity + getComputedStyle(e).transform)).toMatch(/^1(none|matrix\(1, 0, 0, 1, 0, 0\))$/)
    await link.click()
    await expect(page).toHaveURL(`/contact/#${key}`)
    await expect(page.locator(`#${key}`)).toBeInViewport()
  }
})

test('footer carries both addresses and the phone number', async ({ page }) => {
  for (const route of ['/', '/games/chista/', '/fa/about/']) {
    await page.goto(route)
    await expect(page.locator('footer a[href="mailto:info@oarnova.games"]')).toHaveCount(1)
    await expect(page.locator('footer a[href="mailto:support@oarnova.games"]')).toHaveCount(1)
    await expect(page.locator('footer a[href="tel:+989369642754"]')).toHaveCount(1)
  }
})

test('the platform page offers no way to play yet', async ({ page }) => {
  for (const prefix of ['', '/fa']) {
    await page.goto(`${prefix}/platforms/meepluna/`)
    await expect(page.locator('main a[href^="http"], main button, main form')).toHaveCount(0)
    await expect(page.locator('main')).toContainText(prefix ? 'هنوز نمی‌شود در آن بازی کرد' : 'cannot be played yet')
    await expect(page.locator(`main a[href="${prefix}/#tabletop"]`)).toBeVisible()
  }
})

test('contact details can be copied, and the result is announced', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium lets a test read the clipboard')
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/fa/contact/')
  await hydrated(page)
  await page.getByRole('button', { name: /support@oarnova\.games/ }).click()
  await expect(page.getByRole('status')).toHaveText('کپی شد')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('support@oarnova.games')
})

test('the parent group is introduced in one place and linked from every page', async ({ page }) => {
  for (const [route, target] of [
    ['/', '/about/#group'],
    ['/fa/games/', '/fa/about/#group'],
  ] as const) {
    await page.goto(route)
    await page.locator(`footer a[href="${target}"]`).click()
    await expect(page).toHaveURL(target)
    await expect(page.locator('#group-title')).toBeInViewport()
  }
})
