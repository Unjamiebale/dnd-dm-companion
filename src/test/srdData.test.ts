import { describe, expect, it } from 'vitest'
import itemsJson from '../../public/srd/magic-items.json?raw'
import monstersJson from '../../public/srd/monsters.json?raw'
import conditionsJson from '../../public/srd/conditions.json?raw'
import spellsJson from '../../public/srd/spells.json?raw'
import { type SrdItem, type SrdMonster, type SrdSpell, findSrd } from '../srd/srd'

const monsters: SrdMonster[] = JSON.parse(monstersJson)
const spells: SrdSpell[] = JSON.parse(spellsJson)
const items: SrdItem[] = JSON.parse(itemsJson)
const conditions: { name: string; desc: string }[] = JSON.parse(conditionsJson)

/** Paragraphs of 25+ characters that appear more than once in a text. */
const repeats = (text = '') => {
  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length >= 25)
  return lines.filter((l, i) => lines.indexOf(l) !== i)
}

describe('reference data', () => {
  it('has no duplicate names or ids', () => {
    for (const list of [monsters, spells, items]) {
      expect(new Set(list.map((x) => x.name.toLowerCase())).size).toBe(list.length)
      expect(new Set(list.map((x) => x.id)).size).toBe(list.length)
    }
  })

  it('has no paragraph repeated within an entry', () => {
    const texts: [string, string | undefined][] = [
      ...conditions.map((c) => [c.name, c.desc] as [string, string]),
      ...items.map((i) => [i.name, i.desc] as [string, string]),
      ...spells.flatMap((s) => [[s.name, s.desc], [s.name, s.higher]] as [string, string | undefined][]),
      ...monsters.flatMap((m) =>
        (['traits', 'actions', 'bonus', 'reactions', 'legendary'] as const).flatMap((k) => (m[k] ?? []).map((b) => [`${m.name}: ${b.n}`, b.d] as [string, string])),
      ),
    ]
    for (const [name, text] of texts) {
      expect(repeats(text), name).toEqual([])
      // Every line opens and closes its bold heading.
      for (const line of (text ?? '').split('\n')) expect((line.match(/\*\*/g) ?? []).length % 2, `${name}: ${line}`).toBe(0)
    }
    const petrified = conditions.find((c) => c.name === 'Petrified')!
    expect(petrified.desc.match(/Poison Immunity/g)).toHaveLength(1)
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
