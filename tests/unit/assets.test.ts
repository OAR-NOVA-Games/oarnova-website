import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { keptEntries } from '../../scripts/import-assets.mjs'

const entry = (file: string) => ({ file: `public/media/${file}` })
const job = (out: string, src = 'brand') => ({ out, src })

describe('asset import', () => {
  it('keeps other sources, replaces the imported one and drops only entries no job produces', () => {
    const previous = ['a.webp', 'old-group.svg', 'group/new.webp', 'kept-but-missing.webp'].map(entry)
    const all = [job('a.webp'), job('kept-but-missing.webp'), job('group/new.webp', 'foil')]
    const selected = all.filter((j) => j.src === 'foil')
    expect(keptEntries(previous, all, selected).map((e) => e.file)).toEqual(['public/media/a.webp', 'public/media/kept-but-missing.webp'])
  })
})

// check-assets is the gate behind the cleanup: whatever the manifest says, a file without an entry or an entry without
// its file fails.
const checkAssets = (files: string[], listed: string[]) => {
  const dir = mkdtempSync(join(tmpdir(), 'oar-assets-'))
  mkdirSync(join(dir, 'public/media'), { recursive: true })
  mkdirSync(join(dir, 'assets'))
  for (const f of files) writeFileSync(join(dir, 'public/media', f), f)
  const sha = (f: string) => createHash('sha256').update(f).digest('hex')
  const assets = listed.map((f) => ({
    file: `public/media/${f}`,
    sha256: sha(f),
    sourceRepo: 'r',
    sourceRevision: 'v',
    sourcePath: 'p',
    sourceSha256: 's',
    status: 'ok',
  }))
  writeFileSync(join(dir, 'assets/asset-manifest.json'), JSON.stringify({ assets }))
  return spawnSync(process.execPath, [resolve('scripts/check-assets.mjs')], { cwd: dir, encoding: 'utf8' })
}

describe('check-assets', () => {
  it('passes when files and entries match', () => {
    expect(checkAssets(['a.webp'], ['a.webp']).status).toBe(0)
  })
  it('fails a file left behind after its entry was dropped', () => {
    const r = checkAssets(['a.webp', 'old-group.svg'], ['a.webp'])
    expect(r.status).toBe(1)
    expect(r.stderr).toContain('public/media/old-group.svg: not in asset manifest')
  })
  it('fails an entry whose file is missing', () => {
    const r = checkAssets(['a.webp'], ['a.webp', 'gone.webp'])
    expect(r.status).toBe(1)
    expect(r.stderr).toContain('public/media/gone.webp: listed but missing')
  })
})
