import { expect, test } from '@playwright/test'
import { hydrated, allRoutes } from './helpers'

test.describe('static hosting behaviour', () => {
  test.beforeEach(({ page: _ }, info) => test.skip(info.project.name !== 'desktop', 'server behaviour is viewport independent'))

  test('unknown English path returns the English 404 page with status 404', async ({ page }) => {
    const res = await page.goto('/no/such/page')
    expect(res?.status()).toBe(404)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('h1')).toContainText('This world')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  })

  test('unknown Persian path returns the Persian 404 page', async ({ page }) => {
    const res = await page.goto('/fa/no/such/page')
    expect(res?.status()).toBe(404)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('h1')).toContainText('این جهان')
  })

  test('unknown game, platform and story slugs are a 404', async ({ page }) => {
    for (const path of ['/games/unknown/', '/platforms/unknown/', '/news/unknown/', '/fa/news/unknown/'])
      expect((await page.goto(path))?.status(), path).toBe(404)
  })

  test('directory without trailing slash redirects to the canonical URL', async ({ request }) => {
    const res = await request.get('/games/dooma', { maxRedirects: 0 })
    expect(res.status()).toBe(308)
    expect(res.headers()['location']).toBe('/games/dooma/')
  })

  test('robots.txt and sitemap.xml are served', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text()
    expect(robots).toContain('Sitemap: https://oarnova.games/sitemap.xml')
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap.match(/<loc>/g)).toHaveLength(allRoutes.length)
    expect(sitemap).toContain('hreflang="fa" href="https://oarnova.games/fa/games/yarizan/"')
    expect(sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)).toHaveLength(allRoutes.length)
  })

  test('home page declares the organization and the bilingual website', async ({ page }) => {
    await page.goto('/')
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
    expect(ld['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(['Organization', 'WebSite'])
    expect(ld['@graph'][1].inLanguage).toEqual(['en', 'fa'])
  })

  test('social metadata is page specific', async ({ page }) => {
    await page.goto('/games/chista/')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://oarnova.games/media/og/chista.jpg')
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Chista/)
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
    expect(ld['@type']).toBe('VideoGame')
    expect(ld.url).toBe('https://chista.oarnova.games')
  })

  test('hashed assets are cacheable immutably, HTML is short-lived', async ({ request, page }) => {
    await page.goto('/')
    const src = await page.locator('script[type="module"]').first().getAttribute('src')
    const asset = await request.get(src!)
    expect(asset.headers()['cache-control']).toContain('immutable')
    const html = await request.get('/')
    expect(html.headers()['cache-control']).toBe('public, max-age=300')
    // Mutable files under /_nuxt/ and release metadata must never be cached as immutable.
    for (const p of ['/_nuxt/builds/latest.json', '/version.json']) expect((await request.get(p)).headers()['cache-control'], p).toBe('no-cache')
    for (const p of ['/_payload.json', '/sitemap.xml', '/robots.txt']) expect((await request.get(p)).headers()['cache-control'], p).toBe('public, max-age=300')
  })
})

test.describe('a startup script the browser loses', () => {
  // The external script that carries Nuxt's config (scripts/postbuild.mjs). WebKit can drop it on quick page changes.
  const config = /\/_nuxt\/inline\.[0-9a-f]+\.js$/

  test('is fetched again, and the page comes back whole', async ({ page }) => {
    let lost = 0
    await page.route(config, (route) => (lost++ ? route.continue() : route.abort()))
    await page.goto('/fa/about/')
    await expect.poll(() => lost).toBe(2)
    await hydrated(page)
    await expect(page.locator('footer')).toHaveCount(1)
    await expect(page.locator('h1')).toBeVisible()
  })

  test('is not asked for again and again when it is really missing', async ({ page }) => {
    let loads = 0
    page.on('request', (r) => r.isNavigationRequest() && loads++)
    await page.route(config, (route) => route.abort())
    await page.goto('/about/').catch(() => {}) // the reload may interrupt it
    await expect.poll(() => loads).toBe(2)
    await page.waitForTimeout(1500)
    expect(loads).toBe(2)
  })
})
