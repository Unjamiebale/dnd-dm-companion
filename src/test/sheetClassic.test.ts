import { describe, expect, it } from 'vitest'
import { sheetToCharacter } from '../bot/scan'
import { type Gray, circleFilled, classicToAnswer, cutBox, findPage, joinWords, parseClassLevel, parseEquipment, rotateGray, straighten, tiltOf, tidyOcr, wordsToValues, type Word } from '../bot/sheet/classic'
import { CLASSIC_PAGES } from '../bot/sheet/classicLayout'

// What an app filled into the official fillable sheet (a made-up test character).
const FILLED = {
 "ClassLevel": "Fighter 1",
 "Background": "Soldier",
 "PlayerName": "Test Player",
 "CharacterName": "Test Character",
 "Race ": "Human",
 "Alignment": "Lawful Good",
 "XP": "0",
 "STR": "16",
 "ProfBonus": "+2",
 "AC": "16",
 "Initiative": "+2",
 "Speed": "30",
 "STRmod": "+3",
 "ST Strength": "+5",
 "DEX": "14",
 "Ideals": "Greater Good. Our lot is to lay down our lives in defense of others.",
 "Bonds": "I would still lay down my life for the people I served with.",
 "CON": "16",
 "HDTotal": "1",
 "CONmod": "+3",
 "HD": "1d10",
 "Flaws": "I made a terrible mistake in battle that cost many lives.",
 "INT": "10",
 "ST Dexterity": "+2",
 "ST Constitution": "+5",
 "ST Intelligence": "+0",
 "ST Wisdom": "+1",
 "ST Charisma": "-1",
 "Acrobatics": "+2",
 "Animal": "+1",
 "Athletics": "+5",
 "Wpn Name": "Longsword",
 "Wpn1 AtkBonus": "+5",
 "Wpn1 Damage": "1d8+3 slashing",
 "Insight": "+1",
 "Intimidation": "-1",
 "Wpn Name 2": "Shortbow",
 "Check Box 11": true,
 "Check Box 19": true,
 "INTmod": "+0",
 "WIS": "12",
 "Arcana": "+0",
 "WISmod": "+1",
 "CHA": "8",
 "Nature": "+0",
 "Performance": "-1",
 "Medicine": "+1",
 "Religion": "+0",
 "Check Box 26": true,
 "Check Box 34": true,
 "Check Box 40": true,
 "Persuasion": "-1",
 "HPMax": "12",
 "HPCurrent": "12",
 "HPTemp": "0",
 "SleightofHand": "+2",
 "CHamod": "-1",
 "Survival": "+1",
 "CP": "0",
 "ProficienciesLang": "Common, Dwarvish, All armor, shields, simple weapons, martial weapons",
 "SP": "0",
 "EP": "0",
 "GP": "15",
 "PP": "0",
 "Equipment": "Chain mail, shield, longsword, shortbow, quiver of 20 arrows",
 "Features and Traits": "Fighting Style: Defense, Second Wind",
 "Age": "25",
 "Height": "6'2\"",
 "Weight": "220 lbs",
 "Eyes": "Brown",
 "Skin": "Tan",
 "Hair": "Black",
 "Allies": "The Iron Legion",
 "FactionName": "Order of the Gauntlet",
 "Backstory": "Former soldier seeking redemption",
 "Treasure": "A broken sword from my first battle"
}

describe('reading the official sheet offline', () => {
  it('reads every part of a filled-in PDF', () => {
    const r = sheetToCharacter(classicToAnswer(FILLED))
    expect(r.name).toBe('Test Character')
    expect(r.fields).toMatchObject({
      player: 'Test Player',
      species: 'Human',
      class: 'Fighter',
      level: 1,
      background: 'Soldier',
      alignment: 'Lawful Good',
      ac: 16,
      maxHp: 12,
      hitDice: '1d10',
      speed: '30 ft.',
      abilities: { str: 16, dex: 14, con: 16, int: 10, wis: 12, cha: 8 },
      languages: 'Common, Dwarvish',
      coins: { cp: 0, sp: 0, ep: 0, gp: 15, pp: 0 },
    })
    expect(r.fields.hp).toBeUndefined() // full
    expect(r.fields.saves).toEqual(['Strength', 'Constitution'])
    expect(r.fields.skills).toEqual(['Athletics', 'Perception', 'Survival'])
    expect(r.fields.proficiencies).toBe('All armor, shields, simple weapons, martial weapons')
    expect(r.fields.actions).toEqual([
      { name: 'Longsword', time: 'Action', hit: '+5', damage: '1d8+3 slashing', notes: '' },
      { name: 'Shortbow', time: 'Action', hit: '', damage: '', notes: '' },
    ])
    expect((r.fields.inventory as { name: string }[]).map((i) => i.name)).toEqual(['Chain mail', 'shield', 'longsword', 'shortbow', 'quiver of 20 arrows'])
    expect(String(r.fields.features)).toContain('Second Wind')
    const notes = String(r.fields.notes)
    for (const bit of ['Ideals: Greater Good', 'Flaws:', 'Appearance: Age 25', 'Backstory: Former soldier', 'Order of the Gauntlet', 'Treasure: A broken sword']) expect(notes).toContain(bit)
    expect(r.unreadable).toBe('')
  })

  it('reads the spells page by level', () => {
    // On the official form 1014 and 1016 are the first cantrip lines; 1015 starts the 1st-level list.
    const a = classicToAnswer({ ...FILLED, 'SpellcastingAbility 2': 'INT', 'Spells 1014': 'Fire Bolt', 'Spells 1016': 'Light', 'SlotsTotal 19': '2', 'Spells 1015': 'Magic Missile', 'Spells 1023': 'Shield', 'Spells 1048': 'Fireball' })
    expect(a.spellcasting_ability).toBe('Intelligence')
    expect(String(a.spells).split('\n')[0]).toBe('Cantrips: Fire Bolt, Light')
    expect(String(a.spells)).toMatch(/^1st \(2 slots\): Magic Missile, Shield$/m)
    expect(String(a.spells)).toMatch(/^3rd: Fireball$/m)
  })

  it('sorts out ability boxes written the other way round, and guesses proficiency from bonuses', () => {
    const a = classicToAnswer(
      { CharacterName: 'Pip', ClassLevel: 'Rogue 5', STR: '-1', STRmod: '8', DEX: '+4', DEXmod: '18', Stealth: '+10', Acrobatics: '+7', History: '+0', 'ST Dexterity': '+7' },
      { circlesKnown: false },
    )
    expect(a.abilities).toMatchObject({ str: 8, dex: 18 })
    expect(a.skills).toEqual(['Acrobatics', 'Stealth'])
    expect(a.expertise).toEqual(['Stealth'])
    expect(a.saving_throws).toEqual(['Dexterity'])
  })

  it('understands class and level lines', () => {
    expect(parseClassLevel('Fighter 3 / Wizard 2')).toEqual({ class: 'Fighter/Wizard', subclass: '', level: 5 })
    expect(parseClassLevel('Paladin (Oath of Devotion) 3')).toEqual({ class: 'Paladin', subclass: 'Oath of Devotion', level: 3 })
    expect(parseClassLevel('Level 4 Champion Fighter')).toEqual({ class: 'Fighter', subclass: 'Champion', level: 4 })
  })

  it('understands equipment lists', () => {
    expect(parseEquipment('2 Daggers\nRations x10\nRope (50 ft)')).toEqual([
      { name: 'Daggers', qty: 2, note: '' },
      { name: 'Rations', qty: 10, note: '' },
      { name: 'Rope', qty: 1, note: '50 ft' },
    ])
  })

  it('lines up a turned, scaled picture by its printed labels', () => {
    const page = CLASSIC_PAGES[0]
    const a = (4 * Math.PI) / 180
    const k = 2.1
    const to = (x: number, y: number) => [k * (Math.cos(a) * x - Math.sin(a) * y) + 60, k * (Math.sin(a) * x + Math.cos(a) * y) + 35]
    const word = (text: string, x0: number, y0: number, x1: number, y1: number): Word => {
      const [p, q] = to(x0, y0)
      const [r, s] = to(x1, y1)
      return { text, x0: Math.min(p, r), y0: Math.min(q, s), x1: Math.max(p, r), y1: Math.max(q, s) }
    }
    const labels = page.words.map(([t, ...b]) => word(t, ...b))
    // A few misread labels shouldn't throw it off.
    labels[3] = { ...labels[3], x0: 900, x1: 950 }
    const box = (name: string) => page.fields.find((f) => f[0] === name)!
    const at = (name: string, text: string) => {
      const [, , x0, y0, x1, y1] = box(name)
      const cx = (x0 + x1) / 2
      const cy = (y0 + y1) / 2
      return word(text, cx - 3, cy - 3, cx + 3, cy + 3)
    }
    const found = findPage([...labels, at('CharacterName', 'Bree'), at('AC', '15')])!
    expect(found.page).toBe(0)
    expect(found.inliers).toBeGreaterThan(30)
    const values = wordsToValues([at('CharacterName', 'Bree'), at('AC', '15'), at('HPMax', '22')], 0, found.h)
    expect(values).toEqual({ CharacterName: 'Bree', AC: '15', HPMax: '22' })
  })

  it('tidies OCR slips', () => {
    expect(tidyOcr('| would still lay down\nmy life for the people | served with.', 'block')).toBe('I would still lay down my life for the people I served with.')
    expect(tidyOcr('Chain mail,\nshield', 'block')).toBe('Chain mail, shield')
    expect(tidyOcr(' — ', 'line')).toBe('')
    expect(tidyOcr('−1', 'number')).toBe('-1')
    expect(tidyOcr('l', 'number')).toBe('')
  })

  it('straightens tilted text back into lines', () => {
    const a = 0.1
    const at = (text: string, x: number, y: number): Word => {
      const cx = x * Math.cos(a) - y * Math.sin(a)
      const cy = x * Math.sin(a) + y * Math.cos(a)
      return { text, x0: cx - 20, y0: cy - 6, x1: cx + 20, y1: cy + 6 }
    }
    const words = [at('Fighter', 100, 100), at('3', 300, 100), at('Human', 100, 160), at('Soldier', 300, 160)]
    expect(tiltOf([{ x0: 0, y0: 0, x1: 200, y1: 200 * Math.tan(a) }])).toBeCloseTo(a)
    expect(joinWords(straighten(words, a))).toBe('Fighter 3\nHuman Soldier')
  })

  it('cuts boxes out of a picture and sees filled circles', () => {
    // A white page with a filled circle at (50,50) and an empty ring at (50,80), 2 pixels a point.
    const img: Gray = { data: new Uint8Array(200 * 200).fill(255), w: 200, h: 200 }
    for (let y = 0; y < 200; y++) {
      for (let x = 0; x < 200; x++) {
        if (Math.hypot(x - 100, y - 100) < 6) img.data[y * 200 + x] = 20
        const d = Math.hypot(x - 100, y - 160)
        if (d > 5 && d < 7) img.data[y * 200 + x] = 20
      }
    }
    const h = [2, 0, 0, 0, 2, 0, 0, 0, 1]
    expect(circleFilled(img, h, [47, 47, 53, 53])).toBe(true)
    expect(circleFilled(img, h, [47, 77, 53, 83])).toBe(false)
    const cut = cutBox(img, h, [45, 45, 55, 55], 4, 0)
    expect(cut.w).toBe(40)
    expect(cut.data[20 * 40 + 20]).toBeLessThan(60)
    const turned = rotateGray(img, 0.2)
    expect(turned.w).toBeGreaterThan(200)
  })
})
