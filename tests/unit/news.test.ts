import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { eligible, featureFirst, storyErrors, withDrafts } from '../../scripts/news.mjs'
import { newsRoutes } from '../../scripts/routes.mjs'
import { NOTE, rejected, story } from '../news/fixtures'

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

  it('orders stories of the same moment by their editorial place, and only those', () => {
    const at = '2026-12-01T10:00:00+03:30'
    const same = [story(1, { publishedAt: at }), story(2, { publishedAt: at, order: 2 }), story(3, { publishedAt: at, order: 1 })]
    // The same moment in another offset is the same moment; a story without a place comes last.
    const utc = story(4, { publishedAt: '2026-12-01T06:30:00Z', order: 3 })
    expect(slugs([...same, utc])).toEqual(['fixture-3', 'fixture-2', 'fixture-4', 'fixture-1'])
    // A later story stays first whatever the places say.
    expect(slugs([...same, story(5, { publishedAt: '2026-12-02T10:00:00+03:30', order: 9 })])[0]).toBe('fixture-5')
    for (const order of [0, -1, 1.5, '1', null]) expect(storyErrors(story(1, { order })), String(order)).toContain('order')
  })

  it('gives the four YariZan stories their approved order at one shared time', () => {
    const entries = readdirSync('content/news')
      .filter((f) => f.startsWith('yarizan-') && f.endsWith('.json'))
      .map((f) => ({ ...JSON.parse(readFileSync(join('content/news', f), 'utf8')), status: 'published', publishedAt: '2026-12-01T10:00:00+03:30' }))
    const approved = ['yarizan-grade-1', 'yarizan-number-builder', 'yarizan-bundle-builder', 'yarizan-combination-land']
    expect(
      featureFirst(eligible(entries, now))
        .map((s: { slug: string }) => s.slug)
        .slice(0, 4),
    ).toEqual(approved)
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
      [{ product: 'dooma', edition: 'grade-1' }, 'edition'],
      [{ publishedAt: '2026-01-01' }, 'publishedAt'],
      [{ deck: { en: 'Only English' } }, 'deck'],
      [{ cover: { src: 'https://example.com/a.png' } }, 'cover'],
      [{ body: { en: body.en } }, 'body.fa'],
      [{ body: { en: body.en, fa: body.fa.slice(1) } }, 'body differs between languages'],
      [{ body: { en: [{ type: 'html', text: '<b>' }], fa: body.fa } }, 'body.en'],
    ]
    for (const [over, error] of cases) expect(storyErrors(story(1, over)), error).toContain(error)
    expect(storyErrors(story(1))).toEqual([])
    expect(storyErrors(story(3, { edition: 'grade-1' }))).toEqual([])
    expect(storyErrors(null)).toEqual(['not an object'])
  })

  it('accepts only real calendar times with an offset', () => {
    const at = (publishedAt: string, cutoff = now) => eligible([story(1, { publishedAt })], cutoff).length
    for (const bad of [
      '2026-02-30T12:00:00Z',
      '2025-02-29T12:00:00Z',
      '2026-04-31T12:00:00Z',
      '2026-12-20T24:00:00Z',
      '2026-12-20T12:60:00Z',
      '2026-13-01T12:00:00Z',
      '2026-12-20T12:00:00+15:00',
      '2026-12-20T12:00:00+03:60',
    ])
      expect(storyErrors(story(1, { publishedAt: bad })), bad).toContain('publishedAt')
    expect(at('2028-02-29T12:00:00Z', Date.parse('2028-03-01T00:00:00Z'))).toBe(1)
    // Exactly at the cutoff it is in; a second later it is scheduled.
    expect(at('2026-12-20T12:00:00Z', now)).toBe(1)
    expect(at('2026-12-20T12:00:00.001Z', now)).toBe(0) // fractions are not part of the format
    expect(at('2026-12-20T12:00:01Z', now)).toBe(0)
    // 00:30 in Tehran on the 21st is still the 20th in UTC.
    expect(at('2026-12-21T00:30:00+03:30', Date.parse('2026-12-20T21:00:00Z'))).toBe(1)
    expect(at('2026-12-21T00:30:00+03:30', Date.parse('2026-12-20T20:59:59Z'))).toBe(0)
  })

  it('requires a slug that is a string', () => {
    for (const slug of [123, ['fixture-1'], null, { en: 'fixture-1' }]) expect(storyErrors(story(1, { slug })), String(slug)).toContain('slug')
  })

  it('refuses anything outside the public shape, at every level', () => {
    const s = story(1)
    const block = (lang: 'en' | 'fa', i: number) => ({ body: { ...s.body, [lang]: s.body[lang].map((b, j) => (j === i ? { ...b, note: NOTE } : b)) } })
    const figure = { type: 'figure', src: '/media/journey/yarizan-960.webp', width: 960, height: 540, alt: 'A book', caption: 'A caption' }
    const cases: Record<string, unknown>[] = [
      { editorNote: NOTE },
      { cover: { ...s.cover, notes: NOTE } },
      { cover: { ...s.cover, alt: { ...s.cover.alt, note: NOTE } } },
      { title: { ...s.title, note: NOTE } },
      { deck: { ...s.deck, note: NOTE } },
      { body: { ...s.body, note: NOTE } },
      block('en', 0),
      block('fa', 1),
      block('en', 2),
      { body: { en: [{ ...figure, note: NOTE }], fa: [figure] } },
    ]
    for (const over of cases) {
      expect(storyErrors(story(1, over)).join(), JSON.stringify(over)).toMatch(/^unknown /)
      expect(JSON.stringify(eligible([story(1, over)], now))).not.toContain(NOTE)
    }
    expect(storyErrors(story(1, { body: { en: [figure], fa: [figure] } }))).toEqual([])
  })

  it('shows the published version of a story whose private original is still in the review folder, and refuses two drafts of one slug', () => {
    const published = eligible([story(1), story(2)], now)
    const draft = (n: number, over = {}) => story(n, { status: 'draft', featured: true, ...over })
    const warned: string[] = []
    const kept = withDrafts(published, [draft(1), draft(3)], (m: string) => warned.push(m))
    expect(kept.map((x: { slug: string; status: string }) => `${x.slug}:${x.status}`)).toEqual([
      'fixture-3:draft',
      'fixture-2:published',
      'fixture-1:published',
    ])
    expect(warned).toEqual(['news: "fixture-1" is published; the preview shows that version, not the draft'])
    expect(() => withDrafts(published, [draft(3), draft(4, { slug: 'fixture-3' })])).toThrow('preview story fixture-3: slug already used by another draft')
    expect(() => withDrafts(published, [draft(3, { editorNote: NOTE })])).toThrow('unknown editorNote')
    const list = featureFirst(withDrafts(published, [draft(3), draft(4)]))
    expect(list.map((x: { slug: string; status: string }) => `${x.slug}:${x.status}`)).toEqual([
      'fixture-3:draft',
      'fixture-4:draft',
      'fixture-2:published',
      'fixture-1:published',
    ])
    const routes = newsRoutes(list).flatMap((r: string) => [r, `/fa${r}`])
    expect(new Set(routes).size).toBe(routes.length)
    // A release never sees drafts: they are left out before anything else.
    expect(slugs([story(1), draft(3)])).toEqual(['fixture-1'])
  })

  it('never releases review media', () => {
    const cover = { ...story(1).cover, src: '/media/preview/cover.webp' }
    expect(slugs([story(1, { cover })])).toEqual([])
  })

  it('has only complete, approved stories in content/news, with every image in public/media', () => {
    const files = readdirSync('content/news').filter((f) => f.endsWith('.json'))
    for (const f of files) {
      const s = JSON.parse(readFileSync(join('content/news', f), 'utf8'))
      expect(storyErrors(s), f).toEqual([])
      expect(f).toBe(`${s.slug}.json`)
      expect(['ready', 'published']).toContain(s.status)
      for (const src of JSON.stringify(s).match(/\/media\/[^"]+/g)!) expect(existsSync(`public${src}`), src).toBe(true)
    }
    const gallery = readFileSync('content/gallery.json', 'utf8')
    for (const src of gallery.match(/\/media\/[^"]+/g)!) expect(existsSync(`public${src}`), src).toBe(true)
  })

  it('builds no ready story: complete and approved, but without a publication time yet', () => {
    const { publishedAt: _, ...ready } = story(1, { status: 'ready' })
    expect(storyErrors(ready)).toEqual([])
    expect(slugs([ready])).toEqual([])
    expect(storyErrors({ ...ready, publishedAt: '2026-12-20T10:00:00Z' })).toContain('publishedAt')
  })

  it('dates ready stories in one step and leaves the rest alone', () => {
    const dir = mkdtempSync(join(tmpdir(), 'oar-date-'))
    const { publishedAt: _, ...ready } = story(1, { status: 'ready' })
    writeFileSync(join(dir, 'a.json'), JSON.stringify(ready))
    writeFileSync(join(dir, 'b.json'), JSON.stringify(story(2, { status: 'draft' })))
    const date = (...args: string[]) =>
      spawnSync(process.execPath, ['scripts/date-news.mjs', ...args], { encoding: 'utf8', env: { ...process.env, OAR_NEWS_DIR: dir } })
    expect(date('2026-12-30').status).toBe(2)
    expect(date('2026-12-30T10:00:00+03:30').status).toBe(0)
    const a = JSON.parse(readFileSync(join(dir, 'a.json'), 'utf8'))
    expect([a.status, a.publishedAt]).toEqual(['published', '2026-12-30T10:00:00+03:30'])
    expect(eligible([a], Date.parse('2026-12-30T06:30:00Z'))).toHaveLength(1)
    expect(JSON.parse(readFileSync(join(dir, 'b.json'), 'utf8')).status).toBe('draft')
    expect(date('2026-12-31T10:00:00+03:30').status).toBe(1)
  })

  it('lets only a fixture build move the clock', () => {
    const load = (env: Record<string, string>) =>
      spawnSync(process.execPath, ['-e', "import('./scripts/news.mjs').then(() => console.log('loaded'))"], {
        encoding: 'utf8',
        env: { ...process.env, OAR_NEWS_DIR: '', ...env },
      })
    expect(load({ OAR_NEWS_NOW: '2030-01-01T10:00:00Z' }).status).not.toBe(0)
    expect(load({ OAR_NEWS_NOW: '2030-01-01T10:00:00Z', OAR_NEWS_DIR: mkdtempSync(join(tmpdir(), 'oar-clock-')) }).stdout).toContain('loaded')
  })
})
