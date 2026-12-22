// Builds the site with 1, 3 and 4 fixture stories (plus entries that must be left out), checks every output, then runs
// the browser tests on the build with four. Release output is not touched: fixture builds have their own folders.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { NOTE, rejected, story } from './fixtures.ts'
import { launchErrors, ORDER } from './launch.mjs'

const run = (args, env) => {
  const { status } = spawnSync(process.execPath, args, { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, ...env } })
  if (status) process.exit(status)
}
const out = '.output-fixture/public'

// Launch rehearsal with the real stories of content/news, given one shared publication time: they stay out of a build made
// a second before it, and all four appear in their approved order in builds made at that time and a day later. The time is
// a rehearsal value.
const LAUNCH = '2030-01-01T10:00:00+03:30'
const launch = mkdtempSync(join(tmpdir(), 'oar-launch-'))
const originals = readdirSync('content/news')
  .filter((f) => f.endsWith('.json') && ORDER.includes(f.slice(0, -5)))
  .map((f) => JSON.parse(readFileSync(join('content/news', f), 'utf8')))
for (const s of originals) writeFileSync(join(launch, `${s.slug}.json`), JSON.stringify({ ...s, status: 'ready', publishedAt: undefined }))
run(['scripts/date-news.mjs', LAUNCH], { OAR_NEWS_DIR: launch })
const build = (env) => {
  run(['node_modules/nuxt/bin/nuxt.mjs', 'generate'], env)
  run(['scripts/postbuild.mjs'], env)
  run(['scripts/check-dist.mjs'], env)
}
for (const [now, published] of [
  ['2030-01-01T09:59:59+03:30', false],
  [LAUNCH, true],
  ['2030-01-02T10:00:00+03:30', true],
]) {
  build({ OAR_NEWS_DIR: launch, OAR_NEWS_NOW: now, OAR_PREVIEW_DIR: '' })
  const errors = launchErrors(out, LAUNCH, published)
  if (errors.length) throw new Error(`launch at ${now}:\n${errors.join('\n')}`)
  console.log(`news: launch rehearsal at ${now}, ${published ? 'four stories in order' : 'no story'}`)
}

// After the launch the private originals still lie in the review folder, next to new work. The preview shows the published
// stories once, the new draft with its label, and changes nothing in the folder.
const review = mkdtempSync(join(tmpdir(), 'oar-review-'))
mkdirSync(join(review, 'news'))
for (const s of [...originals, story(1, { slug: 'fixture-next' })])
  writeFileSync(join(review, 'news', `${s.slug}.json`), JSON.stringify({ ...s, status: 'draft', publishedAt: undefined }))
const folder = () => readdirSync(join(review, 'news')).map((f) => f + readFileSync(join(review, 'news', f), 'utf8'))
const before = folder().join()
build({ OAR_NEWS_DIR: launch, OAR_NEWS_NOW: LAUNCH, OAR_PREVIEW_DIR: review })
for (const [slug, draft] of [...ORDER.map((s) => [s, false]), ['fixture-next', true]])
  for (const p of ['news', 'fa/news']) {
    // The article's own header: a related card further down may rightly show the label of the new draft.
    const head = /<article[\s\S]*?<\/header>/.exec(readFileSync(join('.output-preview/public', p, slug, 'index.html'), 'utf8'))[0]
    if (head.includes('data-preview') !== draft || head.includes('<time') === draft) throw new Error(`preview after the launch: wrong label on ${p}/${slug}`)
  }
if (folder().join() !== before) throw new Error('the preview changed the review folder')
console.log('news: preview after the launch, originals untouched')

for (const count of [1, 3, 4]) {
  const dir = mkdtempSync(join(tmpdir(), 'oar-news-'))
  mkdirSync(dir, { recursive: true })
  // The oldest of several stories is featured; the rejected entries include featured ones that must not lead.
  const entries = [...Array.from({ length: count }, (_, i) => story(i + 1, count > 1 && i === 0 ? { featured: true } : {})), ...rejected()]
  entries.forEach((s, i) => writeFileSync(join(dir, `${i}.json`), JSON.stringify(s)))
  build({ OAR_NEWS_DIR: dir, OAR_PREVIEW_DIR: '' })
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
