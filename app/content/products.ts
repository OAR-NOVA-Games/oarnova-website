// Product registry: what each product is, who operates it today, how far it has come and where it can be reached.
// Presentation facts of the games stay in ./games.ts, wording in ./copy.ts. This file has no imports and only erasable
// types, so the Node scripts (scripts/check-dist.mjs) read it directly. Nothing here is probed at build time.

export const productKeys = ['dooma', 'chista', 'yarizan', 'meepluna'] as const
export type ProductKey = (typeof productKeys)[number]

/** Organizations that publicly operate a product today. Components read the name from here, never from a literal. */
export const organizations = {
  'oar-nova-games': { name: 'OAR NOVA Games Studio', url: 'https://oarnova.games' },
} as const

export type Lifecycle = 'in-development' | 'released'
/** `none`: not verified or not approved, never linked. `preview`: public page without the product. `live`: the real product site. */
export type SiteState = 'none' | 'preview' | 'live'
export type ActionId = 'discover' | 'learn' | 'website' | 'get' | 'download' | 'support' | 'explore' | 'enter'

export interface Product {
  key: ProductKey
  /** A platform is never counted or routed as a game (see gameSlugs). */
  type: 'game' | 'platform'
  operator: keyof typeof organizations
  lifecycle: Lifecycle
  /** Canonical product destination; `state` decides whether the site links to it. */
  site: { url: string; state: SiteState; language?: 'fa' }
  /** Internal showcase page (locale-neutral path); null while there is none. */
  showcase: string | null
  /** Storefront pages on the product site, verified by hand. Prices and stock live only there. */
  store?: { get: string; download: string; support: string; gradeOne: string; legal: string }
  /** Edition id of the main product, sold at store.gradeOne. A story names it, or one of the editions, as its subject. */
  flagship?: string
  /** Separate products of the same brand, with their own pages on the product site. Names stay in the product's language. */
  editions?: { id: string; name: string; url: string }[]
  /** Where the studio site presents the product, independent of who operates it. */
  visibility: { journey: boolean; games: boolean }
  /** Homepage chapter actions, most important first. Unavailable destinations are dropped by productActions(). */
  actions: ActionId[]
}

export const products: Record<ProductKey, Product> = {
  dooma: {
    key: 'dooma',
    type: 'game',
    operator: 'oar-nova-games',
    lifecycle: 'in-development',
    site: { url: 'https://dooma.oarnova.games', state: 'preview' },
    showcase: '/games/dooma/',
    visibility: { journey: true, games: true },
    actions: ['discover', 'website'],
  },
  chista: {
    key: 'chista',
    type: 'game',
    operator: 'oar-nova-games',
    lifecycle: 'in-development',
    site: { url: 'https://chista.oarnova.games', state: 'preview' },
    showcase: '/games/chista/',
    visibility: { journey: true, games: true },
    actions: ['discover', 'website'],
  },
  yarizan: {
    key: 'yarizan',
    type: 'game',
    operator: 'oar-nova-games',
    // Verified 2026-12-20 on the product site: Grade 1 and standalone games are released for Windows.
    lifecycle: 'released',
    site: { url: 'https://yarizan.oarnova.games', state: 'live', language: 'fa' },
    showcase: '/games/yarizan/',
    // Each address answered 200 on 2026-12-20. Names from osameh15/YariZan@8bd5eb7, apps/web/shared/products.ts.
    store: {
      get: 'https://yarizan.oarnova.games/products',
      download: 'https://yarizan.oarnova.games/download',
      support: 'https://yarizan.oarnova.games/support',
      gradeOne: 'https://yarizan.oarnova.games/products/grade-1',
      legal: 'https://yarizan.oarnova.games/legal',
    },
    flagship: 'grade-1',
    editions: [
      { id: 'number-builder', name: 'عددساز کوچولو', url: 'https://yarizan.oarnova.games/special-products/number-builder' },
      { id: 'bundle-builder', name: 'دسته‌ساز کوچک', url: 'https://yarizan.oarnova.games/special-products/bundle-builder' },
      { id: 'combination-land', name: 'سرزمین ترکیب‌ها', url: 'https://yarizan.oarnova.games/special-products/combination-land' },
    ],
    visibility: { journey: true, games: true },
    actions: ['get', 'learn', 'download'],
  },
  meepluna: {
    key: 'meepluna',
    type: 'platform',
    operator: 'oar-nova-games',
    lifecycle: 'in-development',
    // Answered 404 on 2026-12-20. Change the state only after live verification and owner approval.
    site: { url: 'https://meepluna.oarnova.games/', state: 'none' },
    showcase: '/platforms/meepluna/',
    visibility: { journey: true, games: false },
    actions: ['explore', 'enter'],
  },
}

export interface ResolvedAction {
  id: ActionId
  href: string
  external: boolean
  /** Set when the destination exists in this language only; pages in another language say so on the link. */
  language?: 'fa'
}

/** The actions of a product that lead somewhere today: the homepage set, or the given ones. */
export function productActions(p: Product, ids: readonly ActionId[] = p.actions): ResolvedAction[] {
  const site = p.site.state === 'none' ? undefined : p.site.url
  const target: Record<ActionId, string | null | undefined> = {
    discover: p.showcase,
    learn: p.showcase,
    explore: p.showcase,
    website: site,
    enter: p.site.state === 'live' ? p.site.url : undefined,
    get: p.store?.get,
    download: p.store?.download,
    support: p.store?.support,
  }
  return ids.flatMap((id) => {
    const href = target[id]
    if (!href) return []
    const external = !href.startsWith('/')
    return [{ id, href, external, ...(external && p.site.language ? { language: p.site.language } : {}) }]
  })
}
