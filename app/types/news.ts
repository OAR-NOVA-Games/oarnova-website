import type { Localized } from '../content/games'
import type { ProductKey } from '../content/products'

export type StoryBlock =
  | { type: 'p' | 'h2'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'figure'; src: string; width: number; height: number; alt: string; caption: string }

export interface StoryCard {
  slug: string
  /** `draft` exists only in the local preview build. */
  status: 'draft' | 'ready' | 'published'
  category: 'studio' | 'releases' | 'development' | 'events' | 'gameplay' | 'spotlight'
  /** Leads every list it appears in, whatever its date. One per build: the first eligible one wins. */
  featured?: boolean
  /** Editorial place among stories published at the same moment: 1 comes first. */
  order?: number
  product?: ProductKey
  /** What the story is about: the product's flagship or one of its standalone editions (products.ts). */
  edition?: string
  /** ISO time with offset of the editorial publication; undefined on drafts. Never a product release date. */
  publishedAt?: string
  title: Localized
  deck: Localized
  /** 16:9 cover (article header), half-size card, optional 480 px thumbnail for compact lists, and a 1200×630 share card. */
  cover: { src: string; small: string; thumb?: string; share: string; width: number; height: number; alt: Localized }
}

export interface Story extends StoryCard {
  body: Localized<StoryBlock[]>
}

export interface Shot {
  src: string
  width: number
  height: number
  alt: Localized
  caption: Localized
  /** From a review folder: shown with the preview label, local preview only. */
  preview?: true
}
export type Gallery = Partial<Record<string, Shot[]>>
