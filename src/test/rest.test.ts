import { describe, expect, it } from 'vitest'
import { longRestFields } from '../data/character'
import type { Entity } from '../data/types'
import { hitDiceText, hitDicePool, hitDiceLeft, nextHitDie, shortRestFields, spendHitDie } from '../tools/rest'
import type { Rng } from '../tools/rng'

const char = (fields: Entity['fields']): Entity => ({ id: 'c', campaignId: 'x', kind: 'character', name: 'Bryn', fields, createdAt: 0, updatedAt: 0 })
const always = (n: number): Rng => () => n
const con14 = { str: 10, dex: 10, con: 14, int: 10, wis: 10, cha: 10 }

describe('hit dice', () => {
  it('come from the Hit dice box, or else the class and level', () => {
    expect(hitDicePool(char({ hitDice: '2d6 + 3d10' }))).toEqual([{ die: 10, count: 3 }, { die: 6, count: 2 }])
    expect(hitDicePool(char({ class: 'Fighter', level: 4 }))).toEqual([{ die: 10, count: 4 }])
    expect(hitDicePool(char({ class: 'Wizard/Rogue', level: 3 }))).toEqual([{ die: 6, count: 3 }])
    expect(hitDicePool(char({}))).toEqual([])
    expect(hitDiceText(char({ class: 'Barbarian', level: 2, hitDiceUsed: 1 }))).toBe('1 of 2 Hit Dice left (d12)')
  })

  it('spend the biggest dice first', () => {
    const e = char({ hitDice: '3d10 + 2d6', hitDiceUsed: 3 })
    expect(nextHitDie(e)).toBe(6)
    expect(nextHitDie(char({ hitDice: '1d8', hitDiceUsed: 1 }))).toBeNull()
  })

  it('heal by the die plus Constitution, up to the maximum', () => {
    const e = char({ class: 'Fighter', level: 3, maxHp: 28, hp: 10, abilities: con14 })
    const r = spendHitDie(e, always(6))!
    expect(r).toMatchObject({ gained: 8, fields: { hp: 18, hitDiceUsed: 1 } })
    const near = spendHitDie(char({ ...e.fields, hp: 25 }), always(10))!
    expect(near).toMatchObject({ gained: 3, fields: { hp: 28 } })
    expect(spendHitDie(char({ ...e.fields, hitDiceUsed: 3 }))).toBeNull()
    expect(hitDiceLeft(char({ ...e.fields, hitDiceUsed: 9 }))).toBe(0)
  })

  it('a bad roll never takes HP away', () => {
    const e = char({ class: 'Wizard', level: 1, maxHp: 6, hp: 2, abilities: { ...con14, con: 6 } })
    expect(spendHitDie(e, always(1))).toMatchObject({ gained: 0, fields: { hp: 2 } })
  })
})

describe('resting', () => {
  it('a long rest gives back every Hit Die and spell slot', () => {
    expect(longRestFields(char({ maxHp: 20, hp: 5, hitDiceUsed: 3, slotsUsed: [2] }))).toMatchObject({ hp: 20, hitDiceUsed: 0, slotsUsed: [] })
  })
  it('a short rest gives a Warlock their Pact Magic slots, and nobody else', () => {
    expect(shortRestFields(char({ class: 'Warlock', level: 5, slotsUsed: [0, 0, 2] })).slotsUsed).toEqual([])
    expect(shortRestFields(char({ class: 'Wizard', level: 5, slotsUsed: [1] })).slotsUsed).toEqual([1])
  })
})
