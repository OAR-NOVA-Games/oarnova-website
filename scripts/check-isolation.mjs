// Proves that a release contains nothing from a private review folder (the one given to generate:preview). Content
// based, unlike pattern scans: every slug, every text of at least 12 characters in each story and the gallery, the name
// of every media file and the SHA-256 of every media file are looked for in the release output and in the release
// archive. It reports story numbers and field names only, never the private text itself, and writes nothing.
// Content the owner has approved for publication is not private: a text found in content/ or a file found in public/media
// of this checkout (the cwd) is left out of the search, so a published story never counts as a leak and everything else
// in the folder still does.
// Usage: node scripts/check-isolation.mjs <private folder> [output folder] [archive.tar.gz]
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'

const [dir, out = '.output/public', archive] = process.argv.slice(2)
if (!dir || !existsSync(join(dir, 'news'))) {
  console.error('usage: node scripts/check-isolation.mjs <private folder with news/> [output folder] [archive.tar.gz]')
  process.exit(2)
}
const files = (d) =>
  existsSync(d)
    ? readdirSync(d, { recursive: true })
        .map((f) => join(d, f))
        .filter((f) => statSync(f).isFile())
    : []
const sha256 = (b) => createHash('sha256').update(b).digest('hex')

/** Needles: [label, text]. Labels name the place in the private folder, never its content. */
const needles = []
// Values chosen from the public vocabulary (app/content/products.ts, scripts/news.mjs), not written for the story.
const PUBLIC = /\.(product|edition|category|status|type)$/
const walk = (v, label) => {
  if (typeof v === 'string') {
    if (PUBLIC.test(label)) return
    if (v.length >= 12 || label.endsWith('.slug')) needles.push([label, v])
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${label}[${i}]`))
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${label}.${k}`)
}
readdirSync(join(dir, 'news'))
  .filter((f) => f.endsWith('.json'))
  .sort()
  .forEach((f, i) => walk(JSON.parse(readFileSync(join(dir, 'news', f), 'utf8')), `story ${i + 1}`))
if (existsSync(join(dir, 'gallery.json'))) walk(JSON.parse(readFileSync(join(dir, 'gallery.json'), 'utf8')), 'gallery')
const media = files(join(dir, 'media'))
media.forEach((f, i) => needles.push([`media file ${i + 1} name`, basename(f)]))
const sums = new Map(media.map((f, i) => [sha256(readFileSync(f)), `media file ${i + 1} content`]))

// Published on purpose: every text of content/ and every file of public/media.
const publicText = files('content')
  .filter((f) => f.endsWith('.json'))
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n')
const published = (needle) => publicText.includes(JSON.stringify(needle).slice(1, -1))
const publicSums = new Set(files('public/media').map((f) => sha256(readFileSync(f))))
const before = needles.length + sums.size
for (let i = needles.length - 1; i >= 0; i--) if (published(needles[i][1])) needles.splice(i, 1)
for (const s of [...sums.keys()]) if (publicSums.has(s)) sums.delete(s)
// A published file's name is no secret either (the asset manifest records it as provenance).
const publishedNames = new Set(media.filter((f) => publicSums.has(sha256(readFileSync(f)))).map((f) => basename(f)))
for (let i = needles.length - 1; i >= 0; i--) if (needles[i][0].startsWith('media file') && publishedNames.has(needles[i][1])) needles.splice(i, 1)
const approved = before - needles.length - sums.size

const found = []
const scan = (where, buf) => {
  const text = buf.toString('utf8')
  for (const [label, needle] of needles) if (text.includes(needle)) found.push(`${where}: ${label}`)
  const sum = sums.get(sha256(buf))
  if (sum) found.push(`${where}: ${sum}`)
}

const outFiles = files(out)
if (!outFiles.length) {
  console.error(`check-isolation: ${out} is empty`)
  process.exit(2)
}
for (const f of outFiles) scan(relative(out, f).split('\\').join('/'), readFileSync(f))
const maps = outFiles.filter((f) => f.endsWith('.map'))

// The release archive: each member of the tar is scanned like a file.
let members = 0
if (archive) {
  const tar = gunzipSync(readFileSync(resolve(archive)))
  for (let at = 0; at + 512 <= tar.length;) {
    const name = tar
      .subarray(at, at + 100)
      .toString('utf8')
      .replace(/\0.*$/s, '')
    if (!name) break
    const size = parseInt(
      tar
        .subarray(at + 124, at + 136)
        .toString('utf8')
        .replace(/\0.*$/s, '')
        .trim() || '0',
      8,
    )
    const type = String.fromCharCode(tar[at + 156] || 48)
    if (type === '0' || type === '\0') {
      scan(`${basename(archive)}:${name}`, tar.subarray(at + 512, at + 512 + size))
      members++
    }
    at += 512 + Math.ceil(size / 512) * 512
  }
}

const summary = `${needles.length} texts, slugs and file names and ${sums.size} media checksums from the private folder (${approved} more are published content); ${outFiles.length} output files${archive ? `, ${members} archive members` : ''}; ${maps.length} source maps`
if (found.length) {
  console.error(`check-isolation: FAIL, private content in the release\n${found.map((f) => `  ${f}`).join('\n')}\n${summary}`)
  process.exit(1)
}
console.log(`check-isolation: OK, nothing private found. Searched ${summary}.`)
