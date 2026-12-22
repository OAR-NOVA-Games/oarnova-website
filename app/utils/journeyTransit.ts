// The links between chapters: an object carried from each world into the next (a basalt fragment, Dooma's centre O, a
// shard of Chista's star, YariZan's paper plane, Meepluna's meeple), with the light around them: grid crossings that
// become the star, a lit window, the plane's wake and the orbit that opens into Nova. The plates themselves are never
// warped or moved; a cut-out travels only while its place is covered. Everything is a function of the scroll position, so
// it runs backwards the same way. Coordinates are pixels of the 1672×941 plates (docs/MOTION.md lists what changes when a
// plate is replaced).
const PLATE = { w: 1672, h: 941 }

type Point = readonly [number, number]
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const mix = (a: number, b: number, p: number) => a + (b - a) * p

/** Where `object-fit: cover` puts a plate: position and scale of its top left corner. */
export function plate(w: number, h: number, posX: number) {
  const k = Math.max(w / PLATE.w, h / PLATE.h)
  return { k, x: (w - PLATE.w * k) * posX, y: (h - PLATE.h * k) / 2 }
}

// Chista: the sixteen corners of the star over the dome, clockwise. Dooma's 3×3 board has sixteen grid crossings.
export const star: Point[] = [
  [546.5, 29.5],
  [575.5, 60],
  [614.2, 60],
  [614.2, 97],
  [644.7, 126],
  [614.2, 155],
  [614.2, 192],
  [575.5, 192],
  [546.5, 217],
  [516.7, 192],
  [478.2, 192],
  [478.2, 155],
  [447.5, 126],
  [478.2, 97.2],
  [478.2, 60.2],
  [516.7, 60.2],
]
export const windowLight = { x0: 566, y0: 445, x1: 614, y1: 586 }
// The plane's place in the plate (centre of its cut-out) and its flight: up and round, down onto the top card's edge.
const flight: Point[] = [
  [870, 312.5],
  [1000, 215],
  [610, 430],
  [856, 661.7],
]
const cardEdge = { from: [751.5, 618] as Point, to: [985.7, 656.6] as Point }
const ring = { x: 441.5, y: 455.5, rx: 281, ry: 74, turn: 20.5 }
/** Objects cut from the plates (scripts/import-assets.mjs uses the same boxes). Centre and height in plate pixels. */
export const lifted = {
  fragment: { x: 498, y: 57, w: 92, h: 78, box: [452, 18] as Point },
  plane: { x: 870, y: 312.5, w: 200, h: 145, box: [770, 240] as Point },
  meeple: { x: 448.5, y: 464, w: 401, h: 466 },
}
const starCentre: Point = [546.5, 123.25]
const shardCentre: Point = [471, 126]

const bezier = (p: number, axis: 0 | 1) => {
  const q = 1 - p
  return q ** 3 * flight[0]![axis] + 3 * q * q * p * flight[1]![axis] + 3 * q * p * p * flight[2]![axis] + p ** 3 * flight[3]![axis]
}
/** Direction of the flight in degrees at p. */
const heading = (p: number) => {
  const d = (axis: 0 | 1) =>
    3 * (1 - p) ** 2 * (flight[1]![axis] - flight[0]![axis]) +
    6 * (1 - p) * p * (flight[2]![axis] - flight[1]![axis]) +
    3 * p * p * (flight[3]![axis] - flight[2]![axis])
  return (Math.atan2(d(1), d(0)) * 180) / Math.PI
}
/** Order of the board's crossings around its centre, so each one travels to the nearest part of the star. */
export const crossingOrder = Array.from({ length: 16 }, (_, i) => i).sort((a, b) => {
  const angle = (i: number) => (Math.atan2(Math.floor(i / 4) - 1.5, (i % 4) - 1.5) + Math.PI * 2.5 + 0.001) % (Math.PI * 2)
  const far = (i: number) => Math.hypot(Math.floor(i / 4) - 1.5, (i % 4) - 1.5)
  return angle(a) - angle(b) || far(a) - far(b)
})

/** Mask of the YariZan scene: it opens out of the lit window as a soft glow, never as a hard-edged rectangle. */
export function windowMask(w: number, h: number, p: ReturnType<typeof plate>, v: number) {
  const cx = p.x + ((windowLight.x0 + windowLight.x1) / 2) * p.k
  const cy = p.y + ((windowLight.y0 + windowLight.y1) / 2) * p.k
  const far = 2 * Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) // solid to 60% of this covers every corner
  const rx = mix(((windowLight.x1 - windowLight.x0) / 2) * p.k, far, v * v)
  const ry = mix(((windowLight.y1 - windowLight.y0) / 2) * p.k, far, v * v)
  return `radial-gradient(${rx}px ${ry}px at ${cx}px ${cy}px, #000 60%, transparent)`
}

export function createTransit(root: HTMLElement) {
  const one = <T extends Element>(s: string) => root.querySelector<T & { style: CSSStyleDeclaration }>(s)!
  const all = <T extends Element>(s: string) => [...root.querySelectorAll<T & { style: CSSStyleDeclaration }>(s)]
  const art = one<HTMLImageElement>('.c-chista .art')
  const layer = one<SVGGElement>('.transit .plate')
  const crossings = all<HTMLElement>('.c-dooma .node')
  const lights = all<SVGCircleElement>('.transit .star circle')
  const outline = one<SVGPolygonElement>('.transit .star polygon')
  const starGroup = one<SVGGElement>('.transit .star')
  const shard = one<SVGPolygonElement>('.transit .shard')
  const pane = one<SVGRectElement>('.transit .pane')
  const wake = one<SVGCircleElement>('.transit .wake')
  const trail = one<SVGPathElement>('.transit .trail-path')
  const edge = one<SVGPathElement>('.transit .edge')
  const fragment = one<HTMLImageElement>('.lifts .fragment')
  const energy = one<HTMLElement>('.lifts .energy')
  const carry = one<HTMLElement>('.lifts .carry')
  const ghost = one<HTMLElement>('.lifts .lifted')
  const plane = one<HTMLImageElement>('.lifts .plane')
  const meeple = one<HTMLImageElement>('.lifts .meeple')
  const patches = all<HTMLImageElement>('.scene .patch')
  const firstTile = one<HTMLElement>('.c-dooma .tile')
  // Dooma's centre O: hidden while its twin in .lifts travels.
  const piece = all<HTMLElement>('.c-dooma .tile')[4]!.querySelector<HTMLElement>('.piece')!
  const orrery = one<HTMLElement>('.orrery')
  const orbit = one<SVGEllipseElement>('.orrery .outer')
  const inner = one<SVGEllipseElement>('.orrery .inner')
  const mark = one<HTMLElement>('.orrery .mark')
  const planets = all<HTMLElement>('.orrery .planet')
  const angles = [180, 270, 0, 90]

  const place = () => plate(art.offsetWidth, art.offsetHeight, matchMedia('(max-aspect-ratio: 6/5)').matches ? 0.22 : 0.32)
  const show = (n: { style: CSSStyleDeclaration }, o: number) => {
    n.style.opacity = String(o)
    n.style.visibility = o > 0.004 ? 'visible' : 'hidden'
  }
  const centre = (r: DOMRect): Point => [r.x + r.width / 2, r.y + r.height / 2]
  /** Moves a cut-out (plate size w×h) so its centre is at x, y on screen; `rest` comes after, about that centre. */
  const put = (n: HTMLElement, w: number, h: number, x: number, y: number, rest: string) => {
    n.style.transform = `translate(${x - w / 2}px, ${y - h / 2}px) ${rest}`
  }

  const files = all<HTMLImageElement>('.lifts img[data-src]')
  // An image is ready once decoded; a failed one never is. The cut-outs and the patches (lazy until then: a patch's
  // scene may never come near the viewport by itself) are fetched on the first scroll.
  const decoded = (img: HTMLImageElement) =>
    img.decode().then(
      () => (img.dataset.ready = ''),
      () => {},
    )
  // A painted object is lifted only when its cut-out and the patch for its place are both ready. The decision is taken
  // outside its flight and held during it, so nothing appears halfway; until then the plate keeps its object and the
  // light of the transition plays alone.
  const windows = { fragment: [0.08, 0.48], plane: [3.08, 3.96], meeple: [4.23, 4.86] } as const
  const needs = { fragment: [fragment, patches[0]!], plane: [plane, patches[1]!], meeple: [meeple] }
  const armed = { fragment: false, plane: false, meeple: false }
  const arm = (t: number) => {
    for (const name of ['fragment', 'plane', 'meeple'] as const) {
      const [from, to] = windows[name]
      if (t <= from || t >= to) armed[name] = needs[name].every((img) => img.dataset.ready !== undefined)
    }
  }

  /** Places every prop for scroll position t; returns where the plates are, for the field to reuse. */
  function draw(t: number) {
    if (t > 0.01 && files.length) {
      for (const img of files.splice(0)) img.src = img.dataset.src!
      for (const img of patches) img.loading = 'eager'
      ;[fragment, plane, meeple, ...patches].forEach(decoded)
    }
    arm(t)
    // Every layout read first, so the frame lays out once.
    const p = place()
    const on = ease((t - 1.1) / 0.1) * (1 - ease((t - 1.74) / 0.16))
    const crossingRects = on ? crossings.map((c) => c.getBoundingClientRect()) : []
    const tile = t > 0.06 && t < 0.5 ? centre(firstTile.getBoundingClientRect()) : undefined
    const tileWidth = tile ? firstTile.offsetWidth : 0
    const pieceAt = t > 1.04 && t < 1.74 ? centre(piece.getBoundingClientRect()) : undefined
    const disc = t >= 4 && orrery.offsetWidth ? orrery.getBoundingClientRect() : undefined
    const at = (x: number, y: number): Point => [p.x + x * p.k, p.y + y * p.k]

    layer.setAttribute('transform', `matrix(${p.k} 0 0 ${p.k} ${p.x} ${p.y})`)
    for (const patch of patches) {
      const [bx, by] = lifted[patch.dataset.lift as 'fragment' | 'plane'].box
      patch.style.transform = `matrix(${p.k}, 0, 0, ${p.k}, ${p.x + bx * p.k}, ${p.y + by * p.k})`
    }

    // Origin to Dooma: a basalt fragment leaves the sky over the gate, comes towards the viewer catching gold, gathers
    // Dooma's blue and becomes the board's first tile as that tile appears.
    const loose = armed.fragment && t > 0.08 && t < 0.48
    patches[0]!.style.visibility = armed.fragment && t > 0.08 ? 'visible' : 'hidden'
    show(fragment, loose ? 1 - ease((t - 0.4) / 0.07) : 0)
    show(energy, loose ? ease((t - 0.24) / 0.14) * (1 - ease((t - 0.41) / 0.06)) : 0)
    if (loose && tile) {
      const go = ease((t - 0.1) / 0.3)
      const [x0, y0] = at(lifted.fragment.x, lifted.fragment.y)
      const x = mix(x0, tile[0], go)
      const y = mix(y0, tile[1], go) - Math.sin(Math.PI * go) * 40 * p.k
      const size = mix(lifted.fragment.w * p.k, tileWidth * 1.05, go)
      const s = size / lifted.fragment.w
      put(fragment, lifted.fragment.w, lifted.fragment.h, x, y, `perspective(600px) rotateX(${32 * go}deg) rotate(${-24 * go}deg) scale(${s})`)
      put(energy, 140, 140, x, y, `scale(${(size / 140) * 1.7})`)
    }

    // Dooma to Chista: the sixteen crossings rise and settle on the star; the centre O lifts off the board, turns and
    // flies up to the star's centre, where its light becomes the star.
    show(starGroup, on)
    if (on) {
      const go = ease((t - 1.18) / 0.5)
      const points = star.map(([x, y], i) => {
        const r = crossingRects[crossingOrder[i]!]!
        const px = mix((r.x - p.x) / p.k, x, go)
        const py = mix((r.y - p.y) / p.k, y, go)
        lights[i]!.setAttribute('cx', String(px))
        lights[i]!.setAttribute('cy', String(py))
        return `${px},${py}`
      })
      outline.setAttribute('points', points.join(' '))
      outline.style.opacity = String(ease((go - 0.72) / 0.28))
    }
    piece.style.visibility = t > 1.06 ? 'hidden' : ''
    show(carry, t > 1.06 && t < 1.7 ? 1 - ease((t - 1.55) / 0.13) : 0)
    if (pieceAt && t > 1.06 && t < 1.7) {
      const rise = ease((t - 1.06) / 0.12)
      const go = ease((t - 1.16) / 0.42)
      const [sx, sy] = at(...starCentre)
      carry.style.transformOrigin = `${pieceAt[0]}px ${pieceAt[1]}px`
      carry.style.transform = `translate(${(sx - pieceAt[0]) * go}px, ${(sy - pieceAt[1]) * go - Math.sin(Math.PI * go) * 30}px) scale(${mix(1, 0.62, go)})`
      ghost.style.transform = `translateZ(${4 + 70 * rise * (1 - go)}px) rotateX(${-28 * rise * (1 - go)}deg) rotate(${300 * go}deg)`
    }

    // Chista to YariZan: a point of the star breaks away as a golden shard, turns over like a page on its way down and
    // becomes the lit window, out of which the book scene opens.
    show(shard, ease((t - 2.03) / 0.03) * (1 - ease((t - 2.17) / 0.06)))
    if (t > 2.03 && t < 2.23) {
      const go = ease((t - 2.04) / 0.16)
      const x = mix(shardCentre[0], (windowLight.x0 + windowLight.x1) / 2, go) + Math.sin(Math.PI * go) * 40
      const y = mix(shardCentre[1], (windowLight.y0 + windowLight.y1) / 2, go)
      const turn = Math.cos(Math.PI * 2 * go)
      shard.setAttribute(
        'transform',
        `translate(${x} ${y}) rotate(${-30 * go}) scale(${mix(1, 1.9, go) * turn} ${mix(1, 1.9, go)}) translate(${-shardCentre[0]} ${-shardCentre[1]})`,
      )
      shard.style.fill = turn > 0 ? '#ffe2a0' : '#c98a2c'
    }
    show(pane, ease((t - 2.14) / 0.1) * (1 - ease((t - 2.26) / 0.14)))

    // YariZan to Meepluna: the red plane lifts off the page (a patch of the painted sky covers its place), banks round
    // its curve in perspective with its light behind it, and lands along the edge of Meepluna's top card.
    const f = ease((t - 3.1) / 0.76)
    patches[1]!.style.visibility = armed.plane && t > 3.08 ? 'visible' : 'hidden'
    show(plane, armed.plane && t > 3.08 ? 1 - ease((t - 3.86) / 0.1) : 0)
    if (armed.plane && t > 3.08 && t < 3.96) {
      const [x, y] = at(bezier(f, 0), bezier(f, 1))
      const edgeAngle = (Math.atan2(cardEdge.to[1] - cardEdge.from[1], cardEdge.to[0] - cardEdge.from[0]) * 180) / Math.PI
      const land = ease((f - 0.82) / 0.18)
      const turn = mix(heading(f) - heading(0), edgeAngle - heading(0), land)
      const bank = Math.sin(Math.PI * f) * 38
      const scale = p.k * mix(mix(1, 1.3, Math.sin(Math.PI * Math.min(1, f * 1.4))), 0.8, land)
      put(
        plane,
        lifted.plane.w,
        lifted.plane.h,
        x,
        y,
        `perspective(700px) rotate(${turn}deg) rotateX(${bank}deg) rotateY(${-14 * Math.sin(2 * Math.PI * f)}deg) scale(${scale})`,
      )
    }
    const g = Math.max(0, f - 0.04)
    show(wake, ease((t - 3.12) / 0.04) * (1 - ease((t - 3.9) / 0.1)))
    wake.setAttribute('cx', String(bezier(g, 0)))
    wake.setAttribute('cy', String(bezier(g, 1)))
    show(trail, 0.7 * ease((t - 3.14) / 0.08) * (1 - ease((t - 3.8) / 0.14)))
    trail.style.strokeDashoffset = String(1 - g)
    show(edge, ease((t - 3.84) / 0.06) * (1 - ease((t - 4.04) / 0.14)))
    edge.style.strokeDashoffset = String(1 - ease((t - 3.84) / 0.12))

    // Meepluna to Nova: the ring on the table opens into Nova's orbit. The meeple stays while the table gives way to
    // space (Nova covers its place before it moves), rises, turns a little and becomes the Meepluna world.
    show(meeple, armed.meeple && t > 4.23 && t < 4.86 ? ease((t - 4.23) / 0.06) * (1 - ease((t - 4.72) / 0.12)) : 0)
    if (!disc) return p
    const a = ease((t - 4.24) / 0.6)
    const size = orrery.offsetWidth
    const cx = mix(p.x + ring.x * p.k, orrery.offsetLeft, a) - orrery.offsetLeft
    const cy = mix(p.y + ring.y * p.k, orrery.offsetTop, a) - orrery.offsetTop
    const rx = mix(ring.rx * p.k, 0.39 * size, a)
    const ry = mix(ring.ry * p.k, 0.355 * size, a)
    const turn = ring.turn * (1 - a)
    const unit = 100 / size
    for (const [name, value] of Object.entries({ cx: 50 + cx * unit, cy: 50 + cy * unit, rx: rx * unit, ry: ry * unit }))
      orbit.setAttribute(name, String(value))
    orbit.setAttribute('transform', `rotate(${turn} ${50 + cx * unit} ${50 + cy * unit})`)
    const r = (turn * Math.PI) / 180
    let world: Point = [0, 0]
    planets.forEach((planet, i) => {
      const at = ((angles[i]! - 200 * (1 - a)) * Math.PI) / 180
      const end = (angles[i]! * Math.PI) / 180
      const x = rx * Math.cos(at)
      const y = ry * Math.sin(at)
      const dx = cx + x * Math.cos(r) - y * Math.sin(r) - 0.39 * size * Math.cos(end)
      const dy = cy + x * Math.sin(r) + y * Math.cos(r) - 0.355 * size * Math.sin(end)
      planet.style.transform = `translate(${dx}px, ${dy}px) scale(${mix(0.28, 1, a)})`
      // The Meepluna world appears where the meeple arrives.
      if (i === 3) {
        planet.style.opacity = String(ease((t - 4.7) / 0.12))
        world = [disc.x + 0.5 * size + dx, disc.y + 0.855 * size + dy]
      }
    })
    inner.style.opacity = mark.style.opacity = String(ease((a - 0.35) / 0.5))
    mark.style.transform = `scale(${mix(0.6, 1, a)})`
    if (armed.meeple && t > 4.23 && t < 4.86) {
      const go = ease((t - 4.46) / 0.34)
      const [x0, y0] = at(lifted.meeple.x, lifted.meeple.y)
      const end = (0.33 * size * mix(0.28, 1, a)) / lifted.meeple.h
      const x = mix(x0, world[0], go)
      const y = mix(y0, world[1], go) - Math.sin(Math.PI * go) * 50 * p.k
      put(
        meeple,
        lifted.meeple.w,
        lifted.meeple.h,
        x,
        y,
        `perspective(900px) rotateY(${28 * Math.sin(Math.PI * go)}deg) rotate(${-9 * Math.sin(Math.PI * go)}deg) scale(${mix(p.k, end, go)})`,
      )
    }
    return p
  }

  function reset() {
    for (const n of [
      starGroup,
      outline,
      shard,
      pane,
      wake,
      trail,
      edge,
      inner,
      mark,
      fragment,
      energy,
      carry,
      ghost,
      plane,
      meeple,
      piece,
      ...patches,
      ...planets,
    ])
      n.removeAttribute('style')
    shard.removeAttribute('transform')
    for (const [name, value] of Object.entries({ cx: 50, cy: 50, rx: 39, ry: 35.5 })) orbit.setAttribute(name, String(value))
    orbit.removeAttribute('transform')
  }

  return { draw, reset, place }
}
