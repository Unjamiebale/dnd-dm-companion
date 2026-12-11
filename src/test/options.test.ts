import { describe, expect, it } from 'vitest'
import { STANDARD_ARRAY, assignScores, derivedFields, findClass, findSpecies, optionInfo, suggestedMaxHp } from '../data/options'
import { KIND_DEFS } from '../data/schema'
import { generateCharacter, npcFields } from '../tools/charGen'
import { makeName } from '../tools/names'
import { appendText, speakable } from '../tools/speech'

/** Repeatable dice for tests. */
function seeded(seed = 7) {
  let s = seed
  return (sides: number) => {
    // mulberry32
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * sides) + 1
  }
}

describe('character options', () => {
  it('has the SRD species, Dragonborn included, and all 12 classes', () => {
    const species = KIND_DEFS.character.fields.find((f) => f.key === 'species')
    expect(species?.type).toBe('choice')
    expect(findSpecies('dragonborn')?.lineages?.options).toContain('Red')
    expect(findClass('Wizard')?.die).toBe(6)
    const cls = KIND_DEFS.character.fields.find((f) => f.key === 'class')
    expect(cls && cls.type === 'choice' && Array.isArray(cls.options) ? cls.options.length : 0).toBe(12)
  })

  it('puts the standard array where the class needs it, plus the background bonus', () => {
    const a = assignScores(STANDARD_ARRAY, findClass('Fighter'), undefined)
    expect(a).toEqual({ str: 15, con: 14, dex: 13, wis: 12, cha: 10, int: 8 })
    // Soldier raises Str, Dex or Con: +2 to Strength, +1 to Constitution for a fighter.
    const b = assignScores(STANDARD_ARRAY, findClass('Fighter'), { name: 'Soldier', blurb: '', abilities: ['Strength', 'Dexterity', 'Constitution'], skills: [], tool: '', feat: '' })
    expect(b.str).toBe(17)
    expect(b.con).toBe(15)
  })

  it('works out HP with Con and Dwarven Toughness', () => {
    const a = { str: 10, dex: 10, con: 14, int: 10, wis: 10, cha: 10 }
    expect(suggestedMaxHp(findClass('Fighter')!, 1, a)).toBe(12)
    expect(suggestedMaxHp(findClass('Fighter')!, 3, a)).toBe(12 + 2 * 8)
    expect(suggestedMaxHp(findClass('Fighter')!, 3, a, findSpecies('Dwarf'))).toBe(28 + 3)
  })

  it('fills in the sheet from species, class and background', () => {
    const f = derivedFields({ species: 'Dragonborn', lineage: 'Red', class: 'Rogue', background: 'Criminal', level: 5, abilities: { str: 8, dex: 16, con: 14, int: 12, wis: 10, cha: 13 } })
    expect(f.speed).toBe('30 ft.')
    expect(f.hitDice).toBe('5d8')
    expect(f.saves).toEqual(['Dexterity', 'Intelligence'])
    expect(f.skills).toEqual(['Sleight of Hand', 'Stealth'])
    expect(f.initBonus).toBe(3) // Alert feat: proficiency bonus at level 5
    expect(f.ac).toBe(14)
    expect(f.languages).toBe('Common, Draconic')
    expect(String(f.features)).toContain('Breath Weapon and resistance: Fire')
    expect(String(f.proficiencies)).toContain('Thieves’ Tools')
  })

  it('describes options for the pickers', () => {
    expect(optionInfo('class', 'Barbarian')).toContain('d12')
    expect(optionInfo('species', 'Goliath')).toContain('35 ft.')
    expect(optionInfo('class', 'Artificer')).toBeNull()
  })
})

describe('character generator', () => {
  it('makes a complete character of the chosen species and class', () => {
    const c = generateCharacter({ level: 3, species: 'Dragonborn', cls: 'Paladin', scores: 'standard' }, seeded())
    expect(c.fields.species).toBe('Dragonborn')
    expect(c.fields.class).toBe('Paladin')
    expect(c.lineage).not.toBe('')
    expect(c.fields.hitDice).toBe('3d10')
    expect((c.fields.skills as string[]).length).toBe(4)
    expect(new Set(c.fields.skills as string[]).size).toBe(4)
    expect(c.name.length).toBeGreaterThan(2)
    expect(String(c.fields.notes)).toContain('Trait:')
    expect(npcFields(c).race).toBe('Dragonborn')
  })

  it('picks at random when asked for any', () => {
    const seen = new Set<string>()
    const rng = seeded(3)
    for (let i = 0; i < 40; i++) seen.add(String(generateCharacter({ level: 1, species: '', cls: '', scores: 'rolled' }, rng).fields.class))
    expect(seen.size).toBeGreaterThan(5)
  })

  it('has Dragonborn and Goliath name styles', () => {
    expect(makeName('draconic', seeded())).toMatch(/^[A-Z]\w+ [A-Z]\w+$/)
    expect(makeName('giant', seeded())).toMatch(/^[A-Z]\w+ [A-Z]\w+$/)
  })
})

describe('speech helpers', () => {
  it('strips markdown before reading aloud', () => {
    expect(speakable('**Roll** a [d20](x) for the *goblin*!')).toBe('Roll a d 20 for the goblin!')
  })
  it('adds dictated words after what was typed', () => {
    expect(appendText('', 'hello')).toBe('hello')
    expect(appendText('I attack ', 'the goblin')).toBe('I attack the goblin')
  })
})
