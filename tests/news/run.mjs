// Builds the site with 1, 3 and 4 fixture stories (plus entries that must be left out), checks every output, then runs
// the browser tests on the build with four. Release output is not touched: fixture builds have their own folders.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { NOTE, rejected, story } from './fixtures.ts'

const run = (args, env) => {
  const { status } = spawnSync(process.execPath, args, { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ...env } })
  if (status) process.exit(status)
}
const out = '.output-fixture/public'

// Launch rehearsal with the real stories of content/news: given one publication time, they stay out of a build made a
// minute before it and all four appear, Grade 1 first, in a build made at that time. The time is a rehearsal value.
const LAUNCH = '2030-01-01T10:00:00+03:30'
const launch = mkdtempSync(join(tmpdir(), 'oar-launch-'))
for (const f of readdirSync('content/news').filter((f) => f.endsWith('.json'))) writeFileSync(join(launch, f), readFileSync(join('content/news', f)))
run(['scripts/date-news.mjs', LAUNCH], { OAR_NEWS_DIR: launch })
for (const [now, count] of [
  ['2030-01-01T09:59:00+03:30', 0],
  [LAUNCH, 4],
]) {
  const env = { OAR_NEWS_DIR: launch, OAR_NEWS_NOW: now, OAR_PREVIEW_DIR: '' }
  run(['node_modules/nuxt/bin/nuxt.mjs', 'generate'], env)
  run(['scripts/postbuild.mjs'], env)
  run(['scripts/check-dist.mjs'], env)
  const urls = readFileSync(join(out, 'sitemap.xml'), 'utf8').match(/<loc>/g).length
  if (urls !== 16 + (count && 2 * (count + 1))) throw new Error(`launch at ${now}: ${urls} sitemap URLs`)
  const order = count ? [...readFileSync(join(out, 'news/index.html'), 'utf8').matchAll(/href="\/news\/([a-z0-9-]+)\/"/g)].map((m) => m[1]) : []
  if (count && order[0] !== 'yarizan-grade-1') throw new Error(`launch: ${order[0]} leads the archive`)
  console.log(`news: launch rehearsal at ${now}, ${count} stories, ${urls} URLs`)
}

for (const count of [1, 3, 4]) {
  const dir = mkdtempSync(join(tmpdir(), 'oar-news-'))
  mkdirSync(dir, { recursive: true })
  // The oldest of several stories is featured; the rejected entries include featured ones that must not lead.
  const entries = [...Array.from({ length: count }, (_, i) => story(i + 1, count > 1 && i === 0 ? { featured: true } : {})), ...rejected()]
  entries.forEach((s, i) => writeFileSync(join(dir, `${i}.json`), JSON.stringify(s)))
  const env = { OAR_NEWS_DIR: dir, OAR_PREVIEW_DIR: '' }
  run(['node_modules/nuxt/bin/nuxt.mjs', 'generate'], env)
  run(['scripts/postbuild.mjs'], env)
  run(['scripts/check-dist.mjs'], env)
  const urls = readFileSync(join(out, 'sitemap.xml'), 'utf8').match(/<loc>/g).length
  if (urls !== 16 + 2 * (count + 1)) throw new Error(`${count} stories: ${urls} sitemap URLs`)
  for (const s of rejected()) for (const p of ['news', 'fa/news']) if (existsSync(join(out, p, s.slug))) throw new Error(`${s.slug} was published`)
  const noted = readdirSync(out, { recursive: true, withFileTypes: true }).filter((e) => e.isFile() && readFileSync(join(e.parentPath, e.name)).includes(NOTE))
  if (noted.length) throw new Error(`editorial note in ${noted.map((e) => e.name)}`)
  console.log(`news: ${count} stories, ${urls} URLs, ${rejected().length} entries left out`)
}
const { status } = spawnSync(
  process.execPath,
  ['node_modules/@playwright/test/cli.js', 'test', '-c', 'tests/news/playwright.news.config.ts', ...process.argv.slice(2)],
  {
    stdio: 'inherit',
  },
)
process.exit(status ?? 1)
