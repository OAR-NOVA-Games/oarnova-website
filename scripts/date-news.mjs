// Gives every approved story in the news folder its publication time, the one step between "ready" and "published".
// Usage: npm run news:date -- <time with offset, e.g. 2027-01-10T10:00:00+03:30> [slug ...]
// Without slugs every ready story gets the time; nothing else in an entry changes.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { storyErrors, timestamp } from './news.mjs'

const [when, ...only] = process.argv.slice(2)
if (!timestamp(when)) {
  console.error('usage: npm run news:date -- <YYYY-MM-DDTHH:MM[:SS]±HH:MM> [slug ...]')
  process.exit(2)
}
const dir = process.env.OAR_NEWS_DIR || fileURLToPath(new URL('../content/news', import.meta.url))
let dated = 0
for (const f of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const s = JSON.parse(readFileSync(join(dir, f), 'utf8'))
  if (s.status !== 'ready' || (only.length && !only.includes(s.slug))) continue
  const entry = { slug: s.slug, ...s, status: 'published', publishedAt: when }
  const errors = storyErrors(entry)
  if (errors.length) throw new Error(`${f}: ${errors.join(', ')}`)
  writeFileSync(join(dir, f), JSON.stringify(entry, null, 2) + '\n')
  console.log(`${s.slug}: published at ${when}`)
  dated++
}
if (!dated) {
  console.error('date-news: no ready story matched')
  process.exit(1)
}
