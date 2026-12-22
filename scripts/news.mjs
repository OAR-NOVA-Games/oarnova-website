// Stories of the News section: loading, validation and eligibility. The one source for routes, navigation, sitemap,
// prerendering, output checks and tests. Synchronous, because nuxt.config and Playwright import it.
//
// Release builds read content/news and keep complete, published entries whose publication time has passed.
// OAR_PREVIEW_DIR (set only by scripts/generate-preview.mjs) adds a folder of unpublished work from outside this
// repository: <dir>/news/*.json, <dir>/gallery.json and <dir>/media/** (served as /media/preview/**).
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { products } from '../app/content/products.ts'

export const previewDir = process.env.OAR_PREVIEW_DIR || null
// Preview and fixture builds never share a folder with a release build.
export const lane = previewDir ? '-preview' : process.env.OAR_NEWS_DIR ? '-fixture' : ''
export const categories = ['studio', 'releases', 'development', 'events', 'gameplay', 'spotlight']
export const PREVIEW_MEDIA = '/media/preview/'

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)
const filled = (v) => typeof v === 'string' && v.trim().length > 0
const pair = (v) => isObject(v) && filled(v.en) && filled(v.fa)
const size = (v) => Number.isInteger(v) && v > 0
const media = (v) => typeof v === 'string' && /^\/media\/[a-z0-9/_-]+\.(webp|png|jpg)$/.test(v)
// Date and time with an explicit offset, so a story never appears hours early or late. A real calendar date: Date.parse
// would turn February 30 into March 2.
const STAMP = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(?:Z|[+-](\d{2}):(\d{2}))$/
export const timestamp = (v) => {
  const m = typeof v === 'string' && STAMP.exec(v)
  if (!m) return false
  const [y, mo, d, h, mi, s, oh, om] = m.slice(1).map((x) => Number(x ?? 0))
  const t = new Date(Date.UTC(y, mo - 1, d, h, mi, s))
  const same = [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), t.getUTCHours(), t.getUTCMinutes(), t.getUTCSeconds()]
  return same.join() === [y, mo, d, h, mi, s].join() && oh <= 14 && om < 60
}

// The public shape of a story. Anything else (an editor's note, say) is refused, at every level, so it can never be
// written into a build.
const LANGS = ['en', 'fa']
const ROOT = ['slug', 'status', 'category', 'product', 'edition', 'publishedAt', 'featured', 'order', 'title', 'deck', 'cover', 'body']
const COVER = ['src', 'small', 'thumb', 'share', 'width', 'height', 'alt']
const FIELDS = { p: ['text'], h2: ['text'], list: ['items'], figure: ['src', 'width', 'height', 'alt', 'caption'] }
const extra = (o, keys, at) => (isObject(o) ? Object.keys(o).filter((k) => !keys.includes(k)) : []).map((k) => at + k)
function unknownKeys(s) {
  const found = [...extra(s, ROOT, ''), ...extra(s.cover, COVER, 'cover.'), ...extra(s.cover?.alt, LANGS, 'cover.alt.'), ...extra(s.body, LANGS, 'body.')]
  for (const k of ['title', 'deck']) found.push(...extra(s[k], LANGS, `${k}.`))
  for (const lang of LANGS)
    if (Array.isArray(s.body?.[lang]))
      s.body[lang].forEach((b, i) => Object.hasOwn(FIELDS, b?.type) && found.push(...extra(b, ['type', ...FIELDS[b.type]], `body.${lang}.${i}.`)))
  return found
}

const blocks = {
  p: (b) => filled(b.text),
  h2: (b) => filled(b.text),
  list: (b) => Array.isArray(b.items) && b.items.length > 0 && b.items.every(filled),
  figure: (b) => media(b.src) && size(b.width) && size(b.height) && filled(b.alt) && filled(b.caption),
}

/** Everything wrong with one entry; empty when it is complete in both languages. */
export function storyErrors(s) {
  if (!isObject(s)) return ['not an object']
  const e = []
  if (typeof s.slug !== 'string' || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug)) e.push('slug')
  // ready: approved and complete, waiting for its publication time (scripts/date-news.mjs). Never part of a build.
  if (!['draft', 'ready', 'published'].includes(s.status)) e.push('status')
  if (s.status === 'ready' && s.publishedAt !== undefined) e.push('publishedAt')
  if (!categories.includes(s.category)) e.push('category')
  if (s.product !== undefined && !Object.hasOwn(products, s.product)) e.push('product')
  const p = products[s.product]
  if (s.edition !== undefined && s.edition !== p?.flagship && !p?.editions?.some((x) => x.id === s.edition)) e.push('edition')
  if (s.status === 'published' && !timestamp(s.publishedAt)) e.push('publishedAt')
  if (s.featured !== undefined && typeof s.featured !== 'boolean') e.push('featured')
  if (s.order !== undefined && !size(s.order)) e.push('order')
  for (const k of ['title', 'deck']) if (!pair(s[k])) e.push(k)
  const c = s.cover
  if (
    !isObject(c) ||
    !media(c.src) ||
    !media(c.small) ||
    !media(c.share) ||
    (c.thumb !== undefined && !media(c.thumb)) ||
    !size(c.width) ||
    !size(c.height) ||
    !pair(c.alt)
  )
    e.push('cover')
  for (const lang of ['en', 'fa']) {
    const body = s.body?.[lang]
    if (!Array.isArray(body) || !body.length || !body.every((b) => isObject(b) && Object.hasOwn(blocks, b.type) && blocks[b.type](b))) e.push(`body.${lang}`)
  }
  // Both languages tell the same story: same sequence of blocks.
  if (!e.some((x) => x.startsWith('body')) && s.body.en.map((b) => b.type).join() !== s.body.fa.map((b) => b.type).join())
    e.push('body differs between languages')
  const unknown = unknownKeys(s)
  if (unknown.length) e.push(`unknown ${unknown.join(', ')}`)
  return e
}

/** Release rule: complete, published, not in the future, unpublished media nowhere. Newest first; stories published at
 * the same moment follow their editorial `order` (1 first, none last), then the slug. A repeated slug is dropped. */
export function eligible(entries, now = Date.now(), warn = () => {}) {
  const seen = new Set()
  return entries
    .filter((s) => {
      if (s?.status === 'draft') return false
      const errors = storyErrors(s)
      if (!errors.length && s.status === 'ready') return (warn(`news: "${s.slug}" is approved and waits for its publication time`), false)
      if (!errors.length && JSON.stringify(s).includes(PREVIEW_MEDIA)) errors.push('preview media')
      if (!errors.length && seen.has(s.slug)) errors.push('duplicate slug')
      if (errors.length) warn(`news: left out "${s?.slug}": ${errors.join(', ')}`)
      else if (Date.parse(s.publishedAt) > now) warn(`news: "${s.slug}" is scheduled for ${s.publishedAt}`)
      else return Boolean(seen.add(s.slug))
      return false
    })
    .sort(
      (a, b) =>
        Date.parse(b.publishedAt) - Date.parse(a.publishedAt) ||
        (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) ||
        a.slug.localeCompare(b.slug),
    )
}

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'))
const readFolder = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.json'))
        .sort()
        .map((f) => readJson(join(dir, f)))
    : []

// OAR_NEWS_DIR lets the tests build with fixture stories; the release scripts never set it.
const newsDir = process.env.OAR_NEWS_DIR || fileURLToPath(new URL('../content/news', import.meta.url))

/** Published stories plus the drafts of a preview. A draft must be complete, and no two may share a slug: one slug with two
 * revisions would give two routes and mix their cards and bodies. A draft whose slug is published is the private original
 * of that story: the published version is shown and the original stays where it is, unused. */
export function withDrafts(published, drafts, warn = () => {}) {
  const live = new Set(published.map((s) => s.slug))
  const seen = new Set()
  for (const d of drafts) {
    const errors = storyErrors(d)
    if (!errors.length && seen.has(d.slug)) errors.push('slug already used by another draft')
    if (errors.length) throw new Error(`preview story ${d?.slug}: ${errors.join(', ')}`)
    seen.add(d.slug)
    if (live.has(d.slug)) warn(`news: "${d.slug}" is published; the preview shows that version, not the draft`)
  }
  const open = drafts.filter((d) => !live.has(d.slug))
  return [...open.map((d) => ({ ...d, status: 'draft', publishedAt: undefined })), ...published]
}

// The build clock. Only a fixture build may move it, to rehearse a publication time; a release always builds with the real time.
if (process.env.OAR_NEWS_NOW && !process.env.OAR_NEWS_DIR) throw new Error('OAR_NEWS_NOW needs OAR_NEWS_DIR: a release never moves the clock')
const now = process.env.OAR_NEWS_NOW ? Date.parse(process.env.OAR_NEWS_NOW) : Date.now()
if (Number.isNaN(now)) throw new Error('OAR_NEWS_NOW is not a time')

/** Entries of the news folder that this build does not publish: ready, scheduled or incomplete. Output checks look for them. */
export const held = () => {
  const shown = new Set(eligible(readFolder(newsDir), now).map((s) => s.slug))
  return readFolder(newsDir).filter((s) => !shown.has(s?.slug))
}

function load() {
  const published = eligible(readFolder(newsDir), now, (m) => console.warn(m))
  return previewDir ? withDrafts(published, readFolder(join(previewDir, 'news')), (m) => console.warn(m)) : published
}

/** The first featured story leads; the rest keep their order. Runs on eligible stories only, so a draft or scheduled
 * feature never displaces anything. Without one, the newest story leads. */
export function featureFirst(list) {
  const i = list.findIndex((s) => s.featured === true)
  return i > 0 ? [list[i], ...list.slice(0, i), ...list.slice(i + 1)] : list
}

/** Stories of this build. Drafts are present only in the local preview build. */
export const stories = featureFirst(load())

/** Product page screenshots by edition: content/gallery.json, or the review folder's own in a preview build. */
const galleryFile = previewDir ? join(previewDir, 'gallery.json') : fileURLToPath(new URL('../content/gallery.json', import.meta.url))
const shots = existsSync(galleryFile) ? readJson(galleryFile) : {}
export const gallery = previewDir ? Object.fromEntries(Object.entries(shots).map(([k, v]) => [k, v.map((s) => ({ ...s, preview: true }))])) : shots
if (!previewDir && JSON.stringify(shots).includes(PREVIEW_MEDIA)) throw new Error('content/gallery.json uses preview media')
