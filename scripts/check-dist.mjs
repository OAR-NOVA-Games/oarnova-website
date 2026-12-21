// Static output gate for .output/public. Fails (exit 1) when:
//  - a required route, 404 page, sitemap or robots file is missing
//  - a page lacks lang/dir, title, description, canonical or hreflang alternates
//  - an executable inline <script> remains (production CSP is script-src 'self')
//  - a local href/src/srcset does not resolve to a file
//  - a release contains unpublished work: preview media, preview labels, draft records, a page outside the route list,
//    or the address or title of a story the build holds back (ready for a later date, scheduled or incomplete)
//  - an external URL other than the product destinations in app/content/products.ts appears in a page
import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { productActions, products } from '../app/content/products.ts'
import { held, lane, PREVIEW_MEDIA, previewDir, stories } from './news.mjs'
import { allRoutes, siteUrl } from './routes.mjs'

const out = process.argv[2] ?? `.output${lane}/public`
const allowedExternal = new Set(
  Object.values(products).flatMap((p) => [
    ...(p.site.state === 'none' ? [] : [p.site.url]),
    ...(p.editions ?? []).map((e) => e.url),
    ...Object.values(p.store ?? {}),
    ...productActions(p)
      .filter((a) => a.external)
      .map((a) => a.href),
  ]),
)
const errors = []
const fail = (msg) => errors.push(msg)
const exists = async (p) => (await stat(p).catch(() => null))?.isFile() ?? false

const pages = [...allRoutes.map((r) => [r, join(out, r, 'index.html')]), ['/404.html', join(out, '404.html')], ['/fa/404.html', join(out, 'fa/404.html')]]

for (const f of ['sitemap.xml', 'robots.txt', 'version.json']) if (!(await exists(join(out, f)))) fail(`missing ${f}`)

for (const [route, file] of pages) {
  if (!(await exists(file))) {
    fail(`${route}: missing ${file}`)
    continue
  }
  const html = await readFile(file, 'utf8')
  const fa = route.startsWith('/fa/')
  const is404 = route.endsWith('404.html')

  if (
    !html.includes(`<html lang="${fa ? 'fa' : 'en'}" dir="${fa ? 'rtl' : 'ltr'}"`) &&
    !new RegExp(`<html\\s+lang="${fa ? 'fa' : 'en'}" dir="${fa ? 'rtl' : 'ltr'}"`).test(html)
  )
    fail(`${route}: wrong or missing lang/dir`)
  if (!/<title>[^<]{10,}<\/title>/.test(html)) fail(`${route}: missing title`)
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) fail(`${route}: missing description`)
  if (!(html.match(/<h1[\s>]/g)?.length === 1)) fail(`${route}: expected exactly one <h1>`)

  // Draft stories (local preview) claim no address, like the 404 pages.
  const draft = stories.some((s) => s.status === 'draft' && route.endsWith(`/news/${s.slug}/`))
  if (is404 || draft) {
    if (!html.includes('content="noindex, follow"')) fail(`${route}: must be noindex`)
  } else {
    const canonical = `${siteUrl}${route}`
    if (!html.includes(`<link rel="canonical" href="${canonical}">`)) fail(`${route}: canonical != ${canonical}`)
    for (const lang of ['en', 'fa', 'x-default']) if (!html.includes(`hreflang="${lang}"`)) fail(`${route}: missing hreflang ${lang}`)
    if (!html.includes('property="og:image"')) fail(`${route}: missing og:image`)
  }

  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const [, attrs, body] = m
    if (/\bsrc=/.test(attrs)) continue
    if (/type="application\/(ld\+)?json"/.test(attrs)) continue
    if (body.trim()) fail(`${route}: executable inline script: ${body.slice(0, 60)}`)
  }

  const refs = new Set()
  for (const m of html.matchAll(/\s(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) refs.add(m[1])
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) for (const part of m[1].split(',')) refs.add(part.trim().split(/\s+/)[0])
  for (const ref of refs) {
    if (ref.startsWith('mailto:')) {
      if (!['mailto:info@oarnova.games', 'mailto:support@oarnova.games'].includes(ref)) fail(`${route}: unexpected ${ref}`)
      continue
    }
    if (/^https?:\/\//.test(ref)) {
      if (ref.startsWith(siteUrl) || allowedExternal.has(ref)) continue
      fail(`${route}: unexpected external URL ${ref}`)
      continue
    }
    if (!ref.startsWith('/')) continue
    const path = ref.split('?')[0]
    const target = path.endsWith('/') ? join(out, path, 'index.html') : join(out, path)
    if (!(await exists(target))) fail(`${route}: broken local reference ${ref}`)
  }
}

// oarnova-infrastructure/scripts/validate.sh rejects CRLF in tracked files.
async function* textFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) yield* textFiles(p)
    else if (/\.(html|js|css|json|xml|txt)$/.test(e.name)) yield p
  }
}
const markers = [PREVIEW_MEDIA, '"status":"draft"', 'status:"draft"']
const known = new Set(pages.map(([, file]) => file))
// Its address (not its media folder, /media/news/<slug>/, which the gallery may use) and its titles.
const waiting = previewDir ? [] : held().flatMap((s) => [new RegExp(`(?<!/media)/news/${s.slug}/`), s.title?.en, s.title?.fa].filter(Boolean))
for await (const f of textFiles(out)) {
  const body = await readFile(f, 'utf8')
  if (body.includes('\r')) fail(`${f}: contains CR (CRLF line endings)`)
  if (previewDir) continue
  for (const m of markers) if (body.includes(m)) fail(`${f}: unpublished work in a release build (${m})`)
  if (f.endsWith('.js')) continue
  for (const w of waiting)
    if (w instanceof RegExp ? w.test(body) : body.includes(w))
      fail(`${f}: a story this build holds back (${w instanceof RegExp ? 'its address' : 'its title'})`)
  if (body.includes('data-preview')) fail(`${f}: preview label in a release build`)
  if (f.endsWith('.html') && !known.has(f)) fail(`${f}: page is not in the route list`)
  if (!stories.length && /["']\/(fa\/)?news\//.test(body)) fail(`${f}: links to News, which has no stories`)
}
if (!previewDir && (await stat(join(out, PREVIEW_MEDIA)).catch(() => null))) fail('preview media folder in a release build')

const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf8').catch(() => '')
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
if (locs.length !== allRoutes.length) fail(`sitemap has ${locs.length} URLs, expected ${allRoutes.length}`)

if (errors.length) {
  console.error(errors.map((e) => `FAIL ${e}`).join('\n'))
  process.exit(1)
}
console.log(`check-dist: ${pages.length} pages OK`)
