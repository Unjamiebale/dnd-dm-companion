import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { SrdSpell } from '../srd/srd'
import { spellAction } from '../tools/spellActions'

const spells: SrdSpell[] = JSON.parse(readFileSync('public/srd/spells.json', 'utf8'))
const get = (name: string) => spells.find((s) => s.name === name)!
// A level 5 wizard-ish caster: spell save DC 15, spell attack +7, ability modifier +4.
const at = (level: number) => ({ level, dc: 15, attack: 7, mod: 4 })

describe('spells as actions', () => {
  it('reads spell attacks and grows cantrip damage with level', () => {
    expect(spellAction(get('Fire Bolt'), at(1))).toMatchObject({ time: 'Action', hit: '+7', damage: '1d10 Fire' })
    expect(spellAction(get('Fire Bolt'), at(5)).damage).toBe('2d10 Fire')
    expect(spellAction(get('Fire Bolt'), at(17)).damage).toBe('4d10 Fire')
    expect(spellAction(get('Guiding Bolt'), at(5))).toMatchObject({ hit: '+7', damage: '4d6 Radiant' })
  })

  it('reads saving throws and save damage', () => {
    expect(spellAction(get('Fireball'), at(5))).toMatchObject({ hit: 'DC 15 Dex', damage: '8d6 Fire' })
    expect(spellAction(get('Sacred Flame'), at(11))).toMatchObject({ hit: 'DC 15 Dex', damage: '3d8 Radiant' })
    expect(spellAction(get('Hold Person'), at(5))).toMatchObject({ hit: 'DC 15 Wis', damage: '', conc: true })
  })

  it('adds the spellcasting modifier to healing and to spells that say so', () => {
    expect(spellAction(get('Cure Wounds'), at(1))).toMatchObject({ hit: '', damage: '2d8+4 healing' })
    expect(spellAction(get('Healing Word'), at(1))).toMatchObject({ time: 'Bonus action', damage: '2d4+4 healing' })
    expect(spellAction(get('Spiritual Weapon'), at(3))).toMatchObject({ time: 'Bonus action', hit: '+7', damage: '1d8+4 Force' })
    expect(spellAction(get('Magic Missile'), at(1)).damage).toBe('1d4+1 Force')
    expect(spellAction(get('Magic Missile'), at(1)).notes).toContain('3 darts')
  })

  it('sorts out casting times, beams and slots', () => {
    expect(spellAction(get('Shield'), at(1))).toMatchObject({ time: 'Reaction', damage: '' })
    expect(spellAction(get('Shield'), at(1)).notes).toContain('when you are hit by an attack roll')
    expect(spellAction(get('Alarm'), at(1))).toMatchObject({ time: 'Other', cast: get('Alarm').time })
    expect(spellAction(get('Eldritch Blast'), at(5))).toMatchObject({ damage: '1d10 Force' })
    expect(spellAction(get('Eldritch Blast'), at(5)).notes).toContain('2 beams')
    expect(spellAction(get('Fireball'), at(5)).notes).toContain('3rd-level slot')
  })

  it('reads the attack or save of every spell that has one', () => {
    // (Bless, Warding Bond and the like only mention saving throws; nobody rolls against them.)
    const attacks = spells.filter((s) => /spell attack|(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/.test(s.desc))
    const read = attacks.filter((s) => spellAction(s, at(5)).hit)
    expect(read.length).toBe(attacks.length)
  })
  it('casts with a higher slot: more dice, darts and rays', () => {
    expect(spellAction(get('Fireball'), at(9), 5)).toMatchObject({ damage: '10d6 Fire', slot: 5, half: true })
    expect(spellAction(get('Fireball'), at(9), 5).notes).toContain('5th-level slot')
    expect(spellAction(get('Cure Wounds'), at(5), 3).damage).toBe('6d8+4 healing')
    expect(spellAction(get('Magic Missile'), at(5), 3)).toMatchObject({ count: 5, damage: '1d4+1 Force' })
    expect(spellAction(get('Scorching Ray'), at(5), 3)).toMatchObject({ count: 4, hit: '+7' })
    expect(spellAction(get('Fireball'), at(9), 2).slot).toBe(3) // never below the spell's own level
    expect(spellAction(get('Fire Bolt'), at(5)).higher).toBe('')
    expect(spellAction(get('Hold Person'), at(5)).higher).toMatch(/additional Humanoid/)
  })
})
