import { describe, expect, it } from 'vitest'
import type { Entity } from '../data/types'
import { entityToCombatant, srdToCombatant, srdToMonsterFields } from '../srd/convert'
import type { SrdMonster } from '../srd/srd'
import { rollFromTextPattern } from './helpers'

const goblin: SrdMonster = {
  id: 'goblin-warrior', name: 'Goblin Warrior', size: 'Small', type: 'fey', align: 'chaotic neutral',
  ac: 15, hp: 10, hd: '3d6', speed: '30 ft.', ab: [8, 15, 10, 10, 8, 8], senses: 'Darkvision 60 ft., Passive Perception 9',
  lang: 'Common, Goblin', cr: 0.25, xp: 50, pb: 2,
  actions: [{ n: 'Scimitar', d: 'Melee Attack Roll: +4, reach 5 ft. Hit: 5 (1d6 + 2) Slashing damage.' }],
  bonus: [{ n: 'Nimble Escape', d: 'The goblin takes the Disengage or Hide action.' }],
}

describe('convert', () => {
  it('copies an SRD monster into campaign fields', () => {
    const f = srdToMonsterFields(goblin)
    expect(f).toMatchObject({ size: 'Small', type: 'Fey', cr: '1/4', ac: 15, hp: 10, hitDice: '3d6' })
    expect(f.abilities).toEqual({ str: 8, dex: 15, con: 10, int: 10, wis: 8, cha: 8 })
    expect(f.actions).toContain('Scimitar. Melee Attack Roll')
    expect(f.actions).toContain('BONUS ACTIONS\nNimble Escape.')
  })

  it('makes combatants from SRD monsters', () => {
    expect(srdToCombatant(goblin, 'average')).toMatchObject({ name: 'Goblin Warrior', initMod: 2, hp: 10, maxHp: 10, ac: 15, srdId: 'goblin-warrior' })
    const rolled = srdToCombatant(goblin, 'rolled')
    expect(rolled.hp).toBeGreaterThanOrEqual(3)
    expect(rolled.hp).toBeLessThanOrEqual(18)
  })

  it('makes combatants from campaign monsters, filling gaps', () => {
    const e: Entity = { id: 'm1', campaignId: 'c1', kind: 'monster', name: 'Bog Hag', fields: { hitDice: '4d8+4', abilities: { str: 10, dex: 6, con: 10, int: 10, wis: 10, cha: 10 } }, createdAt: 0, updatedAt: 0 }
    expect(entityToCombatant(e, 'average')).toMatchObject({ hp: 22, initMod: -2, ac: null, monster: { campaignId: 'c1', id: 'm1' } })
  })

  it('finds rollable bits in rules text', () => {
    expect(rollFromTextPattern('Melee Attack Roll: +4, reach 5 ft. Hit: 5 (1d6 + 2) Slashing damage.')).toEqual(['+4', '5 (1d6 + 2)'])
    expect(rollFromTextPattern('spell save DC 20, +12 to hit with spell attacks; returns in 5d10 days')).toEqual(['+12', '5d10'])
  })
})
