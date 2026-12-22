import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger as ST } from 'gsap/ScrollTrigger'
import type { Ref } from 'vue'

export interface MotionKit {
  gsap: typeof Gsap
  ScrollTrigger: typeof ST
  root: HTMLElement
  /** True below 768px: compositions animate less on phones. */
  compact: boolean
  /**
   * True when the CSS intro gate (main.css) is holding [data-intro] elements for an entrance,
   * or on later client-side navigations. False on phones and once the 3 s failsafe has
   * revealed content: it then stays where it is and must not be animated in.
   */
  intro: boolean
}

declare global {
  interface Window {
    __oarMotion?: { contexts: number; triggers: () => number; orphans: () => number }
  }
}

// Refresh and leaving the site are the browser's job again. One shared function: repeated listeners collapse into one.
const restoreNatively = () => {
  history.scrollRestoration = 'auto'
}

/**
 * Scoped GSAP choreography for one component.
 * - GSAP is loaded lazily on the client only (never during prerender).
 * - Everything created in `setup` lives in one gsap.context and is reverted on
 *   unmount, so ScrollTriggers never leak across route or locale changes.
 * - `setup` may return a cleanup function for what GSAP does not own (listeners, shared state).
 * - With prefers-reduced-motion nothing runs: content is already in its final state.
 */
export function useMotion(root: Ref<HTMLElement | null>, setup: (kit: MotionKit) => unknown) {
  let ctx: gsap.Context | undefined
  let alive = true

  onMounted(async () => {
    const html = document.documentElement
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    if (!alive || !root.value) return
    gsap.registerPlugin(ScrollTrigger)
    // Time-based motion keeps wall-clock time on a busy device. With GSAP's lag smoothing each frame more than 0.5 s
    // late advanced 33 ms, so a 0.9 s entrance crawled on for many seconds. What smoothing protects, a tab coming back,
    // needs nothing here: playback stops when the page is hidden, and an entrance that ended unseen may simply be done.
    gsap.ticker.lagSmoothing(0)
    // ScrollTrigger writes the value it found at load ('auto') back after every refresh. vue-router saves scroll
    // positions only under 'manual', so browser back inside the site would lose the visitor's place.
    ScrollTrigger.clearScrollMemory('manual')
    window.addEventListener('pagehide', restoreNatively)
    const el = root.value
    const compact = window.matchMedia('(max-width: 767px)').matches
    const intro = !compact && (html.classList.contains('motion-ready') || performance.now() < 2800)
    ctx = gsap.context(() => setup({ gsap, ScrollTrigger, root: el, compact, intro }), el)
    html.classList.add('motion-ready')
    // Test hook (read-only): proves GSAP ran and that no trigger outlives its element.
    window.__oarMotion = {
      contexts: (window.__oarMotion?.contexts ?? 0) + 1,
      triggers: () => ScrollTrigger.getAll().length,
      orphans: () => ScrollTrigger.getAll().filter((st) => !(st.trigger as Element | undefined)?.isConnected).length,
    }
    // Late font swaps change text metrics; recompute trigger positions once.
    document.fonts?.ready.then(() => alive && ScrollTrigger.refresh())
  })

  onBeforeUnmount(() => {
    alive = false
    ctx?.revert()
    ctx = undefined
  })
}

/**
 * Quiet entrance of the editorial pages: [data-intro] elements of the first screen, then [data-reveal] blocks once as
 * they come into view. Opacity and a short rise only.
 */
export const useReveal = (root: Ref<HTMLElement | null>) =>
  useMotion(root, ({ gsap, root: el, intro }) => {
    if (intro && el.querySelector('[data-intro]'))
      gsap.fromTo('[data-intro]', { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', delay: 0.05 })
    gsap.utils
      .toArray<HTMLElement>('[data-reveal]')
      .forEach((block) =>
        gsap.fromTo(
          block,
          { opacity: 0, y: 26 },
          { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: block, start: 'top 88%', once: true } },
        ),
      )
  })
