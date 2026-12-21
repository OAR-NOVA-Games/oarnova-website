// Imports approved brand assets from local exports of the source repositories
// into public/media and records provenance in assets/asset-manifest.json.
//
// Usage: node scripts/import-assets.mjs <export-root> [repo-key]
//   <export-root>/<repo-key>/<path inside source repo>
//   With a repo-key only that source is imported; other manifest entries are kept as they are.
// Source files are read only; nothing outside public/media and the manifest is written.
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { cutOut, patchFor } from './cutouts.mjs'

// Imported by tests for keptEntries(); only a direct run imports anything.
const main = import.meta.url === pathToFileURL(process.argv[1] ?? '').href
const [root, only] = main ? process.argv.slice(2) : []
if (main && !root) {
  console.error('usage: node scripts/import-assets.mjs <export-root>')
  process.exit(2)
}

const sources = {
  chista: { repo: 'OAR-NOVA-Games/Chista', revision: '418bf4d4ffdb58773f84626f82828d2e8cdc752e' },
  dooma: { repo: 'OAR-NOVA-Games/Dooma', revision: '914d20b8c4312666e0258071781bef22026cb50a' },
  yarizan: { repo: 'osameh15/YariZan', revision: '30ffa0580f6f743ee4d5241585b584d1dad6ef1a' },
  // Owner-approved design kit, delivered as files outside any repository; sourceSha256 identifies each one.
  brand: { repo: 'brand kits 1.0 (not in Git)', revision: '2026-12' },
  worlds: { repo: 'design kit (not in Git)', revision: 'Cinematic-v2' },
  foil: { repo: 'OAR NOVA GROUP foil kit (not in Git)', revision: '2026-12-21' },
  news: { repo: 'approved news review folder (not in Git)', revision: '2026-12-21' },
}

const worlds = ['origin', 'dooma', 'chista', 'yarizan', 'meepluna', 'nova']
const journeyStatus = 'journey artwork approved by owner 2026-12-21'
// Story slug -> figure name on the site -> reviewed file. Covers follow the <slug>-<size>.webp naming of the review folder.
const newsMedia = {
  'yarizan-grade-1': { contents: 'grade-3' },
  'yarizan-number-builder': { 'shot-1': 'number-1', 'shot-2': 'number-2' },
  'yarizan-bundle-builder': { 'shot-1': 'bundle-1', 'shot-2': 'bundle-2' },
  'yarizan-combination-land': Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`shot-${n}`, `land-${n}`])),
}
const newsStatus = 'approved by owner for publication 2026-12-21'
// Boxes in plate pixels; app/utils/journeyTransit.ts places the files with the same numbers.
const lifts = {
  fragment: { plate: 'origin', box: { left: 452, top: 18, width: 92, height: 78 }, key: 'basalt', patch: true },
  plane: { plate: 'yarizan', box: { left: 770, top: 240, width: 200, height: 145 }, key: 'red', patch: true },
  meeple: {
    plate: 'meepluna',
    box: { left: 248, top: 231, width: 401, height: 466 },
    // Traced by hand, then snapped to the painted edge.
    outline: [
      [440, 237],
      [473, 235],
      [500, 240],
      [527, 255],
      [547, 278],
      [558, 305],
      [562, 332],
      [557, 358],
      [547, 375],
      [540, 382],
      [557, 385],
      [573, 392],
      [583, 400],
      [617, 420],
      [637, 443],
      [648, 463],
      [652, 480],
      [650, 500],
      [643, 513],
      [627, 518],
      [607, 520],
      [593, 523],
      [600, 543],
      [610, 563],
      [620, 583],
      [630, 610],
      [635, 637],
      [635, 653],
      [630, 663],
      [617, 668],
      [583, 668],
      [560, 664],
      [550, 657],
      [547, 650],
      [540, 633],
      [517, 600],
      [503, 588],
      [493, 590],
      [483, 607],
      [467, 647],
      [450, 673],
      [433, 687],
      [383, 695],
      [350, 693],
      [327, 682],
      [321, 655],
      [320, 615],
      [300, 603],
      [301, 590],
      [310, 560],
      [322, 537],
      [317, 533],
      [290, 527],
      [270, 520],
      [258, 505],
      [255, 485],
      [265, 455],
      [295, 420],
      [340, 392],
      [350, 383],
      [373, 378],
      [380, 372],
      [370, 355],
      [362, 332],
      [360, 305],
      [370, 278],
      [390, 257],
      [417, 242],
    ],
  },
}
const liftStatus = 'derived from approved journey artwork: plate pixels inside the object outline (patch: smoothed surroundings); owner review 2026-12-21'

const INK = '#10100f'

// copy: byte-identical; webp: re-encode (lossless keeps every logo pixel); compose: OG/favicon cards.
const jobs = [
  // Studio mark — approved raster, white line art on transparent.
  {
    out: 'studio/oar-nova-logo-512.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/studio/oar-nova-games-logo-512w.webp',
    op: 'copy',
    purpose: 'Header and footer studio mark',
    status: 'approved',
  },
  {
    out: 'studio/oar-nova-logo-192.webp',
    src: 'chista',
    path: 'docs/brand/studio/oar-nova-games-logo-1024.png',
    op: 'webp',
    width: 192,
    lossless: true,
    purpose: 'Header and footer studio mark (shown at 40-92 px)',
    status: 'approved',
  },
  {
    out: 'studio/oar-nova-logo-1024.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/studio/oar-nova-games-logo-1024w.webp',
    op: 'copy',
    purpose: 'Large studio mark (About, 404)',
    status: 'approved',
  },

  // Dooma — official logo (identical to Runtime/DoomaLogo.png) and runtime loading background.
  {
    out: 'dooma/logo-512.webp',
    src: 'dooma',
    path: 'images/logo.png',
    op: 'webp',
    width: 512,
    lossless: true,
    purpose: 'Dooma logo on chapter and detail page',
    status: 'approved by owner for marketing use 2026-10-17',
  },
  {
    out: 'dooma/logo-1024.webp',
    src: 'dooma',
    path: 'images/logo.png',
    op: 'webp',
    lossless: true,
    purpose: 'Dooma logo, high density',
    status: 'approved by owner for marketing use 2026-10-17',
  },
  {
    out: 'dooma/field-480.webp',
    src: 'dooma',
    path: 'images/LoadingBackground.png',
    op: 'webp',
    width: 480,
    quality: 82,
    purpose: 'Dooma chapter field (mobile)',
    status: 'approved by owner for marketing use 2026-10-17',
  },
  {
    out: 'dooma/field-941.webp',
    src: 'dooma',
    path: 'images/LoadingBackground.png',
    op: 'webp',
    quality: 82,
    purpose: 'Dooma chapter field (desktop)',
    status: 'approved by owner for marketing use 2026-10-17',
  },

  // Chista — approved raster v1 logo/emblem and Default Night splash.
  {
    out: 'chista/logo-400.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/brand/logo-horizontal-400w.webp',
    op: 'copy',
    purpose: 'Chista logo',
    status: 'approved',
  },
  {
    out: 'chista/logo-800.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/brand/logo-horizontal-800w.webp',
    op: 'copy',
    purpose: 'Chista logo, high density',
    status: 'approved',
  },
  {
    out: 'chista/night-1920.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/splash/default-night/default-night-desktop-landscape-1920x1080.webp',
    op: 'copy',
    purpose: 'Chista chapter art (desktop)',
    status: 'approved',
  },
  {
    out: 'chista/night-960.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/splash/default-night/default-night-desktop-landscape-1920x1080.webp',
    op: 'webp',
    width: 960,
    quality: 80,
    purpose: 'Chista chapter art (tablet)',
    status: 'approved',
  },
  {
    out: 'chista/night-portrait-540.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/splash/default-night/default-night-mobile-portrait-1080x1920.webp',
    op: 'webp',
    width: 540,
    quality: 80,
    purpose: 'Chista chapter art (phone)',
    status: 'approved',
  },
  {
    out: 'chista/night-portrait-720.webp',
    src: 'chista',
    path: 'apps/web/public/assets/chista/splash/default-night/default-night-mobile-portrait-1080x1920.webp',
    op: 'webp',
    width: 720,
    quality: 74,
    purpose: 'Chista chapter art (phone, high density)',
    status: 'approved',
  },

  // YariZan — approved brand kit v1 web exports.
  {
    out: 'yarizan/logo-horizontal-1600.webp',
    src: 'yarizan',
    path: 'docs/YariZan_Brand_Kit_v1/05_Web/YariZan_Horizontal_1600w.webp',
    op: 'copy',
    purpose: 'YariZan horizontal logo, high density',
    status: 'approved',
  },
  {
    out: 'yarizan/logo-horizontal-800.webp',
    src: 'yarizan',
    path: 'docs/YariZan_Brand_Kit_v1/05_Web/YariZan_Horizontal_1600w.webp',
    op: 'webp',
    width: 800,
    lossless: true,
    purpose: 'YariZan horizontal logo',
    status: 'approved',
  },
  {
    out: 'yarizan/logo-primary-1024.webp',
    src: 'yarizan',
    path: 'docs/YariZan_Brand_Kit_v1/05_Web/YariZan_Primary_1024w.webp',
    op: 'copy',
    purpose: 'YariZan primary logo, high density',
    status: 'approved',
  },
  {
    out: 'yarizan/logo-primary-512.webp',
    src: 'yarizan',
    path: 'docs/YariZan_Brand_Kit_v1/05_Web/YariZan_Primary_1024w.webp',
    op: 'webp',
    width: 512,
    lossless: true,
    purpose: 'YariZan primary logo',
    status: 'approved',
  },

  // Social cards and icons — official marks placed unchanged on flat backgrounds.
  {
    out: 'og/studio.png',
    src: 'chista',
    path: 'apps/web/public/assets/chista/studio/oar-nova-games-logo-1024w.webp',
    op: 'card',
    bg: INK,
    logoHeight: 420,
    purpose: 'Open Graph card (studio pages)',
    status: 'derived from approved',
  },
  {
    out: 'og/dooma.png',
    src: 'dooma',
    path: 'images/logo.png',
    op: 'card',
    bg: '#0a1720',
    logoHeight: 560,
    purpose: 'Open Graph card (Dooma)',
    status: 'derived from owner-approved 2026-10-17',
  },
  {
    out: 'og/chista.jpg',
    src: 'chista',
    path: 'apps/web/public/assets/chista/splash/default-night/default-night-desktop-landscape-1920x1080.webp',
    op: 'crop',
    width: 1200,
    height: 630,
    purpose: 'Open Graph card (Chista)',
    status: 'derived from approved',
  },
  {
    out: 'og/yarizan.png',
    src: 'yarizan',
    path: 'docs/YariZan_Brand_Kit_v1/05_Web/YariZan_Horizontal_1600w.webp',
    op: 'card',
    bg: '#f3ecdc',
    logoHeight: 360,
    purpose: 'Open Graph card (YariZan)',
    status: 'derived from approved',
  },
  {
    out: 'icons/symbol-white-32.png',
    src: 'chista',
    path: 'docs/brand/studio/oar-nova-games-logo-1024.png',
    op: 'icon-transparent',
    size: 32,
    purpose: 'Favicon, white controller symbol on transparent',
    markOnly: true,
    status: 'derived from approved; symbol-only crop approved by owner 2026-10-17',
  },
  {
    out: 'icons/symbol-white-64.png',
    src: 'chista',
    path: 'docs/brand/studio/oar-nova-games-logo-1024.png',
    op: 'icon-transparent',
    size: 64,
    purpose: 'Favicon, high density',
    markOnly: true,
    status: 'derived from approved; symbol-only crop approved by owner 2026-10-17',
  },
  {
    out: 'icons/apple-touch-icon.png',
    src: 'chista',
    path: 'docs/brand/studio/oar-nova-games-logo-1024.png',
    op: 'icon',
    size: 180,
    purpose: 'Apple touch icon',
    markOnly: true,
    status: 'derived from approved; symbol-only crop approved by owner 2026-10-17',
  },

  // Parent group lockups: the foil versions, which the kit names for websites (owner choice 2026-12-21). The kit's SVGs
  // only wrap these PNGs, so the site gets WebP at the sizes it shows; nothing is redrawn.
  ...['horizontal', 'fa-horizontal'].flatMap((f) =>
    [640, undefined].map((width) => ({
      out: `group/foil-${f}${width ? `-${width}` : ''}.webp`,
      src: 'foil',
      path: `OAR-NOVA-Foil/08-Foil/${f}.png`,
      op: 'webp',
      width,
      quality: 90,
      purpose: 'Group foil lockup (footer, About)',
      status: 'approved kit; group identity approved by owner 2026-12-21',
    })),
  ),
  {
    out: 'meepluna/horizontal.svg',
    src: 'brand',
    path: 'MEEPLUNA/01-Vector/on-dark/horizontal.svg',
    op: 'copy',
    purpose: 'Meepluna lockup on dark',
    status: 'approved kit',
  },
  {
    out: 'og/meepluna.jpg',
    src: 'brand',
    path: 'MEEPLUNA/04-Social/share-1200x630.webp',
    op: 'crop',
    width: 1200,
    height: 630,
    purpose: 'Open Graph card (Meepluna)',
    status: 'approved kit',
  },

  // Homepage journey — scene plates, orbit controls and the planets of the closing constellation.
  ...['origin', 'chista', 'yarizan', 'meepluna'].flatMap((w) => [
    { out: `journey/${w}-1672.webp`, src: 'worlds', path: `site/assets/${w}.webp`, op: 'copy', purpose: `Journey scene (${w})`, status: journeyStatus },
    {
      out: `journey/${w}-960.webp`,
      src: 'worlds',
      path: `site/assets/${w}.webp`,
      op: 'webp',
      width: 960,
      quality: 78,
      purpose: `Journey scene (${w}), small screens`,
      status: journeyStatus,
    },
  ]),
  ...worlds.map((w) => ({
    out: `journey/mini-${w}.webp`,
    src: 'worlds',
    path: `site/assets/mini/${w}.webp`,
    op: 'copy',
    purpose: `Orbit control (${w})`,
    status: journeyStatus,
  })),
  ...worlds
    .filter((w) => !['origin', 'nova'].includes(w))
    .map((w) => ({
      out: `journey/planet-${w}.webp`,
      src: 'worlds',
      path: `site/assets/planets/${w}.webp`,
      op: 'copy',
      purpose: `Closing constellation (${w})`,
      status: journeyStatus,
    })),

  // Objects that travel between chapters: cut from the plates themselves, plus the patch that covers each one's place
  // while it is away (the meeple needs none: Nova covers the table before it lifts). See scripts/cutouts.mjs.
  ...Object.entries(lifts).flatMap(([name, lift]) => [
    {
      out: `journey/lift-${name}.webp`,
      src: 'worlds',
      path: `site/assets/${lift.plate}.webp`,
      op: 'cut',
      lift,
      purpose: `Journey: travelling ${name}`,
      status: liftStatus,
    },
    ...(lift.patch
      ? [
          {
            out: `journey/patch-${name}.webp`,
            src: 'worlds',
            path: `site/assets/${lift.plate}.webp`,
            op: 'patch',
            lift,
            purpose: `Journey: plate without the ${name}`,
            status: liftStatus,
          },
        ]
      : []),
  ]),

  // News: the covers and screenshots of the four approved YariZan stories, byte-identical to the reviewed files.
  ...Object.entries(newsMedia).flatMap(([slug, figures]) => [
    ...['hero', 'card', 'thumb', 'share'].map((size) => ({
      out: `news/${slug}/${size}.webp`,
      src: 'news',
      path: `media/${slug}-${size}.webp`,
      op: 'copy',
      purpose: `News cover (${size})`,
      status: newsStatus,
    })),
    ...Object.entries(figures).map(([out, from]) => ({
      out: `news/${slug}/${out}.webp`,
      src: 'news',
      path: `media/${from}.webp`,
      op: 'copy',
      purpose: 'News figure and product page screenshot',
      status: newsStatus,
    })),
  ]),
]

// Controller symbol only (owner decision 2026-10-17): the studio logo cut above its wordmark,
// at the first fully transparent band below mid-height, then trimmed. Lines are not redrawn.
async function markOnly(input) {
  const { data, info } = await sharp(input).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const empty = (y) => {
    for (let x = 0; x < info.width; x++) if (data[(y * info.width + x) * 4 + 3] > 40) return false
    return true
  }
  let cut = 0
  for (let y = Math.floor(info.height * 0.55), run = 0; y < info.height && !cut; y++) {
    run = empty(y) ? run + 1 : 0
    if (run === 15) cut = y - 14
  }
  if (!cut) throw new Error('no gap between symbol and wordmark')
  const top = await sharp(input).extract({ left: 0, top: 0, width: info.width, height: cut }).png().toBuffer()
  return sharp(top).trim().toBuffer()
}

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex')

async function render(job, input) {
  switch (job.op) {
    case 'copy':
      return { buf: input, transform: 'byte-identical copy' }
    case 'webp': {
      let img = sharp(input)
      if (job.width) img = img.resize({ width: job.width })
      const buf = await img.webp(job.lossless ? { lossless: true, effort: 6 } : { quality: job.quality, effort: 6 }).toBuffer()
      return { buf, transform: `${job.width ? `resize width ${job.width}, ` : ''}webp ${job.lossless ? 'lossless' : `q${job.quality}`}` }
    }
    case 'cut':
    case 'patch': {
      const cut = await cutOut(input, job.lift)
      const png = job.op === 'cut' ? cut.rgba : await patchFor(cut, job.lift.box)
      const buf = await sharp(png).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toBuffer()
      const { left, top, width, height } = job.lift.box
      const how = job.lift.key ? `colour key ${job.lift.key}` : 'traced outline snapped to the painted edge'
      return { buf, transform: `${job.op === 'cut' ? `cut-out (${how})` : 'patch of the cut-out hole'}, box ${left},${top} ${width}x${height}, webp q90` }
    }
    case 'crop': {
      const buf = await sharp(input).resize(job.width, job.height, { fit: 'cover', position: 'centre' }).jpeg({ quality: 84, mozjpeg: true }).toBuffer()
      return { buf, transform: `cover crop ${job.width}x${job.height}, jpeg q84` }
    }
    case 'card': {
      const logo = await sharp(input).resize({ height: job.logoHeight }).toBuffer()
      const buf = await sharp({ create: { width: 1200, height: 630, channels: 3, background: job.bg } })
        .composite([{ input: logo, gravity: 'centre' }])
        .png({ compressionLevel: 9 })
        .toBuffer()
      return { buf, transform: `logo scaled to height ${job.logoHeight}, centred on ${job.bg} 1200x630` }
    }
    case 'icon-transparent': {
      // Empty transparent margins are trimmed so the mark fills the tab; the artwork itself is untouched.
      const logo = job.markOnly ? await markOnly(input) : await sharp(input).trim().toBuffer()
      const buf = await sharp(logo)
        .resize(job.size, job.size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png({ compressionLevel: 9 })
        .toBuffer()
      return {
        buf,
        transform: `${job.markOnly ? 'controller symbol only (wordmark removed), ' : ''}transparent margins trimmed, contained in ${job.size}px transparent square`,
      }
    }
    case 'icon': {
      const pad = Math.round(job.size * 0.08)
      const logo = await sharp(job.markOnly ? await markOnly(input) : input)
        .resize(job.size - pad * 2, job.size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .toBuffer()
      const buf = await sharp({ create: { width: job.size, height: job.size, channels: 3, background: INK } })
        .composite([{ input: logo, gravity: 'centre' }])
        .png({ compressionLevel: 9 })
        .toBuffer()
      return { buf, transform: `${job.markOnly ? 'controller symbol only, ' : ''}logo on ${INK} square ${job.size}px` }
    }
  }
  throw new Error(`unknown op ${job.op}`)
}

/**
 * Manifest entries a partial import keeps: those of other sources whose job still exists. An entry whose job is gone
 * is dropped, never its file: a file left behind then fails check-assets as "not in asset manifest", and a missing file
 * of a kept entry fails it as "listed but missing". Nothing disappears silently.
 */
export function keptEntries(previous, all, selected) {
  const replaced = new Set(selected.map((j) => `public/media/${j.out}`))
  const current = new Set(all.map((j) => `public/media/${j.out}`))
  return previous.filter((a) => !replaced.has(a.file) && current.has(a.file))
}

const manifest = 'assets/asset-manifest.json'
const selected = main ? jobs.filter((j) => !only || j.src === only) : []
const entries = main && only ? keptEntries(JSON.parse(await readFile(manifest, 'utf8')).assets, jobs, selected) : []
for (const job of selected) {
  const input = await readFile(join(root, job.src, job.path))
  const { buf, transform } = await render(job, input)
  const dest = join('public/media', job.out)
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, buf)
  const meta = await sharp(buf).metadata()
  entries.push({
    file: `public/media/${job.out}`,
    sha256: sha256(buf),
    bytes: buf.length,
    width: meta.width,
    height: meta.height,
    sourceRepo: sources[job.src].repo,
    sourceRevision: sources[job.src].revision,
    sourcePath: job.path,
    sourceSha256: sha256(input),
    transform,
    purpose: job.purpose,
    status: job.status,
  })
  console.log(`${job.out}  ${buf.length} B  ${transform}`)
}

if (main) {
  await writeFile(manifest, JSON.stringify({ generatedBy: 'scripts/import-assets.mjs', assets: entries }, null, 2) + '\n')
  console.log(`${selected.length} assets written, ${entries.length} in the manifest`)
}
