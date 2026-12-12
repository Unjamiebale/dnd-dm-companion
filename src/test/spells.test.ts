import { describe, expect, it } from 'vitest'
import { addSpellToText, findSpells, hasSpell, spellClasses } from '../tools/spells'
import { softVoice, speakable, speechChunks } from '../tools/speech'

const SPELLS = [
  { id: 'light', name: 'Light' },
  { id: 'fire-bolt', name: 'Fire Bolt' },
  { id: 'cure-wounds', name: 'Cure Wounds' },
  { id: 'mage-hand', name: 'Mage Hand' },
  { id: 'hunters-mark', name: "Hunter's Mark" },
]

describe('spells on the character sheet', () => {
  it('finds the spellcasting classes in a class field, including multiclass', () => {
    expect(spellClasses('Wizard')).toEqual(['Wizard'])
    expect(spellClasses('Rogue 3 / cleric 2')).toEqual(['Cleric'])
    expect(spellClasses('Fighter')).toEqual([])
    expect(spellClasses('Bard/Warlock')).toEqual(['Bard', 'Warlock'])
  })

  it('links whole spell names in any case, longest first, and keeps the rest of the text', () => {
    const parts = findSpells('Cantrips: fire bolt, Mage Hand, Light\n1st (2 slots): Cure Wounds, Hunter’s Mark? no, Hunter\'s Mark', SPELLS)
    const links = parts.filter((p) => 'id' in p).map((p) => (p as { id: string }).id)
    expect(links).toEqual(['fire-bolt', 'mage-hand', 'light', 'cure-wounds', 'hunters-mark'])
    expect(parts.map((p) => p.text).join('')).toContain('1st (2 slots): ')
    // "Light" inside another word is not a spell.
    expect(findSpells('Lightning and daylight', SPELLS).some((p) => 'id' in p)).toBe(false)
  })
})

describe('add a spell to a character', () => {
  const sheet = 'Cantrips: Fire Bolt\n1st (2 slots): Magic Missile\n3rd: Fireball'
  it('adds to the line for its level', () => {
    expect(addSpellToText(sheet, 'Shield', 1)).toBe('Cantrips: Fire Bolt\n1st (2 slots): Magic Missile, Shield\n3rd: Fireball')
    expect(addSpellToText(sheet, 'Light', 0)).toBe('Cantrips: Fire Bolt, Light\n1st (2 slots): Magic Missile\n3rd: Fireball')
    expect(addSpellToText('Level 1:', 'Shield', 1)).toBe('Level 1: Shield')
  })
  it('makes a new line in level order when there is none', () => {
    expect(addSpellToText(sheet, 'Misty Step', 2)).toBe('Cantrips: Fire Bolt\n1st (2 slots): Magic Missile\n2nd: Misty Step\n3rd: Fireball')
    expect(addSpellToText('1st: Shield', 'Light', 0)).toBe('Cantrips: Light\n1st: Shield')
    expect(addSpellToText('', 'Light', 0)).toBe('Cantrips: Light')
    expect(addSpellToText('Slots: 2', 'Wish', 9)).toBe('Slots: 2\n9th: Wish')
  })
  it('never adds a spell twice', () => {
    expect(hasSpell(sheet, 'magic missile')).toBe(true)
    expect(addSpellToText(sheet, 'Magic Missile', 1)).toBe(sheet)
  })
})

describe('read aloud', () => {
  it('reads long text in sentence-sized pieces without losing words', () => {
    const text = speakable('**The bell rings.** ' + 'The water is cold and dark. '.repeat(20) + 'Roll a d20!')
    const parts = speechChunks(text)
    expect(parts.length).toBeGreaterThan(1)
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(220)
    expect(parts.join(' ').replace(/\s+/g, ' ')).toBe(text)
    expect(parts[parts.length - 1]).toMatch(/d 20!$/)
    expect(speechChunks('Short.')).toEqual(['Short.'])
  })
})

describe('soft voice', () => {
  const v = (name: string, lang = 'en-GB', localService = true) => ({ name, lang, localService, voiceURI: name, default: false }) as SpeechSynthesisVoice
  it('picks a gentle female voice for the language, enhanced and on-phone first', () => {
    const voices = [v('Daniel'), v('Arthur'), v('Samantha', 'en-US'), v('Serena'), v('Stephanie (Enhanced)'), v('Amélie', 'fr-CA')]
    expect(softVoice(voices, 'en-GB')?.name).toBe('Stephanie (Enhanced)')
    expect(softVoice([v('Daniel'), v('Samantha', 'en-US')], 'en-GB')?.name).toBe('Samantha')
    expect(softVoice([v('Google UK English Female', 'en-GB', false), v('Daniel')], 'en-GB')?.name).toBe('Google UK English Female')
    expect(softVoice([v('Daniel'), v('Arthur')], 'en-GB')).toBeUndefined()
  })
})
