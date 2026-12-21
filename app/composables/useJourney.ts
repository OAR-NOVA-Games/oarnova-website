import type { Ref } from 'vue'
import { drawField } from '~/utils/journeyField'
import { createTransit, windowMask } from '~/utils/journeyTransit'

/** Same condition as the track layout in JourneyStage.vue. Everything else gets ordinary, unpinned sections. */
export const JOURNEY_TRACK = '(prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled)'
const SECONDS_PER_CHAPTER = 5.5

const clamp = (x: number) => Math.max(0, Math.min(1, x))
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))

/** Hash of the chapter on screen, so the language switch can keep the visitor's place. Empty at the start of the page. */
export const useJourneyHash = () => useState('journey-hash', () => '')

/** Scroll position in chapter units (0…last). Only the journey's own box counts; content below it never does. */
export function journeyProgress(scrollY: number, start: number, end: number, last: number): number {
  return clamp((scrollY - start) / Math.max(1, end - start)) * last
}

/** How far the next chapter has replaced the current one: still around each stop, moving in between. */
export const crossfade = (t: number) => smooth((t - Math.floor(t) - 0.23) / 0.54)

/**
 * The homepage journey. Native scrolling drives everything: no wheel, touch or keyboard event is ever cancelled, and
 * the sections are sticky in CSS. `live` adds cross-fades on top; without it the chapters still work as plain sections.
 */
export function useJourney(root: Ref<HTMLElement | null>, canvas: Ref<HTMLCanvasElement | null>, ids: string[]) {
  const current = ref(0)
  const progress = ref(0)
  const live = ref(false)
  const settling = ref(false)
  const playing = ref(false)
  const still = ref(false)
  const atEnd = computed(() => progress.value > 0.996)
  const hash = useJourneyHash()
  const last = ids.length - 1
  let play = () => {}

  const bounds = () => {
    const el = root.value!
    const start = el.getBoundingClientRect().top + window.scrollY
    const stage = el.querySelector<HTMLElement>('.hud')!.offsetHeight
    return { start, end: start + el.offsetHeight - stage }
  }

  /** Chapter on screen when the sections are laid out normally. */
  function locate() {
    const el = root.value
    if (!el || live.value) return
    const middle = window.innerHeight / 2
    const i = [...el.querySelectorAll('.chapter')].findLastIndex((s) => s.getBoundingClientRect().top <= middle)
    current.value = Math.max(0, i)
    progress.value = current.value / last
    publish()
  }
  function publish() {
    const below = root.value!.getBoundingClientRect().bottom < window.innerHeight / 2
    hash.value = below ? '#studio' : current.value ? `#${ids[current.value]}` : ''
  }

  onMounted(() => {
    window.addEventListener('scroll', locate, { passive: true })
    window.addEventListener('resize', locate)
    locate()
  })
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', locate)
    window.removeEventListener('resize', locate)
    hash.value = ''
  })

  useMotion(root, ({ gsap, root: el }) => {
    const media = gsap.matchMedia(el)
    media.add(JOURNEY_TRACK, () => {
      const scenes = gsap.utils.toArray<HTMLElement>('.scene', el)
      const texts = scenes.map((s) => s.querySelector<HTMLElement>('.text')!)
      const transit = createTransit(el)
      const board = el.querySelector<HTMLElement>('.c-dooma .board')!
      // Read by Nuxt's scrollBehavior for same-page hash links (nuxt/dist/pages/runtime/router.options); not in its types.
      const behavior = useRouter().options as { scrollBehaviorType?: ScrollBehavior }
      const previousBehavior = behavior.scrollBehaviorType
      const events = new AbortController()
      let t = 0
      let flight: gsap.core.Tween | undefined
      let painted = 0
      // Layout read on scroll, where draw() measures anyway; the field's ticker only reads these, never the layout.
      let lit = { p: transit.place(), board: [0, 0] as [number, number] }

      // The spark draws the grid, then Dooma's board assembles on it while Origin hands over, then tilts away towards Chista. One timeline unit = one chapter.
      const assemble = gsap
        .timeline({ paused: true, defaults: { ease: 'power2.out' } })
        .set('.board', { rotationY: 0 }, 0)
        .fromTo('.board', { rotationX: 72, rotationZ: -35, scale: 0.54 }, { rotationX: 35, rotationZ: -11, scale: 1, duration: 0.48 }, 0.34)
        .set('.trace', { opacity: 1 }, 0.26)
        .fromTo('.trace path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.26, stagger: 0.008, ease: 'power1.inOut' }, 0.27)
        .to('.trace', { opacity: 0, duration: 0.16 }, 0.68)
        .fromTo('.tile', { z: 12, scale: 0.12, opacity: 0 }, { z: 2, scale: 1, opacity: 1, stagger: 0.018, duration: 0.16 }, 0.4)
        .fromTo('.piece', { z: 210, opacity: 0, rotationZ: 30 }, { z: 4, rotationZ: 0, opacity: 1, stagger: 0.043, duration: 0.125, ease: 'bounce.out' }, 0.57)
        .to('.board', { rotationZ: 12, rotationX: 52, scale: 0.86, duration: 0.56, ease: 'power1.inOut' }, 1.02)

      // How each chapter opens over the one before it (from the approved prototype).
      const stage = scenes[0]!
      const ringAt = () => {
        const p = transit.place()
        return `${p.x + 441 * p.k}px ${p.y + 455 * p.k}px`
      }
      const reveal = [
        (v: number) => `circle(${v * 104}% at 31% 49%)`,
        (v: number) => `ellipse(${v * 105}% ${v * 130}% at 30% 34%)`,
        (v: number) => windowMask(stage.offsetWidth, stage.offsetHeight, transit.place(), v),
        (v: number) => `polygon(0 0, ${150 * v}% 0, ${150 * v - 50}% 100%, 0 100%)`,
        (v: number) => `circle(${v * 115}% at ${ringAt()})`,
      ]

      function draw() {
        const { start, end } = bounds()
        t = journeyProgress(window.scrollY, start, end, last)
        const i = Math.min(Math.floor(t), last)
        const v = i === last ? 0 : crossfade(t)
        current.value = i + Math.round(v)
        progress.value = t / last
        publish()
        assemble.time(Math.min(t, assemble.duration()))
        scenes.forEach((s, j) => {
          s.style.opacity = String(j === i ? 1 : j === i + 1 ? smooth(v * 2.7) : 0)
          const shape = j === i + 1 && v > 0 && v < 1 ? reveal[i]!(v) : ''
          const soft = shape.startsWith('radial')
          s.style.clipPath = shape && !soft ? shape : 'none'
          s.style.maskImage = s.style.webkitMaskImage = soft ? shape : ''
          texts[j]!.style.opacity = String(1 - smooth((Math.abs(j - t) - 0.22) / 0.27))
          texts[j]!.style.transform = `translateY(${clamp((j - t + 1) / 2) * 46 - 23}%)`
        })
        // Before transit.draw writes anything, so this read shares the layout that draw() forces anyway.
        const b = t < 0.7 ? board.getBoundingClientRect() : undefined
        const p = transit.draw(t)
        lit = { p, board: b ? [b.x + b.width / 2, b.y + b.height / 2] : lit.board }
      }

      function tick() {
        const now = performance.now()
        if (still.value || document.hidden || now - painted < 31) return
        if (el.getBoundingClientRect().bottom <= 0) return
        painted = now
        drawField(canvas.value!, t, now / 1000, crossfade(t), lit.p, lit.board)
      }

      function stop() {
        flight?.kill()
        flight = undefined
        playing.value = false
      }
      play = () => {
        if (flight) return stop()
        const { start, end } = bounds()
        if (t > last - 0.02) {
          window.scrollTo({ top: start, behavior: 'instant' })
          t = 0
        }
        const state = { y: window.scrollY }
        playing.value = true
        flight = gsap.to(state, {
          y: end,
          duration: Math.max(1, (last - t) * SECONDS_PER_CHAPTER),
          ease: 'none',
          onUpdate: () => window.scrollTo({ top: state.y, behavior: 'instant' }),
          onComplete: stop,
        })
      }

      // Any sign of the visitor taking over ends playback. Passive listeners: nothing is prevented.
      const on = (target: EventTarget, names: string[], fn: (e: Event) => void) =>
        names.forEach((n) => target.addEventListener(n, fn, { passive: true, signal: events.signal }))
      const takeOver = (e: Event) => {
        const onButton = (e.target as Element | null)?.closest?.('[data-play]')
        // The button toggles by itself on press; scrolling or any other key over it still counts as taking over.
        const toggles = e.type === 'keydown' ? ['Enter', ' ', 'Tab'].includes((e as KeyboardEvent).key) : e.type !== 'wheel'
        if (!onButton || !toggles) stop()
      }
      on(window, ['wheel', 'touchstart', 'pointerdown', 'keydown'], takeOver)
      on(document, ['visibilitychange'], stop)
      on(el, ['pointerover'], (e) => (e.target as Element).closest('.actions') && stop())
      on(el, ['focusin'], (e) => {
        takeOver(e)
        // Tabbing into a chapter that is not on screen brings it on screen; focus itself is never moved.
        const j = scenes.findIndex((s) => s.contains(e.target as Node))
        if (j < 0 || Math.abs(j - t) < 0.2) return
        requestAnimationFrame(() => {
          const { start, end } = bounds()
          window.scrollTo({ top: start + (j / last) * (end - start), behavior: 'instant' })
        })
      })
      on(window, ['scroll', 'resize'], draw)

      live.value = true
      behavior.scrollBehaviorType = 'smooth'
      gsap.ticker.add(tick)
      // .live moves the sections onto the shared track. Off-screen ones are hidden for that frame, so nothing flashes.
      settling.value = true
      nextTick(() => {
        draw()
        requestAnimationFrame(() => requestAnimationFrame(() => (settling.value = false)))
      })

      return () => {
        stop()
        play = () => {}
        events.abort()
        gsap.ticker.remove(tick)
        behavior.scrollBehaviorType = previousBehavior
        live.value = false
        for (const n of [...scenes, ...texts]) n.removeAttribute('style')
        transit.reset()
        nextTick(locate)
      }
    })
    return () => media.revert()
  })

  return { current, progress, live, settling, playing, still, atEnd, play: () => play() }
}
