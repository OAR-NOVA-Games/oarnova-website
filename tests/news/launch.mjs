// What visitors, search engines and link previews get from the published YariZan stories, read from the built files.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const SITE = 'https://oarnova.games'
export const ORDER = ['yarizan-grade-1', 'yarizan-number-builder', 'yarizan-bundle-builder', 'yarizan-combination-land']

/** Story slugs linked by the headings of a page or of one part of it, in document order. */
const linked = (html) => [...html.matchAll(/<h[23][^>]*>\s*<a[^>]*href="(?:\/fa)?\/news\/([a-z0-9-]+)\/"/g)].map((m) => m[1])

/** Everything wrong with a launch build; `at` is the shared publication time, `published` whether it has passed. */
export function launchErrors(out, at, published) {
  const errors = []
  const same = (what, got, want) =>
    JSON.stringify(got) !== JSON.stringify(want) && errors.push(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`)
  const has = (what, body, part) => body.includes(part) || errors.push(`${what}: no ${part}`)
  const page = (route) => (existsSync(join(out, route, 'index.html')) ? readFileSync(join(out, route, 'index.html'), 'utf8') : '')
  const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8')

  for (const prefix of ['', '/fa']) {
    const list = published ? ORDER : []
    same(`${prefix}/ stories`, linked(page(`${prefix}/`)), list)
    same(`${prefix}/games/yarizan/ stories`, linked(page(`${prefix}/games/yarizan/`)), list)
    same(`${prefix}/news/ stories`, linked(page(`${prefix}/news/`)), list)
    same(`${prefix}/news/ exists`, existsSync(join(out, prefix, 'news/index.html')), published)
    for (const slug of ORDER) {
      const path = `/news/${slug}/`
      const url = `${SITE}${prefix}${path}`
      same(`${prefix}${path} exists`, existsSync(join(out, prefix, path, 'index.html')), published)
      same(`${prefix}${path} in the sitemap`, sitemap.includes(`<loc>${url}</loc>`), published)
      if (!published) continue
      const html = page(`${prefix}${path}`)
      const story = JSON.parse(readFileSync(`content/news/${slug}.json`, 'utf8'))
      const lang = prefix ? 'fa' : 'en'
      same(`${prefix}${path} related`, linked(html), ORDER.filter((s) => s !== slug).slice(0, 2))
      has(url, html, `<link rel="canonical" href="${url}">`)
      const alternates = Object.fromEntries(
        [...html.matchAll(/<link\b[^>]*>/g)].map(([tag]) => [/hreflang="([^"]+)"/.exec(tag)?.[1], /href="([^"]+)"/.exec(tag)?.[1]]),
      )
      for (const [l, p] of Object.entries({ en: '', fa: '/fa', 'x-default': '' })) same(`${url} hreflang ${l}`, alternates[l], `${SITE}${p}${path}`)
      const meta = Object.fromEntries([...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]*)"/g)].map((m) => [m[1], m[2]]))
      const share = `${SITE}${story.cover.share}`
      for (const [k, v] of Object.entries({
        'og:type': 'article',
        'og:url': url,
        'og:image': share,
        'twitter:card': 'summary_large_image',
        'article:published_time': at,
      }))
        same(`${url} ${k}`, meta[k], v)
      if (!existsSync(join(out, story.cover.share))) errors.push(`${url}: share image missing`)
      if (/noindex/.test(meta.robots ?? '')) errors.push(`${url}: noindex`)
      const ld = JSON.parse(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '{}')
      const want = { '@type': 'Article', headline: story.title[lang], datePublished: at, inLanguage: lang, image: share, mainEntityOfPage: url }
      for (const [k, v] of Object.entries(want)) same(`${url} JSON-LD ${k}`, ld[k], v)
      has(url, html, `datetime="${at}"`)
    }
  }
  // Later grades are not announced anywhere, and nothing of the review folder is.
  const later = /grade[- ]?[2-6]\b|پایهٔ? ?(دوم|سوم|چهارم|پنجم|ششم)|data-preview|\/media\/preview\//i
  for (const e of readdirSync(out, { recursive: true, withFileTypes: true })) {
    const file = join(e.parentPath, e.name)
    if (e.isFile() && later.test(file)) errors.push(`${file}: file name`)
    if (e.isFile() && /\.(html|xml|json)$/.test(e.name)) {
      const hit = later.exec(readFileSync(file, 'utf8'))
      if (hit) errors.push(`${file}: "${hit[0]}"`)
    }
  }
  return errors
}
