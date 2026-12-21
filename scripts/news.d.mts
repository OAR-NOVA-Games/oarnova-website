import type { Gallery, Story } from '../app/types/news'
export const previewDir: string | null
export const lane: '' | '-preview' | '-fixture'
export const PREVIEW_MEDIA: string
export const categories: string[]
export function storyErrors(story: unknown): string[]
export function eligible(entries: unknown[], now?: number, warn?: (message: string) => void): Story[]
export const stories: Story[]
export const held: () => Story[]
export function timestamp(value: unknown): boolean
export const gallery: Gallery
