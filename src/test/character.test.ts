import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import * as R from '../data/character'
import { makeBackup, parseBackup } from '../data/backup'
import { closeDb } from '../data/db'
import * as store from '../data/store'
import type { Entity } from '../data/types'
import { EMPTY_COMBAT, combatStore, damage } from '../tools/combat'
import { addParty, characterChanges, characterToCombatant, saveCharacter, syncCharacters } from '../tools/party'

const pc = (fields: Entity['fields'], name = 'Ana'): Entity => ({
  id: name.toLowerCase(),
  campaignId: 'c1',
  kind: 'character',
  name,
  fields,
  createdAt: 0,
  updatedAt: 0,
})

// A level 5 rogue: Dex 16, Wis 14, Int 12.
const rogue = pc({
  level: 5,
  abilities: { str: 8, dex: 16, con: 12, int: 12, wis: 14, cha: 10 },
  saves: ['Dexterity', 'Intelligence'],
  skills: ['Perception', 'Stealth', 'Insight'],
  expertise: ['Stealth'],
  initBonus: 2,
  ac: 15,
  maxHp: 33,
  hp: 20,
  tempHp: 4,
})

describe('character rules', () => {
  it('works out the proficiency bonus from level', () => {
    expect([1, 4, 5, 8, 9, 13, 17, 20].map(R.proficiencyBonus)).toEqual([2, 2, 3, 3, 4, 5, 6, 6])
    expect(R.level(pc({}))).toBe(1)
    expect(R.level(pc({ level: 99 }))).toBe(20)
  })

  it('adds proficiency and expertise to skills and saves', () => {
    expect(R.skillBonus(rogue, 'Stealth')).toBe(3 + 6) // expertise: double +3
    expect(R.skillBonus(rogue, 'Perception')).toBe(2 + 3)
    expect(R.skillBonus(rogue, 'Athletics')).toBe(-1)
    expect(R.saveBonus(rogue, 'Dexterity')).toBe(6)
    expect(R.saveBonus(rogue, 'Wisdom')).toBe(2)
    expect(R.passive(rogue, 'Perception')).toBe(15)
    expect(R.initiativeBonus(rogue)).toBe(5)
  })

  it('works out spell save DC and attack', () => {
    expect(R.spellcasting(rogue)).toBeNull()
    const cleric = pc({ level: 3, spellAbility: 'Wisdom', abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 16, cha: 10 } })
    expect(R.spellcasting(cleric)).toEqual({ ability: 'Wisdom', dc: 13, attack: 5 })
  })

  it('applies damage to temporary HP first and heals up to the maximum', () => {
    const h = R.hpOf(rogue)
    expect(R.damaged(h, 6)).toEqual({ hp: 18, max: 33, temp: 0 })
    expect(R.damaged(h, 100).hp).toBe(0)
    expect(R.healed(h, 100).hp).toBe(33)
    expect(R.withTemp(h, 2).temp).toBe(4)
    expect(R.withTemp(h, 9).temp).toBe(9)
    // Unset current HP means full.
    expect(R.hpOf(pc({ maxHp: 12 })).hp).toBe(12)
  })

  it('takes a long rest', () => {
    const f = R.longRestFields(pc({ maxHp: 30, hp: 3, tempHp: 5, exhaustion: 2 }))
    expect(f).toMatchObject({ hp: 30, tempHp: 0, exhaustion: 1 })
  })

  it('adds up coins in gold', () => {
    expect(R.totalGp({ pp: 1, gp: 2, ep: 2, sp: 5, cp: 30 })).toBe(10 + 2 + 1 + 0.5 + 0.3)
  })
})

describe('character backups', () => {
  it('keeps the new field types and drops bad values', () => {
    const json = JSON.stringify({
      app: 'dnd-dm-companion',
      version: 1,
      campaigns: [{ id: 'c1', name: 'A' }],
      entities: [
        {
          id: 'p1',
          campaignId: 'c1',
          kind: 'character',
          name: 'Ana',
          fields: {
            skills: ['Stealth', 'Flying', 3],
            inventory: [{ name: 'Rope', qty: 2 }, { name: 'Torch', qty: -4, note: 'wet' }, 'junk'],
            coins: { gp: 12, sp: 'lots' },
            conditions: ['Prone', 'Sleepy'],
          },
        },
      ],
    })
    const f = parseBackup(json).entities[0].fields
    expect(f.skills).toEqual(['Stealth'])
    expect(f.inventory).toEqual([
      { name: 'Rope', qty: 2, note: '' },
      { name: 'Torch', qty: 0, note: 'wet' },
    ])
    expect(f.coins).toEqual({ cp: 0, sp: 0, ep: 0, gp: 12, pp: 0 })
    expect(f.conditions).toEqual(['Prone'])
    const again = parseBackup(JSON.stringify(makeBackup(parseBackup(json).campaigns, parseBackup(json).entities)))
    expect(again.entities[0].fields).toEqual(f)
  })
})

describe('party and combat', () => {
  beforeEach(async () => {
    await closeDb()
    await new Promise((resolve, reject) => {
      const req = indexedDB.deleteDatabase('dm-companion')
      req.onsuccess = resolve
      req.onerror = reject
    })
    await store.load()
    combatStore.set(EMPTY_COMBAT)
  })

  it('turns a character into a linked player combatant', () => {
    expect(characterToCombatant(rogue)).toMatchObject({
      name: 'Ana', player: true, initMod: 5, hp: 20, maxHp: 33, temp: 4, ac: 15, pc: { campaignId: 'c1', id: 'ana' },
    })
  })

  it('saves damage from the tracker back to the sheet, and sheet changes to the tracker', async () => {
    const c = await store.saveCampaign({ name: 'A', description: '' })
    const ana = await store.saveEntity({ campaignId: c.id, kind: 'character', name: 'Ana', fields: { maxHp: 20 } })
    await store.saveEntity({ campaignId: c.id, kind: 'character', name: 'Bo', fields: { maxHp: 9 } })

    expect(addParty(c.id, { open: false })).toBe(2)
    expect(addParty(c.id, { open: false })).toBe(0) // already in
    const x = combatStore.get().combatants.find((y) => y.name === 'Ana')!
    expect(characterChanges(combatStore.get(), store.getState().entities)).toEqual([])

    combatStore.set(damage(combatStore.get(), x.id, 7))
    await syncCharacters(combatStore.get())
    const saved = store.getState().entities.find((e) => e.id === ana.id)!
    expect(R.hpOf(saved).hp).toBe(13)

    await saveCharacter(saved, { ...saved.fields, hp: 20, conditions: ['Prone'] })
    expect(combatStore.get().combatants.find((y) => y.name === 'Ana')).toMatchObject({ hp: 20, conditions: ['Prone'] })
  })
})
