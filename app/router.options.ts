import type { RouterConfig } from '@nuxt/schema'
// Nuxt does not export its default behaviour. The build fails here if an upgrade moves the file.
import defaults from '../node_modules/nuxt/dist/pages/runtime/router.options'

/**
 * After a refresh or a return from another site the browser has already restored the visitor's place. Nuxt still
 * navigates to the current URL several times while starting and would jump to its hash; ignore that until the visitor
 * follows a link or moves through the history. Any other key or tap during startup must not count.
 *
 * Safari jumps to the hash by itself, because it stops restoring before `pagehide` hands the position back to it. The
 * place is therefore also kept for this tab and used once.
 */
const KEY = 'oar:place'
let navigated = false
let place: number | undefined
if (import.meta.client) {
  try {
    const [url, y] = JSON.parse(sessionStorage.getItem(KEY)!) ?? []
    if (url === location.href && Number.isFinite(y)) place = y
    sessionStorage.removeItem(KEY)
    addEventListener('pagehide', () => sessionStorage.setItem(KEY, JSON.stringify([location.href, scrollY])))
  } catch {
    // Storage is blocked: the browser's own restoration is all there is.
  }
  addEventListener('click', (e) => (navigated ||= !!(e.target as Element).closest?.('a')), { capture: true })
  addEventListener('popstate', () => (navigated = true))
}
const restored = () => !navigated && (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type !== 'navigate'

export default <RouterConfig>{
  scrollBehavior(to, from, saved) {
    if (saved || !restored()) return defaults.scrollBehavior!(to, from, saved)
    const top = place
    place = undefined
    return top === undefined ? false : { top, behavior: 'instant' }
  },
}
