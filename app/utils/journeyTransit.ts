// The links between chapters: grid crossings that become Chista's star, a lit window, the light of a paper plane's wake and the orbit that
// opens into Nova. Independent vector shapes placed over the flat plates; no plate is warped or moved. Everything is a
// function of the scroll position, so it runs backwards the same way. Coordinates are pixels of the 1672×941 plates
// (docs/MOTION.md lists what changes when a plate is replaced).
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
const planeHome: Point = [866, 312]
const flight: Point[] = [planeHome, [1000, 215], [610, 430], [856, 661.7]]
const ring = { x: 441.5, y: 455.5, rx: 281, ry: 74, turn: 20.5 }

const bezier = (p: number, axis: 0 | 1) => {
  const q = 1 - p
  return q ** 3 * flight[0]![axis] + 3 * q * q * p * flight[1]![axis] + 3 * q * p * p * flight[2]![axis] + p ** 3 * flight[3]![axis]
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
  const pane = one<SVGRectElement>('.transit .pane')
  const wake = one<SVGCircleElement>('.transit .wake')
  const trail = one<SVGPathElement>('.transit .trail-path')
  const edge = one<SVGPathElement>('.transit .edge')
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

  /** Places every prop for scroll position t; returns where the plates are, for the field to reuse. */
  function draw(t: number) {
    const p = place()
    layer.setAttribute('transform', `matrix(${p.k} 0 0 ${p.k} ${p.x} ${p.y})`)

    // Board crossings rise and settle on the star.
    const on = ease((t - 1.1) / 0.1) * (1 - ease((t - 1.74) / 0.16))
    show(starGroup, on)
    if (on) {
      const go = ease((t - 1.18) / 0.5)
      const points = star.map(([x, y], i) => {
        const r = crossings[crossingOrder[i]!]!.getBoundingClientRect()
        const px = mix((r.x - p.x) / p.k, x, go)
        const py = mix((r.y - p.y) / p.k, y, go)
        lights[i]!.setAttribute('cx', String(px))
        lights[i]!.setAttribute('cy', String(py))
        return `${px},${py}`
      })
      outline.setAttribute('points', points.join(' '))
      outline.style.opacity = String(ease((go - 0.72) / 0.28))
    }

    // A window lights up, then becomes the opening page.
    show(pane, ease((t - 2.06) / 0.16) * (1 - ease((t - 2.24) / 0.16)))

    // Light leaves the painted plane as the Meepluna scene covers it, follows its wake and ends along the edge of the top
    // card. The plane itself is never drawn a second time.
    const f = ease((t - 3.5) / 0.42)
    show(wake, ease((t - 3.485) / 0.03) * (1 - ease((t - 3.9) / 0.1)))
    wake.setAttribute('cx', String(bezier(f, 0)))
    wake.setAttribute('cy', String(bezier(f, 1)))
    show(trail, 0.7 * ease((t - 3.5) / 0.08) * (1 - ease((t - 3.84) / 0.14)))
    trail.style.strokeDashoffset = String(1 - f)
    show(edge, ease((t - 3.86) / 0.06) * (1 - ease((t - 4.04) / 0.14)))
    edge.style.strokeDashoffset = String(1 - ease((t - 3.86) / 0.12))

    // The tabletop ring opens into Nova's orbit.
    if (t < 4 || !orrery.offsetWidth) return p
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
    planets.forEach((planet, i) => {
      const at = ((angles[i]! - 200 * (1 - a)) * Math.PI) / 180
      const end = (angles[i]! * Math.PI) / 180
      const x = rx * Math.cos(at)
      const y = ry * Math.sin(at)
      const dx = cx + x * Math.cos(r) - y * Math.sin(r) - 0.39 * size * Math.cos(end)
      const dy = cy + x * Math.sin(r) + y * Math.cos(r) - 0.355 * size * Math.sin(end)
      planet.style.transform = `translate(${dx}px, ${dy}px) scale(${mix(0.28, 1, a)})`
    })
    inner.style.opacity = mark.style.opacity = String(ease((a - 0.35) / 0.5))
    mark.style.transform = `scale(${mix(0.6, 1, a)})`
    return p
  }

  function reset() {
    for (const n of [starGroup, outline, pane, wake, trail, edge, inner, mark, ...planets]) n.removeAttribute('style')
    for (const [name, value] of Object.entries({ cx: 50, cy: 50, rx: 39, ry: 35.5 })) orbit.setAttribute(name, String(value))
    orbit.removeAttribute('transform')
  }

  return { draw, reset, place }
}
