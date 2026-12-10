import { describe, expect, it } from 'vitest'
import { generateLoot, lootValueGp, tierForCr } from '../tools/loot'
import { NAME_STYLES, type NameStyle, makeName, placeName, tavernName } from '../tools/names'

const items = [
  { id: 'a', name: 'Potion of Healing', rarity: 'Common' },
  { id: 'b', name: 'Bag of Holding', rarity: 'Uncommon' },
  { id: 'c', name: 'Flame Tongue', rarity: 'Rare' },
  { id: 'd', name: 'Armor', rarity: 'Rare (+2)' },
  { id: 'e', name: 'Staff of Power', rarity: 'Very Rare' },
  { id: 'f', name: 'Vorpal Sword', rarity: 'Legendary' },
]

describe('names', () => {
  it('makes capitalised names in every style', () => {
    for (const style of Object.keys(NAME_STYLES) as NameStyle[]) {
      for (let i = 0; i < 50; i++) expect(makeName(style)).toMatch(/^[A-Z][a-z]+( [A-Za-z][\w -]+)?$/)
    }
    expect(tavernName()).toMatch(/^The /)
    expect(placeName()).toMatch(/^[A-Z][a-z]+$/)
  })
})

describe('loot', () => {
  it('maps CR to tiers', () => {
    expect([0, 4, 5, 10, 11, 17, 30].map(tierForCr)).toEqual([0, 0, 1, 1, 2, 3, 3])
  })

  it('hoards are richer than individual loot and only use allowed rarities', () => {
    for (let t = 0; t < 4; t++) {
      const tier = t as 0 | 1 | 2 | 3
      const hoard = generateLoot('hoard', tier, items)
      expect(hoard.valuables.length).toBeGreaterThanOrEqual(2)
      expect(hoard.magic.length).toBeGreaterThanOrEqual(1)
      if (tier >= 2) expect(hoard.magic.every((m) => m.rarity !== 'Common' && m.rarity !== 'Uncommon')).toBe(true)
      expect(lootValueGp(hoard)).toBeGreaterThan(0)
      const single = generateLoot('individual', tier, items)
      expect(single.valuables).toEqual([])
      expect(single.magic.length).toBeLessThanOrEqual(1)
    }
  })

  it('totals the value in gold', () => {
    expect(lootValueGp({ coins: { cp: 150, sp: 25, gp: 10, pp: 2 }, valuables: ['a ring (1,000 gp)'], trinkets: [], magic: [] })).toBe(1034)
  })
})
