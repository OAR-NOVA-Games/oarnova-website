import { describe, expect, it } from 'vitest'
import { eligible, featureFirst, stories, storyErrors } from '../../scripts/news.mjs'
import { newsRoutes } from '../../scripts/routes.mjs'
import { rejected, story } from '../news/fixtures'

const now = Date.parse('2026-12-20T12:00:00Z')
const slugs = (list: unknown[]) => eligible(list, now).map((s) => s.slug)

describe('news', () => {
  it('creates no route without a story and two pages for every story otherwise', () => {
    expect(newsRoutes([])).toEqual([])
    for (const n of [1, 3, 4])
      expect(
        newsRoutes(
          eligible(
            Array.from({ length: n }, (_, i) => story(i + 1)),
            now,
          ),
        ),
      ).toHaveLength(n + 1)
  })

  it('sorts newest first and leaves out everything that is not ready', () => {
    expect(slugs([story(1), ...rejected(), story(3), story(2)])).toEqual(['fixture-3', 'fixture-2', 'fixture-1'])
  })

  it('leads with one eligible featured story and keeps the order of the rest', () => {
    const lead = (list: unknown[]) => featureFirst(eligible(list, now)).map((s: { slug: string }) => s.slug)
    // A draft or scheduled feature is filtered out first and displaces nothing.
    expect(lead([story(1), story(2), story(3), ...rejected().map((s) => ({ ...s, featured: true }))])).toEqual(['fixture-3', 'fixture-2', 'fixture-1'])
    expect(lead([story(1, { featured: true }), story(2), story(3)])).toEqual(['fixture-1', 'fixture-3', 'fixture-2'])
    // Only one feature: the newest featured one.
    expect(lead([story(1, { featured: true }), story(2, { featured: true }), story(3)])).toEqual(['fixture-2', 'fixture-3', 'fixture-1'])
    expect(featureFirst([])).toEqual([])
  })

  it('publishes at the stated time, offset included', () => {
    const s = story(1, { publishedAt: '2026-12-20T15:30:00+03:30' })
    expect(eligible([s], now)).toHaveLength(1)
    expect(eligible([s], now - 1)).toHaveLength(0)
  })

  it('keeps the first of two entries with one slug', () => {
    expect(slugs([story(2), story(1, { slug: 'fixture-2' })])).toEqual(['fixture-2'])
  })

  it('names what is wrong with an entry', () => {
    const body = story(1).body
    const cases: [Record<string, unknown>, string][] = [
      [{ slug: 'Not A Slug' }, 'slug'],
      [{ category: 'gossip' }, 'category'],
      [{ product: 'unknown' }, 'product'],
      [{ product: 'yarizan', edition: 'unknown' }, 'edition'],
      [{ publishedAt: '2026-01-01' }, 'publishedAt'],
      [{ deck: { en: 'Only English' } }, 'deck'],
      [{ cover: { src: 'https://example.com/a.png' } }, 'cover'],
      [{ body: { en: body.en } }, 'body.fa'],
      [{ body: { en: body.en, fa: body.fa.slice(1) } }, 'body differs between languages'],
      [{ body: { en: [{ type: 'html', text: '<b>' }], fa: body.fa } }, 'body.en'],
    ]
    for (const [over, error] of cases) expect(storyErrors(story(1, over)), error).toContain(error)
    expect(storyErrors(story(1))).toEqual([])
    expect(storyErrors(null)).toEqual(['not an object'])
  })

  it('never releases review media', () => {
    const cover = { ...story(1).cover, src: '/media/preview/cover.webp' }
    expect(slugs([story(1, { cover })])).toEqual([])
  })

  it('has only complete stories in content/news', () => {
    for (const s of stories) expect(storyErrors(s), s.slug).toEqual([])
  })
})
