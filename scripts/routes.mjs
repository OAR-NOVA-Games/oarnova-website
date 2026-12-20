// Locale-neutral public routes (trailing slash). Persian twins live under /fa.
// Kept in sync with app/content/games.ts by tests/unit/games.test.ts. News exists only when there is a story to show.
import { stories } from './news.mjs'

export const siteUrl = 'https://oarnova.games'
export const gameSlugs = ['dooma', 'chista', 'yarizan']
export const newsRoutes = (list) => (list.length ? ['/news/', ...list.map((s) => `/news/${s.slug}/`)] : [])
export const siteRoutes = ['/', '/games/', ...gameSlugs.map((s) => `/games/${s}/`), '/platforms/meepluna/', '/about/', '/contact/', ...newsRoutes(stories)]
export const allRoutes = [...siteRoutes, ...siteRoutes.map((p) => `/fa${p}`)]
