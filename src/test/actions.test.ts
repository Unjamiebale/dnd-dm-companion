import { describe, expect, it } from 'vitest'
import { SHEET_SCHEMA, sheetToCharacter } from '../bot/scan'
import { characterLine } from '../bot/context'
import { cleanFields, makeBackup, parseBackup } from '../data/backup'
import { KIND_DEFS } from '../data/schema'
import type { Entity } from '../data/types'
import { WEAPONS, weaponAction } from '../data/weapons'
import { findSpells, spellClasses } from '../tools/spells'

const weapon = (name: string) => WEAPONS.find((w) => w.name === name)!

describe('character actions', () => {
  it('is a field on characters', () => {
    expect(KIND_DEFS.character.fields.find((f) => f.key === 'actions')?.type).toBe('actions')
  })

  it('works out weapon attacks from scores and level', () => {
    const fighter = { level: 5, abilities: { str: 16, dex: 12, con: 14, int: 10, wis: 10, cha: 8 } }
    expect(weaponAction(weapon('Longsword'), fighter)).toEqual({ name: 'Longsword', time: 'Action', hit: '+6', damage: '1d8+3 slashing', notes: 'two hands: 1d10+3' })
    const rogue = { level: 1, abilities: { str: 8, dex: 17, con: 12, int: 10, wis: 10, cha: 10 } }
    expect(weaponAction(weapon('Rapier'), rogue)).toMatchObject({ hit: '+5', damage: '1d8+3 piercing' })
    expect(weaponAction(weapon('Shortbow'), rogue)).toMatchObject({ hit: '+5', damage: '1d6+3 piercing', notes: '80/320 ft.' })
    expect(weaponAction(weapon('Unarmed Strike'), rogue)).toMatchObject({ hit: '+1', damage: '1 bludgeoning' })
    expect(weaponAction(weapon('Club'), {})).toMatchObject({ hit: '+2', damage: '1d4 bludgeoning' })
  })

  it('keeps good actions from backups and drops broken ones', () => {
    const fields = cleanFields('character', {
      actions: [
        { name: 'Longsword', time: 'Action', hit: '+5', damage: '1d8+3 slashing', notes: '' },
        { name: 'Second Wind', time: 'Bonus action', hit: '', damage: '1d10+3', notes: '2 uses' },
        { name: 'Odd', time: 'Sometimes', hit: 5 },
        'junk',
        {},
      ],
    })
    expect(fields.actions).toEqual([
      { name: 'Longsword', time: 'Action', hit: '+5', damage: '1d8+3 slashing', notes: '' },
      { name: 'Second Wind', time: 'Bonus action', hit: '', damage: '1d10+3', notes: '2 uses' },
      { name: 'Odd', time: 'Action', hit: '', damage: '', notes: '' },
    ])
    const e: Entity = { id: 'a', campaignId: 'c', kind: 'character', name: 'Ana', fields, createdAt: 1, updatedAt: 1 }
    const back = parseBackup(JSON.stringify(makeBackup([{ id: 'c', name: 'C', description: '', createdAt: 1, updatedAt: 1 }], [e])))
    expect(back.entities[0].fields.actions).toEqual(fields.actions)
  })

  it('tells the Bot DM what each character can do', () => {
    const e: Entity = {
      id: 'a', campaignId: 'c', kind: 'character', name: 'Ana', createdAt: 1, updatedAt: 1,
      fields: { actions: [{ name: 'Longsword', time: 'Action', hit: '+5', damage: '1d8+3 slashing', notes: '' }, { name: 'Second Wind', time: 'Bonus action', hit: '', damage: '1d10+1', notes: '' }] },
    }
    expect(characterLine(e)).toContain('actions: Longsword +5 to hit, 1d8+3 slashing; Second Wind (bonus action) 1d10+1')
  })
})

describe('the scanner keeps up with the sheet', () => {
  const answer = {
    is_character_sheet: true, name: 'Vex', class: 'Ranger', level: 2,
    abilities: { str: 10, dex: 16, con: 12, int: 10, wis: 14, cha: 8 },
    actions: [
      { name: 'Longbow', time: 'Action', hit: '+5', damage: '1d8+3 piercing', notes: '150/600 ft.' },
      { name: 'Hunter’s Mark', time: 'Bonus action', hit: '', damage: '1d6', notes: '' },
      { name: '', time: 'Action', hit: '', damage: '', notes: '' },
    ],
    spells: "Cantrips: Druidcraft\n1st (2 slots): Hunter's Mark, Cure Wounds",
    heroic_inspiration: true,
  }

  it('asks the AI for actions, spells by level and inspiration', () => {
    const props = SHEET_SCHEMA.properties as Record<string, { type: string; description?: string }>
    expect(props.actions.type).toBe('array')
    expect(props.spells.description).toMatch(/one line per spell level/i)
    expect(props.heroic_inspiration.type).toBe('boolean')
    expect(props).not.toHaveProperty('attacks')
  })

  it('fills in actions, spells that link, and inspiration', () => {
    const r = sheetToCharacter(answer)
    expect(r.fields.actions).toEqual([
      { name: 'Longbow', time: 'Action', hit: '+5', damage: '1d8+3 piercing', notes: '150/600 ft.' },
      { name: 'Hunter’s Mark', time: 'Bonus action', hit: '', damage: '1d6', notes: '' },
    ])
    expect(r.fields.inspiration).toBe(true)
    const links = findSpells(String(r.fields.spells), [{ id: 'cure-wounds', name: 'Cure Wounds' }, { id: 'hunters-mark', name: "Hunter's Mark" }])
    expect(links.filter((p) => 'id' in p)).toHaveLength(2)
    expect(spellClasses(String(r.fields.class))).toEqual(['Ranger'])
  })
})
