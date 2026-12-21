import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { story } from '../news/fixtures'

// A synthetic private folder; the real one never enters the repository.
const priv = mkdtempSync(join(tmpdir(), 'oar-private-'))
mkdirSync(join(priv, 'news'))
mkdirSync(join(priv, 'media'))
const draft = story(1, { status: 'draft', slug: 'secret-draft', title: { en: 'An unannounced headline', fa: 'تیتری که هنوز اعلام نشده' } })
writeFileSync(join(priv, 'news', '1.json'), JSON.stringify(draft))
writeFileSync(join(priv, 'media', 'cover-x.webp'), 'private cover bytes')

const check = (files: Record<string, string>) => {
  const out = mkdtempSync(join(tmpdir(), 'oar-out-'))
  for (const [name, body] of Object.entries(files)) writeFileSync(join(out, name), body)
  return spawnSync(process.execPath, ['scripts/check-isolation.mjs', priv, out], { encoding: 'utf8' })
}

describe('check-isolation', () => {
  it('passes a release with code that only names News, and public edition ids', () => {
    const r = check({ 'a.js': 'to:`/news/`,"data-preview":``,id:`number-builder`', 'index.html': '<h1>Studio</h1>' })
    expect(r.status, r.stderr).toBe(0)
  })

  it('finds a title, a slug, a media name or media bytes, and never prints the private text', () => {
    for (const leak of ['An unannounced headline', 'تیتری که هنوز اعلام نشده', '/news/secret-draft/', 'cover-x.webp']) {
      const r = check({ 'a.js': `x=${JSON.stringify(leak)}` })
      expect(r.status, leak).toBe(1)
      expect(r.stderr).toMatch(/story 1\.|media file 1/)
      expect(r.stderr).not.toContain('unannounced')
    }
    // A copied media file under another name is found by its checksum.
    const copy = check({ 'renamed.webp': 'private cover bytes' })
    expect(copy.status).toBe(1)
    expect(copy.stderr).toContain('media file 1 content')
  })

  it('leaves out what this checkout publishes, and still finds the rest', () => {
    // A checkout whose content/ publishes the story's title and whose public/media holds its cover.
    const repo = mkdtempSync(join(tmpdir(), 'oar-repo-'))
    mkdirSync(join(repo, 'content/news'), { recursive: true })
    mkdirSync(join(repo, 'public/media'), { recursive: true })
    writeFileSync(join(repo, 'content/news/x.json'), JSON.stringify({ title: draft.title }))
    writeFileSync(join(repo, 'public/media/cover.webp'), 'private cover bytes')
    const out = mkdtempSync(join(tmpdir(), 'oar-out-'))
    const run = (body: string) => {
      writeFileSync(join(out, 'a.html'), body)
      return spawnSync(process.execPath, [join(process.cwd(), 'scripts/check-isolation.mjs'), priv, out], { cwd: repo, encoding: 'utf8' })
    }
    writeFileSync(join(out, 'cover.webp'), 'private cover bytes')
    expect(run('<h1>An unannounced headline</h1>').status).toBe(0)
    // The published cover's review-folder name, as the asset manifest records it.
    expect(run('{"sourcePath":"media/cover-x.webp"}').status).toBe(0)
    expect(run('<p>/news/secret-draft/</p>').status).toBe(1)
  })

  it('refuses to run without a private folder or with an empty output', () => {
    expect(spawnSync(process.execPath, ['scripts/check-isolation.mjs'], { encoding: 'utf8' }).status).toBe(2)
    expect(check({}).status).toBe(2)
  })
})
