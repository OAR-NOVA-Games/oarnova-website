// Ambient light over the journey: drifting particles, the golden spark on its orbit and water glints at Origin.
// Decorative only; ported from the approved prototype. Provisional until the Phase 2 scene effects.
const seed = (i: number) => Math.abs(Math.sin(i * 717.47) * 973.943) % 1
const TAU = Math.PI * 2

function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, '#fff')
  g.addColorStop(0.12, color)
  g.addColorStop(1, 'rgba(250,163,53,0)')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

/** @param t position in chapter units  @param s time in seconds  @param v cross-fade between two chapters (0…1) */
export function drawField(canvas: HTMLCanvasElement, t: number, s: number, v: number) {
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

  const water = near(0)
  if (water) {
    c.strokeStyle = '#ffae44'
    c.lineWidth = 0.85
    for (let i = 0; i < 32; i++) {
      const d = i / 32
      const half = (0.006 + 0.07 * d) * k * (0.56 + 0.42 * Math.cos(i * 13 - s * 1.6))
      const x = ax + Math.sin(i * 17 + s * 0.8) * k * 0.03 * d
      const y = ah * (0.698 + d * 0.297)
      c.globalAlpha = 0.54 * water * (0.8 - 0.5 * d)
      c.beginPath()
      c.moveTo(x - half, y)
      c.quadraticCurveTo(x, y + 1.5, x + half, y)
      c.stroke()
    }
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
