import { describe, expect, it } from 'vitest'
import { findSpells, spellClasses } from '../tools/spells'
import { speakable, speechChunks } from '../tools/speech'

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
