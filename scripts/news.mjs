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
// Date and time with an explicit offset, so a story never appears hours early or late.
const timestamp = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(v) && !Number.isNaN(Date.parse(v))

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
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s.slug ?? '')) e.push('slug')
  if (!['draft', 'published'].includes(s.status)) e.push('status')
  if (!categories.includes(s.category)) e.push('category')
  if (s.product !== undefined && !Object.hasOwn(products, s.product)) e.push('product')
  if (s.edition !== undefined && !products[s.product]?.editions?.some((x) => x.id === s.edition)) e.push('edition')
  if (s.status === 'published' && !timestamp(s.publishedAt)) e.push('publishedAt')
  if (s.featured !== undefined && typeof s.featured !== 'boolean') e.push('featured')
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
  return e
}

/** Release rule: complete, published, not in the future, unpublished media nowhere. Newest first; a repeated slug is dropped. */
export function eligible(entries, now = Date.now(), warn = () => {}) {
  const seen = new Set()
  return entries
    .filter((s) => {
      if (s?.status === 'draft') return false
      const errors = storyErrors(s)
      if (!errors.length && JSON.stringify(s).includes(PREVIEW_MEDIA)) errors.push('preview media')
      if (!errors.length && seen.has(s.slug)) errors.push('duplicate slug')
      if (errors.length) warn(`news: left out "${s?.slug}": ${errors.join(', ')}`)
      else if (Date.parse(s.publishedAt) > now) warn(`news: "${s.slug}" is scheduled for ${s.publishedAt}`)
      else return Boolean(seen.add(s.slug))
      return false
    })
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.slug.localeCompare(b.slug))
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

function load() {
  const published = eligible(readFolder(newsDir), Date.now(), (m) => console.warn(m))
  if (!previewDir) return published
  const drafts = readFolder(join(previewDir, 'news'))
  for (const d of drafts) {
    const errors = storyErrors(d)
    if (errors.length) throw new Error(`preview story ${d?.slug}: ${errors.join(', ')}`)
  }
  return [...drafts.map((d) => ({ ...d, status: 'draft', publishedAt: undefined })), ...published]
}

/** The first featured story leads; the rest keep their order. Runs on eligible stories only, so a draft or scheduled
 * feature never displaces anything. Without one, the newest story leads. */
export function featureFirst(list) {
  const i = list.findIndex((s) => s.featured === true)
  return i > 0 ? [list[i], ...list.slice(0, i), ...list.slice(i + 1)] : list
}

/** Stories of this build. Drafts are present only in the local preview build. */
export const stories = featureFirst(load())

/** Screenshots still waiting for publication approval, by product; empty in a release build. */
const galleryFile = previewDir && join(previewDir, 'gallery.json')
export const gallery = galleryFile && existsSync(galleryFile) ? readJson(galleryFile) : {}
