import { describe, expect, it } from 'vitest'
import { crossfade, journeyProgress } from '~/composables/useJourney'
import { gameSlugs } from '~/content/games'
import { productActions, productKeys, products } from '~/content/products'

const ids = (key: keyof typeof products) => productActions(products[key]).map((a) => a.id)

describe('product registry', () => {
  it('keeps the Meepluna platform out of the games', () => {
    expect(productKeys.filter((k) => products[k].type === 'game')).toEqual([...gameSlugs])
    expect(products.meepluna.type).toBe('platform')
  })

  it('offers only actions that lead somewhere', () => {
    expect(ids('dooma')).toEqual(['discover', 'website'])
    expect(ids('chista')).toEqual(['discover', 'website'])
    expect(ids('yarizan')).toEqual(['get', 'learn', 'download'])
    expect(ids('meepluna')).toEqual([])
  })

  it('opens Meepluna only once its site is live, whatever else is configured', () => {
    const at = (state: 'none' | 'preview' | 'live') =>
      productActions({ ...products.meepluna, showcase: '/platforms/meepluna/', site: { ...products.meepluna.site, state } }).map((a) => a.id)
    expect(at('none')).toEqual(['explore'])
    expect(at('preview')).toEqual(['explore'])
    expect(at('live')).toEqual(['explore', 'enter'])
  })

  it('keeps store pages on the product site and marks YariZan as released', () => {
    const { store, site, lifecycle } = products.yarizan
    expect(lifecycle).toBe('released')
    for (const url of Object.values(store!)) expect(url.startsWith(`${site.url}/`)).toBe(true)
  })
})

describe('journey scroll mapping', () => {
  it('covers only the journey and clamps outside it', () => {
    expect(journeyProgress(0, 100, 1100, 5)).toBe(0)
    expect(journeyProgress(300, 100, 1100, 5)).toBe(1)
    expect(journeyProgress(1100, 100, 1100, 5)).toBe(5)
    expect(journeyProgress(9000, 100, 1100, 5)).toBe(5)
    expect(journeyProgress(50, 0, 0, 5)).toBe(5)
  })

  it('holds each chapter still around its stop', () => {
    for (const t of [1, 1.2, 1.23]) expect(crossfade(t)).toBe(0)
    expect(crossfade(1.5)).toBeCloseTo(0.5)
    for (const t of [1.78, 1.99]) expect(crossfade(t)).toBe(1)
  })
})
