import { describe, expect, it } from 'vitest'
import itemsJson from '../../public/srd/magic-items.json?raw'
import monstersJson from '../../public/srd/monsters.json?raw'
import spellsJson from '../../public/srd/spells.json?raw'
import { type SrdItem, type SrdMonster, type SrdSpell, findSrd } from '../srd/srd'

const monsters: SrdMonster[] = JSON.parse(monstersJson)
const spells: SrdSpell[] = JSON.parse(spellsJson)
const items: SrdItem[] = JSON.parse(itemsJson)

describe('reference data', () => {
  it('has no duplicate names or ids', () => {
    for (const list of [monsters, spells, items]) {
      expect(new Set(list.map((x) => x.name.toLowerCase())).size).toBe(list.length)
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length)
    }
  })

  it('shows each shape-changer once', () => {
    expect(monsters.filter((m) => / Form$/.test(m.name))).toEqual([])
    const wolf = monsters.find((m) => m.name === 'Werewolf')!
    expect(wolf.size).toBe('Medium or Large')
    expect(wolf.actions!.map((a) => a.n)).toContain('Bite (Hybrid or Wolf forms only)')
  })

  it('has no stat block action listed twice', () => {
    for (const m of monsters) {
      for (const k of ['traits', 'actions', 'bonus', 'reactions', 'legendary'] as const) {
        const names = (m[k] ?? []).map((b) => b.n)
        expect(new Set(names).size, `${m.name} ${k}`).toBe(names.length)
      }
    }
  })

  it('links monster spells to spells that exist', () => {
    const ids = new Set(spells.map((s) => s.id))
    for (const m of monsters)
      for (const b of [...(m.traits ?? []), ...(m.actions ?? []), ...(m.bonus ?? [])])
        for (const g of b.spells ?? []) for (const s of g.list) if (s.id) expect(ids, `${m.name}: ${s.name}`).toContain(s.id)
  })

  it('marks the SRD 5.1 extras', () => {
    expect(monsters.find((m) => m.name === 'Orc')?.ed).toBe(2014)
    expect(monsters.find((m) => m.name === 'Goblin Warrior')?.ed).toBeUndefined()
  })

  it('finds old per-form ids', () => {
    expect(findSrd(monsters, 'werewolf-wolf-form')?.name).toBe('Werewolf')
    expect(findSrd(monsters, 'vampire-mist-form')?.name).toBe('Vampire')
    expect(findSrd(monsters, 'nope')).toBeUndefined()
  })
})
