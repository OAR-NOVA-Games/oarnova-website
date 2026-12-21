// Complete stories for tests. They use images that are already public; none of them is ever published.
export const story = (n: number, over: Record<string, unknown> = {}) => ({
  slug: `fixture-${n}`,
  status: 'published',
  category: 'studio',
  product: n % 2 ? 'yarizan' : undefined,
  // One story about the flagship, one about an independent title.
  edition: ({ 1: 'number-builder', 3: 'grade-1' } as Record<number, string>)[n],
  publishedAt: `2026-0${n}-10T09:00:00+03:30`,
  title: { en: `Fixture story ${n}`, fa: `نوشتهٔ آزمایشی ${n}` },
  deck: { en: 'A short introduction for the test build.', fa: 'مقدمه‌ای کوتاه برای آزمون.' },
  cover: {
    src: '/media/journey/yarizan-1672.webp',
    small: '/media/journey/yarizan-960.webp',
    share: '/media/og/yarizan.png',
    width: 1672,
    height: 941,
    alt: { en: 'An open paper book', fa: 'کتابی کاغذی و باز' },
  },
  body: {
    en: [
      { type: 'h2', text: 'A heading' },
      { type: 'p', text: 'A paragraph.' },
      { type: 'list', items: ['One', 'Two'] },
    ],
    fa: [
      { type: 'h2', text: 'یک عنوان' },
      { type: 'p', text: 'یک بند.' },
      { type: 'list', items: ['یک', 'دو'] },
    ],
  },
  ...over,
})
/** Entries a release must leave out. */
export const rejected = () => [
  story(5, { slug: 'fixture-draft', status: 'draft', featured: true }),
  story(6, { slug: 'fixture-future', publishedAt: '2099-01-01T00:00:00+03:30', featured: true }),
  story(7, { slug: 'fixture-untranslated', title: { en: 'English only', fa: '' } }),
  story(8, { slug: 'fixture-undated', publishedAt: undefined }),
  story(9, { slug: 'fixture-annotated', editorNote: NOTE, cover: { ...story(9).cover, notes: NOTE } }),
]
/** Marker of editorial notes: no build output may contain it. */
export const NOTE = 'EDITOR-NOTE-MARKER'
