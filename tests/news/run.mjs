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
