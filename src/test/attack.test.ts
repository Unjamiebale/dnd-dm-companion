import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { SrdMonster, SrdSpell } from '../srd/srd'
import { type Target, critExpr, damageTypes, fromActionsText, fromCharAction, fromSpell, fromStatBlock, resolve, suggestedMode } from '../tools/attack'
import type { Rng } from '../tools/rng'
import { spellAction } from '../tools/spellActions'
import { slotFields, slotMax, slotsForClass, slotsFromText, slotsLeft } from '../tools/slots'
import type { Entity } from '../data/types'

/** Dice that come up as listed, in order (then repeat the last). */
const dice = (...values: number[]): Rng => {
  let i = 0
  return () => values[Math.min(i++, values.length - 1)]
}
const monsters: SrdMonster[] = JSON.parse(readFileSync('public/srd/monsters.json', 'utf8'))
const spells: SrdSpell[] = JSON.parse(readFileSync('public/srd/spells.json', 'utf8'))
const mon = (id: string) => monsters.find((m) => m.id === id)!
const spell = (name: string) => spells.find((s) => s.name === name)!
const target = (over: Partial<Target> = {}): Target => ({ id: 't', name: 'Goblin', ac: 15, save: () => 1, res: [], imm: [], vuln: [], ...over })
const longsword = fromCharAction({ name: 'Longsword', time: 'Action', hit: '+5', damage: '1d8+3 slashing', notes: '' }, 0)!

describe('reading actions', () => {
  it('reads a character weapon', () => {
    expect(longsword).toMatchObject({ kind: 'attack', bonus: 5, damage: [{ expr: '1d8+3', type: 'Slashing' }] })
  })

  it('reads monster attacks with several kinds of damage, and breath weapons', () => {
    const rend = mon('adult-red-dragon').actions!.find((a) => a.n === 'Rend')!
    expect(fromStatBlock(rend.n, rend.d, 'Action', 'k')).toMatchObject({
      kind: 'attack', bonus: 14, damage: [{ expr: '1d10+8', type: 'Slashing' }, { expr: '2d4', type: 'Fire' }],
    })
    const breath = mon('adult-red-dragon').actions!.find((a) => a.n.startsWith('Fire Breath'))!
    expect(fromStatBlock(breath.n, breath.d, 'Action', 'k')).toMatchObject({ kind: 'save', dc: 21, ability: 'Dexterity', half: true, damage: [{ expr: '17d6', type: 'Fire' }] })
    expect(fromStatBlock('Multiattack', 'The dragon makes three Rend attacks.', 'Action', 'k')).toBeNull()
  })

  it('reads every SRD monster attack it can find', () => {
    let attacks = 0
    let read = 0
    for (const m of monsters)
      for (const a of m.actions ?? [])
        if (/Attack Roll: [+-]\d+/.test(a.d)) {
          attacks++
          const o = fromStatBlock(a.n, a.d, 'Action', 'k')
          if (o?.kind === 'attack' && o.damage.length) read++
        }
    expect(read / attacks).toBeGreaterThan(0.95)
  })

  it('reads a campaign monster typed in by hand', () => {
    expect(fromActionsText('Bite. Melee Attack Roll: +4, reach 5 ft. Hit: 6 (1d8 + 2) Piercing damage.\nKeen Smell: no')).toMatchObject([
      { name: 'Bite', kind: 'attack', bonus: 4, damage: [{ expr: '1d8+2', type: 'Piercing' }] },
    ])
  })

  it('reads spells, including darts and saves', () => {
    const who = { level: 5, dc: 15, attack: 7, mod: 4 }
    expect(fromSpell(spellAction(spell('Fireball'), who))).toMatchObject({ kind: 'save', dc: 15, ability: 'Dexterity', half: true, spell: { level: 3, slot: 3 } })
    expect(fromSpell(spellAction(spell('Magic Missile'), who, 2))).toMatchObject({ kind: 'damage', count: 4 })
    expect(fromSpell(spellAction(spell('Cure Wounds'), who))).toMatchObject({ kind: 'heal', damage: [{ expr: '2d8+4' }] })
    expect(fromSpell(spellAction(spell('Shield'), who))).toBeNull()
  })
})

describe('rolling against a target', () => {
  it('hits when the total meets AC, misses below it', () => {
    expect(resolve(longsword, [target()], { rng: dice(10, 6) }).results[0]).toMatchObject({ outcome: 'hit', amount: 9 })
    expect(resolve(longsword, [target()], { rng: dice(9) }).results[0]).toMatchObject({ outcome: 'miss', amount: 0 })
  })

  it('a natural 20 always hits and doubles the dice; a natural 1 always misses', () => {
    expect(resolve(longsword, [target({ ac: 30 })], { rng: dice(20, 4, 5) }).results[0]).toMatchObject({ outcome: 'crit', amount: 12 })
    expect(resolve(longsword, [target({ ac: 1 })], { rng: dice(1) }).results[0].outcome).toBe('miss')
    expect(critExpr('1d10+8')).toBe('2d10+8')
  })

  it('takes Exhaustion off the attack roll', () => {
    expect(resolve(longsword, [target()], { rng: dice(11, 6), exhaustion: 1 }).results[0].outcome).toBe('miss')
  })

  it('applies immunity, resistance and vulnerability by damage type', () => {
    const rend = fromStatBlock('Rend', mon('adult-red-dragon').actions!.find((a) => a.n === 'Rend')!.d, 'Action', 'k')!
    const red = target({ ac: 10, imm: damageTypes(mon('adult-red-dragon').imm) })
    const r = resolve(rend, [red], { rng: dice(15, 5, 4) })
    expect(r.results[0]).toMatchObject({ amount: 13, notes: ['immune to Fire'] }) // 5+8 slashing, fire ignored
    expect(damageTypes('Necrotic, Poison; Charmed, Exhaustion')).toEqual(['Necrotic', 'Poison'])
    expect(resolve(longsword, [target({ res: ['Slashing'] })], { rng: dice(15, 6) }).results[0].amount).toBe(4)
  })

  it('a save spell rolls damage once; each target saves for half', () => {
    const fireball = fromSpell(spellAction(spell('Fireball'), { level: 5, dc: 15, attack: 7, mod: 4 }))!
    // 8d6 all 3s = 24; first goblin rolls 14+1 (saves), second 5+1 (fails)
    const r = resolve(fireball, [target({ id: 'a' }), target({ id: 'b' })], { rng: dice(3, 3, 3, 3, 3, 3, 3, 3, 14, 5) })
    expect(r.results.map((x) => [x.outcome, x.amount])).toEqual([['saved', 12], ['failed', 24]])
  })

  it('needs an AC to decide, and says so', () => {
    expect(resolve(longsword, [target({ ac: null })], { rng: dice(12, 4) }).results[0]).toMatchObject({ outcome: 'unknown', amount: 0, ifHit: 7 })
  })

  it('suggests Advantage and Disadvantage from conditions', () => {
    expect(suggestedMode([], ['Paralyzed']).mode).toBe('adv')
    expect(suggestedMode(['Poisoned'], []).mode).toBe('dis')
    expect(suggestedMode(['Poisoned'], ['Restrained']).mode).toBe('normal')
  })
})

describe('spell slots', () => {
  const wiz = (fields: Entity['fields']): Entity =>
    ({ id: 'w', campaignId: 'c', kind: 'character', name: 'Ilsa', fields: { class: 'Wizard', level: 5, ...fields }, createdAt: 0, updatedAt: 0 })
  it('reads slots from the Spells box, or else the class table', () => {
    expect(slotsFromText('Cantrips: Light\n1st (4 slots): Shield\n3rd (2 slots): Fireball')?.slice(0, 3)).toEqual([4, 0, 2])
    expect(slotsFromText('1st: Shield')).toBeNull()
    expect(slotsForClass('Wizard', 5).slice(0, 4)).toEqual([4, 3, 2, 0])
    expect(slotsForClass('Paladin', 1)[0]).toBe(2)
    expect(slotsForClass('Warlock', 5).slice(0, 4)).toEqual([0, 0, 2, 0])
    expect(slotsForClass('Fighter', 5).every((n) => n === 0)).toBe(true)
    expect(slotMax(wiz({ spells: '1st: Shield' })).slice(0, 3)).toEqual([4, 3, 2])
  })
  it('spends and gets back slots, never past the limits', () => {
    let e = wiz({})
    e = { ...e, fields: slotFields(e, 3, 1) }
    e = { ...e, fields: slotFields(e, 3, 1) }
    expect(slotsLeft(e, 3)).toBe(0)
    e = { ...e, fields: slotFields(e, 3, 1) }
    expect(slotsLeft(e, 3)).toBe(0)
    e = { ...e, fields: slotFields(e, 3, -1) }
    expect(slotsLeft(e, 3)).toBe(1)
  })
})
