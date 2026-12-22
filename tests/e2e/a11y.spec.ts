import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { allRoutes } from './helpers'

test.describe('accessibility (axe, WCAG 2.1 A/AA)', () => {
  test.use({ reducedMotion: 'reduce' }) // audit final states, not mid-animation frames

  for (const route of [...allRoutes, '/missing-page/', '/fa/missing-page/']) {
    test(route, async ({ page }, info) => {
      test.skip(info.project.name === 'tablet', 'desktop and mobile cover the layouts')
      await page.goto(route, { waitUntil: 'networkidle' })
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
      expect(summary).toEqual([])
    })
  }
})

test('display headings read as plain sentences to assistive technology', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop')
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 2, name: 'Behind the worlds' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'Worlds in motion.' })).toBeVisible()
})

test('text in the other language is marked, so screen readers switch voice', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop')
  for (const route of allRoutes) {
    await page.goto(route)
    const unmarked = await page.evaluate(() => {
      const nodes: [Element, string][] = [...document.querySelectorAll('img[alt]')].map((i) => [i, i.getAttribute('alt')!])
      for (const el of document.querySelectorAll('a[title]')) nodes.push([el, el.getAttribute('title')!])
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) nodes.push([walker.currentNode.parentElement!, walker.currentNode.textContent!])
      return nodes
        .filter(([el]) => !el.closest('script, style, noscript, [aria-hidden="true"]'))
        .filter(([el, text]) => {
          const persian = /[\u0600-\u06ff]/.test(text)
          const latin = /[A-Za-z]{2}/.test(text)
          // Mixed sentences (a Latin name inside Persian prose) are read by the Persian voice.
          if (el.closest('[lang]')!.getAttribute('lang') === 'fa') return latin && !persian
          // An attribute cannot mark a part of itself: an English description may name a Persian character.
          return persian && !(latin && el.getAttribute('alt') === text)
        })
        .map(([, text]) => text.trim())
    })
    expect(unmarked, route).toEqual([])
  }
})
