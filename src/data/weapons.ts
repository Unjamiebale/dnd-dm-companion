import type { Abilities, CharAction, FieldValue } from './types'

/** SRD 5.2 weapons (CC-BY-4.0), for filling in a character's attacks quickly. */
export interface Weapon {
  name: string
  /** Damage dice, e.g. "1d8"; Blowgun and Unarmed Strike do a flat 1. */
  dice: string
  type: 'bludgeoning' | 'piercing' | 'slashing'
  /** Dexterity, Strength, or whichever is higher. */
  uses: 'str' | 'dex' | 'finesse'
  range?: string
  versatile?: string
}

const w = (name: string, dice: string, type: Weapon['type'], uses: Weapon['uses'], extra: Partial<Weapon> = {}): Weapon => ({ name, dice, type, uses, ...extra })

export const WEAPONS: Weapon[] = [
  w('Unarmed Strike', '1', 'bludgeoning', 'str'),
  w('Club', '1d4', 'bludgeoning', 'str'),
  w('Dagger', '1d4', 'piercing', 'finesse', { range: 'thrown 20/60 ft.' }),
  w('Greatclub', '1d8', 'bludgeoning', 'str'),
  w('Handaxe', '1d6', 'slashing', 'str', { range: 'thrown 20/60 ft.' }),
  w('Javelin', '1d6', 'piercing', 'str', { range: 'thrown 30/120 ft.' }),
  w('Light Hammer', '1d4', 'bludgeoning', 'str', { range: 'thrown 20/60 ft.' }),
  w('Mace', '1d6', 'bludgeoning', 'str'),
  w('Quarterstaff', '1d6', 'bludgeoning', 'str', { versatile: '1d8' }),
  w('Sickle', '1d4', 'slashing', 'str'),
  w('Spear', '1d6', 'piercing', 'str', { range: 'thrown 20/60 ft.', versatile: '1d8' }),
  w('Dart', '1d4', 'piercing', 'finesse', { range: 'thrown 20/60 ft.' }),
  w('Light Crossbow', '1d8', 'piercing', 'dex', { range: '80/320 ft.' }),
  w('Shortbow', '1d6', 'piercing', 'dex', { range: '80/320 ft.' }),
  w('Sling', '1d4', 'bludgeoning', 'dex', { range: '30/120 ft.' }),
  w('Battleaxe', '1d8', 'slashing', 'str', { versatile: '1d10' }),
  w('Flail', '1d8', 'bludgeoning', 'str'),
  w('Glaive', '1d10', 'slashing', 'str', { range: 'reach' }),
  w('Greataxe', '1d12', 'slashing', 'str'),
  w('Greatsword', '2d6', 'slashing', 'str'),
  w('Halberd', '1d10', 'slashing', 'str', { range: 'reach' }),
  w('Lance', '1d10', 'piercing', 'str', { range: 'reach' }),
  w('Longsword', '1d8', 'slashing', 'str', { versatile: '1d10' }),
  w('Maul', '2d6', 'bludgeoning', 'str'),
  w('Morningstar', '1d8', 'piercing', 'str'),
  w('Pike', '1d10', 'piercing', 'str', { range: 'reach' }),
  w('Rapier', '1d8', 'piercing', 'finesse'),
  w('Scimitar', '1d6', 'slashing', 'finesse'),
  w('Shortsword', '1d6', 'piercing', 'finesse'),
  w('Trident', '1d8', 'piercing', 'str', { range: 'thrown 20/60 ft.', versatile: '1d10' }),
  w('Warhammer', '1d8', 'bludgeoning', 'str', { versatile: '1d10' }),
  w('War Pick', '1d8', 'piercing', 'str', { versatile: '1d10' }),
  w('Whip', '1d4', 'slashing', 'finesse', { range: 'reach' }),
  w('Blowgun', '1', 'piercing', 'dex', { range: '25/100 ft.' }),
  w('Hand Crossbow', '1d6', 'piercing', 'dex', { range: '30/120 ft.' }),
  w('Heavy Crossbow', '1d10', 'piercing', 'dex', { range: '100/400 ft.' }),
  w('Longbow', '1d8', 'piercing', 'dex', { range: '150/600 ft.' }),
  w('Musket', '1d12', 'piercing', 'dex', { range: '40/120 ft.' }),
  w('Pistol', '1d10', 'piercing', 'dex', { range: '30/90 ft.' }),
]

const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`)
const mod = (score: number) => Math.floor((score - 10) / 2)

/**
 * An attack with a weapon for a character with these fields (scores and level), assuming they are
 * proficient with it: to hit = proficiency + Str or Dex, damage = dice + the same modifier.
 */
export function weaponAction(weapon: Weapon, fields: Record<string, FieldValue | undefined>): CharAction {
  const a = (fields.abilities && typeof fields.abilities === 'object' && !Array.isArray(fields.abilities) ? fields.abilities : {}) as Partial<Abilities>
  const str = mod(typeof a.str === 'number' ? a.str : 10)
  const dex = mod(typeof a.dex === 'number' ? a.dex : 10)
  const lvl = typeof fields.level === 'number' ? Math.min(20, Math.max(1, fields.level)) : 1
  const prof = Math.ceil(lvl / 4) + 1
  const m = weapon.uses === 'dex' ? dex : weapon.uses === 'finesse' ? Math.max(str, dex) : str
  const dice = weapon.dice === '1' ? String(Math.max(1, 1 + m)) : `${weapon.dice}${m ? signed(m) : ''}`
  const notes = [weapon.range, weapon.versatile && `two hands: ${weapon.versatile}${m ? signed(m) : ''}`].filter(Boolean).join('; ')
  return { name: weapon.name, time: 'Action', hit: signed(prof + m), damage: `${dice} ${weapon.type}`, notes }
}
