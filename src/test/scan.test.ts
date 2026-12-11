import { describe, expect, it } from 'vitest'
import { SHEET_SCHEMA, parseJsonReply, sheetToCharacter } from '../bot/scan'
import { parseRoute, href } from '../router'

const answer = {
  is_character_sheet: true,
  name: 'Rhogar Ashscale',
  player: 'Sam',
  species: 'Dragonborn',
  lineage: 'Red',
  class: 'Paladin',
  subclass: 'Oath of Devotion',
  level: 3,
  background: 'Acolyte',
  alignment: 'Lawful Good',
  armor_class: 18,
  max_hp: 28,
  current_hp: 28,
  temp_hp: 0,
  hit_dice: '3d10',
  speed: '30 ft.',
  abilities: { str: 17, dex: 10, con: 13, int: 8, wis: 12, cha: 16 },
  saving_throws: ['Wisdom', 'Charisma', 'Luck'],
  skills: ['Athletics', 'Religion'],
  expertise: [],
  spellcasting_ability: 'Charisma',
  languages: 'Common, Draconic',
  proficiencies: 'All armor, shields, simple and martial weapons',
  features: 'Lay On Hands (15 HP)',
  attacks: 'Longsword +5, 1d8+3 slashing',
  spells: 'Bless, Cure Wounds; slots 3',
  inventory: [{ name: 'Longsword', qty: 1, note: '' }, { name: '', qty: 3, note: '' }],
  coins: { cp: 0, sp: 4, ep: 0, gp: 12, pp: 0 },
  notes: 'Wants to restore his clan’s honor.',
  unreadable: 'Copper coins smudged',
}

describe('scanning a character sheet', () => {
  it('turns the AI’s reading into a clean character', () => {
    const r = sheetToCharacter(answer)
    expect(r.name).toBe('Rhogar Ashscale')
    expect(r.fields).toMatchObject({ species: 'Dragonborn', class: 'Paladin', level: 3, ac: 18, maxHp: 28, hitDice: '3d10', spellAbility: 'Charisma' })
    expect(r.fields.hp).toBeUndefined() // full HP
    expect(r.fields.saves).toEqual(['Wisdom', 'Charisma']) // "Luck" isn't a save
    expect(r.fields.inventory).toEqual([{ name: 'Longsword', qty: 1, note: '' }])
    expect(String(r.fields.features)).toContain('Subclass: Oath of Devotion')
    expect(String(r.fields.features)).toContain('Longsword +5')
    expect(r.unreadable).toBe('Copper coins smudged')
  })

  it('keeps wounded HP and fills gaps with safe values', () => {
    const r = sheetToCharacter({ ...answer, current_hp: 9, abilities: { str: 0, dex: 3, con: 99, int: 10, wis: 10, cha: 10 }, level: 0, armor_class: 0 })
    expect(r.fields.hp).toBe(9)
    expect(r.fields.abilities).toEqual({ str: 10, dex: 3, con: 10, int: 10, wis: 10, cha: 10 })
    expect(r.fields.level).toBe(1)
    expect(r.fields.ac).toBeUndefined()
  })

  it('says so when the picture isn’t a character sheet', () => {
    expect(() => sheetToCharacter({ ...answer, is_character_sheet: false })).toThrow(/doesn’t look like a character sheet/)
  })

  it('finds the JSON in a chatty local-AI reply', () => {
    expect(parseJsonReply('<think>hmm</think>Here you go: {"name":"Bo"} hope that helps')).toEqual({ name: 'Bo' })
    expect(() => parseJsonReply('no idea')).toThrow()
  })

  it('asks for every field, with closed objects', () => {
    expect(SHEET_SCHEMA.required).toEqual(Object.keys(SHEET_SCHEMA.properties))
    expect(SHEET_SCHEMA.additionalProperties).toBe(false)
  })

  it('has its own page', () => {
    expect(parseRoute(href({ name: 'scan', cid: 'abc' }))).toEqual({ name: 'scan', cid: 'abc' })
  })
})
