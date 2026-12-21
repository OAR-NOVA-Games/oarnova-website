// Ambient light over the journey: drifting particles, the golden spark on its orbit, and light on things the plates
// already show (Origin's pulse and water, Chista's windows and star, YariZan's plane wake, Meepluna's ring, die and moon).
// Plate lights use pixels of the 1672×941 plates, placed like the cover image; nothing is painted over the art itself.
// Decorative only; the props that link two chapters live in journeyTransit.ts.
import type { plate } from './journeyTransit'
const seed = (i: number) => Math.abs(Math.sin(i * 717.47) * 973.943) % 1
const TAU = Math.PI * 2
const clamp = (x: number) => Math.max(0, Math.min(1, x))

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.12, color)
  g.addColorStop(1, 'rgba(250,163,53,0)')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

type Plate = ReturnType<typeof plate>
type Point = readonly [number, number]

/** Soft light: white core, coloured body, transparent edge, drawn once per colour and then only scaled. */
const sprites = new Map<string, HTMLCanvasElement>()
function sprite(color: string) {
  let img = sprites.get(color)
  if (!img) {
    img = document.createElement('canvas')
    img.width = img.height = 128
    const c = img.getContext('2d')!
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#fffada')
    g.addColorStop(0.15, color)
    g.addColorStop(1, color + '00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
    sprites.set(color, img)
  }
  return img
}
function halo(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a: number) {
  if (a <= 0.003 || r <= 0) return
  c.globalAlpha = Math.min(1, a)
  c.drawImage(sprite(color), x - r, y - r, 2 * r, 2 * r)
}

const chistaLights: Point[] = [
  [590, 526],
  [384, 704],
  [627, 723],
  [815, 705],
  [301, 630],
  [928, 726],
]
const STAR = { x: 546, y: 123 }
// YariZan: the wake of the painted plane, from the page to where it flies (no second plane is ever drawn).
const wake: Point[] = [
  [465, 610],
  [420, 440],
  [808, 535],
  [864, 361],
]
const RING = { x: 441.5, y: 455.5, rx: 281, ry: 74, turn: (20.5 * Math.PI) / 180 }
const cubic = (q: readonly Point[], f: number, i: 0 | 1) =>
  (1 - f) ** 3 * q[0]![i] + 3 * (1 - f) ** 2 * f * q[1]![i] + 3 * (1 - f) * f * f * q[2]![i] + f ** 3 * q[3]![i]

/** Light on the plates themselves, in plate pixels. `near` fades each chapter's lights around its stop. */
function plateLights(c: CanvasRenderingContext2D, p: Plate, t: number, s: number, near: (n: number) => number) {
  const pulse = (phase = 0) => (1 - Math.cos((s * TAU) / 6 + phase)) / 2
  c.save()
  c.translate(p.x, p.y)
  c.scale(p.k, p.k)
  const origin = near(0)
  if (origin) halo(c, 524, 455, 65, '#ffb239', 0.15 * pulse() * origin)
  const chista = near(2)
  if (chista) {
    chistaLights.forEach(([x, y], i) => halo(c, x, y, i ? 28 : 83, '#ffb239', 0.14 * pulse((-i * TAU) / 5) * chista))
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2
      const r = i % 2 ? 74 : 99
      halo(c, STAR.x + r * Math.cos(a), STAR.y + r * Math.sin(a), 7, '#88cfff', 0.15 * pulse(i) * chista)
    }
  }
  const yarizan = near(3)
  if (yarizan) {
    for (let i = 0; i < 20; i++) {
      const f = (s / 8 + 1 - i * 0.006) % 1
      halo(c, cubic(wake, f, 0), cubic(wake, f, 1), i ? 4 : 12, '#ffc540', (0.15 - i * 0.007) * Math.sin(f * Math.PI) * yarizan)
    }
    halo(c, 862, 350, 28, '#ffb24a', 0.14 * pulse() * yarizan)
  }
  const meepluna = near(4)
  if (meepluna) {
    for (let i = 0; i < 26; i++) {
      const a = (TAU * s) / 30 - i * 0.008
      const x = RING.rx * Math.cos(a)
      const y = RING.ry * Math.sin(a)
      const [cos, sin] = [Math.cos(RING.turn), Math.sin(RING.turn)]
      halo(c, RING.x + x * cos - y * sin, RING.y + x * sin + y * cos, i ? 4 : 14, '#ffc34a', 0.15 * (1 - i / 26) * meepluna)
    }
    halo(c, 220, 691, 36, '#d59aff', 0.15 * pulse() * meepluna)
    halo(c, 443, 218, 167, '#bb7eff', 0.08 * pulse() * meepluna)
  }
  c.restore()
}

/**
 * @param t position in chapter units  @param s time in seconds  @param v cross-fade between two chapters (0…1)
 * @param p where the plates are on screen  @param board centre of Dooma's board, the target of Origin's pulse
 */
export function drawField(canvas: HTMLCanvasElement, t: number, s: number, v: number, p: Plate, board: Point) {
  const c = canvas.getContext('2d')
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (!c || !w) return
  const dpr = Math.min(devicePixelRatio || 1, 1.6)
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.clearRect(0, 0, w, h)
  c.globalCompositeOperation = 'lighter'

  const portrait = w / h <= 1.2
  const ah = portrait ? h * 0.55 : h
  const ax = w * (portrait ? 0.41 : 0.31)
  const ay = ah * 0.49
  const k = Math.min(ah, w * 0.8)
  const near = (n: number) => Math.max(0, 1 - Math.abs(t - n) * 2)

  for (let n = 0; n < (portrait ? 42 : 90); n++) {
    const x = (seed(n + 1) + 0.022 * Math.sin(s * 0.5 + n) + 0.02 * t) * w * (portrait ? 0.78 : 0.58)
    const y = ((((seed(n + 101) + 4 - s * (0.006 + 0.012 * seed(n)) + t * 0.11) % 1) + 1) % 1) * ah
    c.globalAlpha = 0.3 + 0.23 * Math.sin(n + s * 1.6)
    c.fillStyle = Math.round(t) === 1 ? '#79deff' : '#ffdc90'
    c.beginPath()
    c.arc(x, y, 0.4 + seed(n + 97) * 1.5, 0, TAU)
    c.fill()
  }

  // Glints on the water below Origin's horizon, under the gate's light (plate x 524, y 657…936).
  const water = near(0)
  if (water) {
    c.strokeStyle = '#ffae44'
    c.lineWidth = 0.85
    const wk = 941 * p.k
    for (let i = 0; i < 32; i++) {
      const d = i / 32
      const half = (0.006 + 0.07 * d) * wk * (0.56 + 0.42 * Math.cos(i * 13 - s * 1.6))
      const x = p.x + 524 * p.k + Math.sin(i * 17 + s * 0.8) * wk * 0.03 * d
      const y = p.y + wk * (0.698 + d * 0.297)
      c.globalAlpha = 0.54 * water * (0.8 - 0.5 * d)
      c.beginPath()
      c.moveTo(x - half, y)
      c.quadraticCurveTo(x, y + 1.5, x + half, y)
      c.stroke()
    }
  }

  plateLights(c, p, t, s, near)

  // Origin's pulse leaves the gate and lands on the centre of Dooma's board.
  if (t > 0.23 && t < 0.64) {
    const h = clamp((t - 0.23) / 0.32)
    const go = h * h * (3 - 2 * h)
    const [x0, y0] = [p.x + 524 * p.k, p.y + 455 * p.k]
    halo(c, x0 + (board[0] - x0) * go, y0 + (board[1] - y0) * go - 36 * Math.sin(go * Math.PI), 30, '#ffd472', Math.sin(((t - 0.23) / 0.41) * Math.PI))
  }
  // Chista's lit window flares as YariZan opens out of it.
  if (t > 2 && t < 3) {
    const h = clamp((t - 2.1) / 0.62)
    halo(c, p.x + 590 * p.k, p.y + 516 * p.k, 225 * p.k, '#ffc16b', 0.6 * Math.sin(Math.PI * h * h * (3 - 2 * h)))
  }

  const burst = Math.sin(Math.PI * v)
  for (let n = 55; n >= 0; n--) {
    const a = s * 0.57 + 4 * t - n * 0.013
    const r = (0.185 + 0.095 * Math.sin(s * 0.28 + t * 1.7) + burst * 0.12) * k
    const x = ax + Math.cos(a) * r
    const y = ay + Math.sin(a) * r * 0.33 - Math.cos(a) * r * 0.21
    c.globalAlpha = (1 - n / 56) ** 2 * (0.68 + burst * 0.32)
    if (n === 0) glow(c, x, y, 12 + burst * 23, '#ffd77f')
    else {
      c.fillStyle = '#ffdf93'
      c.beginPath()
      c.arc(x, y, 1.25, 0, TAU)
      c.fill()
    }
  }
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
}
