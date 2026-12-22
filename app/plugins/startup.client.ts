/**
 * WebKit can drop a script of the page being opened when the visitor leaves the previous one while it still loads, even
 * though the server delivered it. Without its config or its first route chunk Nuxt replaces the complete prerendered
 * page with an empty or an error page. Load the page again instead: once per address, so a script that is really missing cannot loop.
 */
const KEY = 'oar:restarted'
let leaving = false
function restart() {
  if (leaving) return
  try {
    const [url, at] = JSON.parse(sessionStorage.getItem(KEY)!) ?? []
    if (url === location.href && Date.now() - at < 10_000) return
    sessionStorage.setItem(KEY, JSON.stringify([location.href, Date.now()]))
  } catch {
    return // Storage is blocked: nothing could stop a second reload.
  }
  location.reload()
}
const started = () => '__vue_app__' in (document.getElementById('__nuxt') ?? {})

// A page being left loses its loads too; it must not fight the visitor's navigation.
window.addEventListener('beforeunload', () => (leaving = true), { once: true })
// This module is evaluated before Nuxt creates the app. After the start Nuxt handles lost chunks itself.
if (!window.__NUXT__?.config) restart()
window.addEventListener('vite:preloadError', () => started() || restart())

export default defineNuxtPlugin(() => {})
