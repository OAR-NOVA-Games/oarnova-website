// Cut-outs of painted objects for the homepage journey, made from the approved plates by scripts/import-assets.mjs.
// Nothing is drawn: a cut-out keeps the plate's own pixels inside the object's outline, and a patch only smooths the
// plate's surroundings into the small hole the object leaves (normalised diffusion). Coordinates are plate pixels.
import sharp from 'sharp'

const hue = (r, g, b) => {
  const max = Math.max(r, g, b)
  const span = max - Math.min(r, g, b)
  if (!span) return 0
  const h = max === r ? ((g - b) / span) % 6 : max === g ? (b - r) / span + 2 : (r - g) / span + 4
  return (h * 60 + 360) % 360
}
/** Colour keys: which pixels of the box belong to the object. */
const keys = {
  // Red folded paper, its shaded underside included.
  red: (r, g, b) => (hue(r, g, b) < 27 || hue(r, g, b) > 340) && (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(1, r, g, b) > 0.42,
  // Dark basalt and the gold in its cracks, against the dusk sky.
  basalt: (r, g, b) => r + g + b < 120 || (r > 110 && r - b > 45),
}

const NEIGHBOURS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]

/** Largest connected region of the key, with every enclosed gap filled. */
function keyMask(rgb, w, h, key) {
  const on = new Uint8Array(w * h)
  for (let i = 0; i < w * h; i++) on[i] = keys[key](rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]) ? 1 : 0
  const region = new Int32Array(w * h).fill(-1)
  let best = -1
  let bestSize = 0
  for (let i = 0; i < w * h; i++) {
    if (!on[i] || region[i] >= 0) continue
    const stack = [i]
    region[i] = i
    let n = 0
    while (stack.length) {
      const p = stack.pop()
      n++
      for (const [dx, dy] of NEIGHBOURS) {
        const x = (p % w) + dx
        const y = Math.floor(p / w) + dy
        const q = y * w + x
        if (x >= 0 && y >= 0 && x < w && y < h && on[q] && region[q] < 0) (stack.push(q), (region[q] = i))
      }
    }
    if (n > bestSize) [best, bestSize] = [i, n]
  }
  // Outside = background reachable from the border; everything else is the object.
  const outside = new Uint8Array(w * h)
  const stack = []
  for (let i = 0; i < w * h; i++) {
    const x = i % w
    const y = Math.floor(i / w)
    if ((x === 0 || y === 0 || x === w - 1 || y === h - 1) && region[i] !== best) (stack.push(i), (outside[i] = 1))
  }
  while (stack.length) {
    const p = stack.pop()
    for (const [dx, dy] of NEIGHBOURS) {
      const x = (p % w) + dx
      const y = Math.floor(p / w) + dy
      const q = y * w + x
      if (x >= 0 && y >= 0 && x < w && y < h && !outside[q] && region[q] !== best) (stack.push(q), (outside[q] = 1))
    }
  }
  return outside.map((o) => (o ? 0 : 255))
}

/** A coarse traced outline moved onto the strongest light-to-dark edge within `range` pixels along its normals. */
function snap(lum, W, H, points, range) {
  const at = (x, y) => lum[Math.max(0, Math.min(H - 1, Math.round(y))) * W + Math.max(0, Math.min(W - 1, Math.round(x)))]
  const dense = points.flatMap(([ax, ay], i) => {
    const [bx, by] = points[(i + 1) % points.length]
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3))
    return Array.from({ length: n }, (_, k) => [ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n])
  })
  const area = dense.reduce((a, [ax, ay], i) => a + ax * dense[(i + 1) % dense.length][1] - dense[(i + 1) % dense.length][0] * ay, 0)
  const side = Math.sign(area)
  const normals = dense.map((_, i) => {
    const [px, py] = dense[(i - 1 + dense.length) % dense.length]
    const [nx, ny] = dense[(i + 1) % dense.length]
    const l = Math.hypot(nx - px, ny - py) || 1
    return [((ny - py) / l) * side, (-(nx - px) / l) * side]
  })
  const shift = dense.map(([x, y], i) => {
    const [ox, oy] = normals[i]
    let best = 0
    let score = -Infinity
    for (let d = -range; d <= range; d += 0.5) {
      const s = at(x + ox * (d - 1.5), y + oy * (d - 1.5)) - at(x + ox * (d + 1.5), y + oy * (d + 1.5)) - Math.abs(d) * 0.6
      if (s > score) [best, score] = [d, s]
    }
    return best
  })
  // A median over nine neighbours keeps the outline from jumping onto a stray texture edge.
  return dense.map(([x, y], i) => {
    const near = Array.from({ length: 9 }, (_, k) => shift[(i + k - 4 + dense.length) % dense.length]).sort((a, b) => a - b)
    // 0.8 px inside the edge, so no background shows around the object.
    return [x + normals[i][0] * (near[4] - 0.8), y + normals[i][1] * (near[4] - 0.8)]
  })
}

/** The object in `box`, as RGBA at plate resolution; `mask` is its coverage (0…255) for the patch. */
export async function cutOut(input, { box, key, outline }) {
  const rgb = await sharp(input).extract(box).removeAlpha().raw().toBuffer()
  const { width: w, height: h } = box
  let mask
  if (key) mask = keyMask(rgb, w, h, key)
  else {
    const { data, info } = await sharp(input).removeAlpha().greyscale().blur(1.2).extractChannel(0).raw().toBuffer({ resolveWithObject: true })
    const path = snap(data, info.width, info.height, outline, 4)
    const d = `M${path.map(([x, y]) => `${(x - box.left).toFixed(1)} ${(y - box.top).toFixed(1)}`).join('L')}Z`
    mask = await sharp(Buffer.from(`<svg width="${w}" height="${h}"><path d="${d}" fill="#fff"/></svg>`))
      .extractChannel(0)
      .raw()
      .toBuffer()
  }
  // A one-pixel soft edge, as the painting has.
  const alpha = await sharp(Buffer.from(mask), { raw: { width: w, height: h, channels: 1 } })
    .blur(0.6)
    .extractChannel(0)
    .raw()
    .toBuffer()
  const pixels = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    rgb.copy(pixels, i * 4, i * 3, i * 3 + 3)
    pixels[i * 4 + 3] = alpha[i]
  }
  const rgba = await sharp(pixels, { raw: { width: w, height: h, channels: 4 } })
    .png()
    .toBuffer()
  return { rgba, mask, rgb }
}

/** The plate without the object: its hole (grown by 3 px) filled from the surroundings, fading out over 4 px. */
export async function patchFor({ mask, rgb }, { width: w, height: h }) {
  const grow = (m, r) =>
    m.map((_, i) => {
      const x = i % w
      const y = Math.floor(i / w)
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) if (x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < h && m[(y + dy) * w + x + dx] > 127) return 255
      return 0
    })
  const hole = grow(mask, 3)
  const edge = grow(hole, 4)
  const weight = Float32Array.from(hole, (v) => (v ? 0 : 1))
  const colour = Float32Array.from(rgb, (v, i) => (hole[Math.floor(i / 3)] ? 0 : v))
  for (let pass = 0; pass < 400; pass++)
    for (let i = 0; i < w * h; i++) {
      if (!hole[i]) continue
      const x = i % w
      const y = Math.floor(i / w)
      let sum = 0
      const c = [0, 0, 0]
      for (const [dx, dy] of NEIGHBOURS) {
        if (x + dx < 0 || y + dy < 0 || x + dx >= w || y + dy >= h) continue
        const q = (y + dy) * w + x + dx
        sum += weight[q]
        for (let k = 0; k < 3; k++) c[k] += colour[q * 3 + k] * weight[q]
      }
      if (sum) for (let k = 0; k < 3; k++) colour[i * 3 + k] = c[k] / sum
      if (sum) weight[i] = Math.min(1, sum / 4 + 0.25)
    }
  const out = Buffer.alloc(w * h * 4)
  for (let i = 0; i < w * h; i++) {
    for (let k = 0; k < 3; k++) out[i * 4 + k] = Math.round(colour[i * 3 + k])
    out[i * 4 + 3] = hole[i] ? 255 : edge[i] ? 140 : 0
  }
  return sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .blur(0.8)
    .png()
    .toBuffer()
}
