import tailwindcss from '@tailwindcss/vite'
import { addTemplate, defineNuxtModule } from 'nuxt/kit'
import type { NuxtPage } from 'nuxt/schema'
import { execSync } from 'node:child_process'
import { join } from 'node:path'
import { gallery, lane, previewDir, stories } from './scripts/news.mjs'
import { siteRoutes } from './scripts/routes.mjs'

// Every page exists twice: English at the root, Persian under /fa/.
// Locale is derived from the path (see app/composables/useLocale.ts).
function addPersianRoutes(pages: NuxtPage[]) {
  const fa = pages.map((page): NuxtPage => {
    return {
      ...page,
      name: page.name ? `fa-${page.name}` : undefined,
      path: page.path === '/' ? '/fa/' : `/fa${page.path}`,
    }
  })
  pages.push(...fa)
}

// Pages of an empty News section do not exist at all: unknown paths then reach the normal 404.
function dropEmptyNews(pages: NuxtPage[]) {
  if (stories.length) return
  for (let i = pages.length - 1; i >= 0; i--) if (pages[i]!.path.startsWith('/news')) pages.splice(i, 1)
}

// The stories of this build as modules. Cards are shared by several pages; the bodies are imported by the story page
// only. Nothing that is not eligible is ever written into them (scripts/news.mjs).
const newsModules = defineNuxtModule({
  setup() {
    const cards = stories.map(({ body: _, ...card }) => card)
    addTemplate({
      filename: 'news-cards.mjs',
      getContents: () => `export const cards = ${JSON.stringify(cards)}\nexport const gallery = ${JSON.stringify(gallery)}`,
    })
    addTemplate({
      filename: 'news-bodies.mjs',
      getContents: () => `export const bodies = ${JSON.stringify(Object.fromEntries(stories.map((s) => [s.slug, s.body])))}`,
    })
    // Declarations beside the modules, where TypeScript looks for them.
    addTemplate({
      write: true,
      filename: 'news-cards.d.mts',
      getContents: () => "import type { Gallery, StoryCard } from '../app/types/news'\nexport const cards: StoryCard[]\nexport const gallery: Gallery",
    })
    addTemplate({
      write: true,
      filename: 'news-bodies.d.mts',
      getContents: () => "import type { Story } from '../app/types/news'\nexport const bodies: Record<string, Story['body']>",
    })
  },
})

// Deterministic build id (commit SHA) keeps repeated builds of one commit byte-identical.
const buildId =
  process.env.BUILD_ID ||
  (() => {
    try {
      return execSync('git rev-parse HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
    } catch {
      return 'dev'
    }
  })()

export default defineNuxtConfig({
  compatibilityDate: '2026-10-01',
  devtools: { enabled: false },
  buildId,
  modules: ['@nuxt/eslint', newsModules],
  // Preview and fixture builds never share a folder with a release build.
  ...(lane ? { buildDir: `.nuxt${lane}` } : {}),
  css: ['~/assets/css/main.css'],
  vite: { plugins: [tailwindcss()] },

  app: {
    head: {
      htmlAttrs: { lang: 'en', dir: 'ltr' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#070b12' },
        { name: 'color-scheme', content: 'dark light' },
      ],
      link: [
        // Owner choice: the white studio mark on a transparent background.
        { rel: 'icon', type: 'image/png', sizes: '64x64', href: '/media/icons/symbol-white-64.png' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/media/icons/symbol-white-32.png' },
        { rel: 'apple-touch-icon', href: '/media/icons/apple-touch-icon.png' },
      ],
      // Without JavaScript the intro failsafe is cancelled outright (see main.css).
      noscript: [{ tagPosition: 'head', innerHTML: '<style>[data-intro]{animation:none!important}</style>' }],
    },
    pageTransition: { name: 'page', mode: 'out-in' },
  },

  router: { options: { scrollBehaviorType: 'auto' } },

  hooks: {
    'pages:extend': (pages) => {
      dropEmptyNews(pages)
      addPersianRoutes(pages)
    },
  },

  // Fully static: every route is prerendered, no server runtime is shipped.
  ssr: true,
  nitro: {
    preset: 'static',
    ...(lane ? { output: { dir: `.output${lane}`, publicDir: `.output${lane}/public` } } : {}),
    ...(previewDir ? { publicAssets: [{ dir: join(previewDir, 'media'), baseURL: '/media/preview' }] } : {}),
    prerender: {
      crawlLinks: false,
      failOnError: true,
      routes: [
        ...siteRoutes,
        ...siteRoutes.map((p) => `/fa${p}`),
        // Rendered through the catch-all page, then moved to /404.html and /fa/404.html by scripts/postbuild.mjs.
        '/__not-found__/',
        '/fa/__not-found__/',
      ],
    },
  },

  // No inline importmap: production CSP allows only same-origin scripts.
  experimental: { payloadExtraction: true, entryImportMap: false },
  typescript: { strict: true, typeCheck: false },
})
