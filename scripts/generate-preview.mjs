// Local review build with unpublished stories and media. Never part of a release: separate output folder, noindex,
// visible labels, and check-dist/artifact refuse its markers.
// Usage: npm run generate:preview -- <folder outside this repository>
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { relative, resolve } from 'node:path'

const dir = process.argv[2] && resolve(process.argv[2])
if (!dir || !existsSync(dir)) {
  console.error('usage: npm run generate:preview -- <folder with news/, media/ and gallery.json>')
  process.exit(2)
}
if (!relative(process.cwd(), dir).startsWith('..') && resolve(process.cwd()).slice(0, 2) === dir.slice(0, 2)) {
  console.error('Keep unpublished work outside this repository: it is public.')
  process.exit(2)
}
const env = { ...process.env, OAR_PREVIEW_DIR: dir }
for (const args of [['node_modules/nuxt/bin/nuxt.mjs', 'generate'], ['scripts/postbuild.mjs'], ['scripts/check-dist.mjs']]) {
  const { status } = spawnSync(process.execPath, args, { stdio: 'inherit', env })
  if (status) process.exit(status)
}
