import type { RouterConfig } from '@nuxt/schema'
// Nuxt does not export its default behaviour. The build fails here if an upgrade moves the file.
import defaults from '../node_modules/nuxt/dist/pages/runtime/router.options'

/**
 * After a refresh or a return from another site the browser has already restored the visitor's place. Nuxt still
 * navigates to the current URL several times while starting and would jump to its hash; ignore that until the visitor
 * does something.
 */
const restored = () =>
  (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type !== 'navigate' &&
  navigator.userActivation?.hasBeenActive === false

export default <RouterConfig>{
  scrollBehavior: (to, from, saved) => (!saved && restored() ? false : defaults.scrollBehavior!(to, from, saved)),
}
