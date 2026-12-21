import { describe, expect, it } from 'vitest'
import { crossfade, journeyProgress } from '~/composables/useJourney'
import { crossingOrder, plate, star, windowLight, windowMask } from '~/utils/journeyTransit'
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
    expect(ids('meepluna')).toEqual(['explore'])
  })

  it('opens Meepluna only once its site is live, whatever else is configured', () => {
    const at = (state: 'none' | 'preview' | 'live') => productActions({ ...products.meepluna, site: { ...products.meepluna.site, state } }).map((a) => a.id)
    expect(at('none')).toEqual(['explore'])
    expect(at('preview')).toEqual(['explore'])
    expect(at('live')).toEqual(['explore', 'enter'])
  })

  it('keeps store pages on the product site and marks YariZan as released', () => {
    const { store, site, lifecycle } = products.yarizan
    expect(lifecycle).toBe('released')
    for (const url of [...Object.values(store!), ...products.yarizan.editions!.map((e) => e.url)]) expect(url.startsWith(`${site.url}/`)).toBe(true)
  })

  it('marks destinations that exist in Persian only', () => {
    const marked = productActions(products.yarizan, ['get', 'learn', 'download', 'support', 'website']).map((a) => [a.id, a.language])
    expect(marked).toEqual([
      ['get', 'fa'],
      ['learn', undefined],
      ['download', 'fa'],
      ['support', 'fa'],
      ['website', 'fa'],
    ])
    expect(productActions(products.chista).some((a) => a.language)).toBe(false)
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

describe('links between chapters', () => {
  it('places plate coordinates like object-fit: cover', () => {
    expect(plate(1672, 941, 0.32)).toEqual({ k: 1, x: 0, y: 0 })
    const tall = plate(390, 490, 0.22)
    expect(tall.k).toBeCloseTo(490 / 941)
    expect(tall.x).toBeCloseTo((390 - 1672 * tall.k) * 0.22)
    expect(tall.y).toBeCloseTo(0)
  })

  it('sends every grid crossing to its own corner of the star', () => {
    expect(star).toHaveLength(16)
    expect([...crossingOrder].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i))
  })

  it('opens the next scene from the lit window to the full screen', () => {
    const p = plate(1672, 941, 0.32)
    const at = (v: number) =>
      windowMask(1672, 941, p, v)
        .match(/[\d.]+/g)!
        .map(Number)
    const [cx, cy] = [(windowLight.x0 + windowLight.x1) / 2, (windowLight.y0 + windowLight.y1) / 2]
    expect(at(0).slice(0, 4)).toEqual([(windowLight.x1 - windowLight.x0) / 2, (windowLight.y1 - windowLight.y0) / 2, cx, cy])
    const [rx, ry] = at(1)
    for (const [x, y] of [
      [0, 0],
      [1672, 0],
      [0, 941],
      [1672, 941],
    ])
      expect(Math.hypot((x! - cx) / rx!, (y! - cy) / ry!)).toBeLessThan(0.6)
  })
})
