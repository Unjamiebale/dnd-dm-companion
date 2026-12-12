import type { Abilities, CharAction, Coins, Entity, InventoryItem } from './types'

/** Character sheet rules (SRD 5.2). Pure functions over a character entity's fields. */

export const ABILITY_NAMES = ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma'] as const
export type AbilityName = (typeof ABILITY_NAMES)[number]
const ABILITY_KEY: Record<AbilityName, keyof Abilities> = {
  Strength: 'str',
  Dexterity: 'dex',
  Constitution: 'con',
  Intelligence: 'int',
  Wisdom: 'wis',
  Charisma: 'cha',
}

export const SKILLS: { name: string; ability: AbilityName }[] = [
  { name: 'Acrobatics', ability: 'Dexterity' },
  { name: 'Animal Handling', ability: 'Wisdom' },
  { name: 'Arcana', ability: 'Intelligence' },
  { name: 'Athletics', ability: 'Strength' },
  { name: 'Deception', ability: 'Charisma' },
  { name: 'History', ability: 'Intelligence' },
  { name: 'Insight', ability: 'Wisdom' },
  { name: 'Intimidation', ability: 'Charisma' },
  { name: 'Investigation', ability: 'Intelligence' },
  { name: 'Medicine', ability: 'Wisdom' },
  { name: 'Nature', ability: 'Intelligence' },
  { name: 'Perception', ability: 'Wisdom' },
  { name: 'Performance', ability: 'Charisma' },
  { name: 'Persuasion', ability: 'Charisma' },
  { name: 'Religion', ability: 'Intelligence' },
  { name: 'Sleight of Hand', ability: 'Dexterity' },
  { name: 'Stealth', ability: 'Dexterity' },
  { name: 'Survival', ability: 'Wisdom' },
]

export const COIN_KINDS = ['pp', 'gp', 'ep', 'sp', 'cp'] as const
/** Value of each coin in copper pieces. */
const COPPER: Record<keyof Coins, number> = { cp: 1, sp: 10, ep: 50, gp: 100, pp: 1000 }

const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback)
const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
export const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`)
export const modOf = (score: number) => Math.floor((score - 10) / 2)

export function level(e: Entity): number {
  return Math.min(20, Math.max(1, Math.trunc(num(e.fields.level, 1))))
}

/** +2 at levels 1–4, +3 at 5–8, … +6 at 17–20. */
export function proficiencyBonus(lvl: number): number {
  return Math.ceil(Math.min(20, Math.max(1, lvl)) / 4) + 1
}

export function scores(e: Entity): Abilities {
  const a = e.fields.abilities
  const raw = a && typeof a === 'object' && !Array.isArray(a) ? (a as Partial<Abilities>) : {}
  return {
    str: num(raw.str, 10),
    dex: num(raw.dex, 10),
    con: num(raw.con, 10),
    int: num(raw.int, 10),
    wis: num(raw.wis, 10),
    cha: num(raw.cha, 10),
  }
}

export function abilityMod(e: Entity, ability: AbilityName): number {
  return modOf(scores(e)[ABILITY_KEY[ability]])
}

export const isSaveProficient = (e: Entity, ability: AbilityName) => list(e.fields.saves).includes(ability)

export function saveBonus(e: Entity, ability: AbilityName): number {
  return abilityMod(e, ability) + (isSaveProficient(e, ability) ? proficiencyBonus(level(e)) : 0)
}

/** 0 = untrained, 1 = proficient, 2 = expertise (double proficiency). */
export function skillTraining(e: Entity, skill: string): 0 | 1 | 2 {
  if (list(e.fields.expertise).includes(skill)) return 2
  return list(e.fields.skills).includes(skill) ? 1 : 0
}

export function skillBonus(e: Entity, skill: string): number {
  const s = SKILLS.find((x) => x.name === skill)
  if (!s) return 0
  return abilityMod(e, s.ability) + skillTraining(e, skill) * proficiencyBonus(level(e))
}

export const passive = (e: Entity, skill: string) => 10 + skillBonus(e, skill)

export function initiativeBonus(e: Entity): number {
  return abilityMod(e, 'Dexterity') + Math.trunc(num(e.fields.initBonus, 0))
}

/** Spell save DC and spell attack bonus, or null for a character who doesn't cast. */
export function spellcasting(e: Entity): { ability: AbilityName; dc: number; attack: number } | null {
  const ability = ABILITY_NAMES.find((a) => a === e.fields.spellAbility)
  if (!ability) return null
  const attack = abilityMod(e, ability) + proficiencyBonus(level(e))
  return { ability, dc: 8 + attack, attack }
}

export interface Hp {
  hp: number | null
  max: number | null
  temp: number
}

export function hpOf(e: Entity): Hp {
  const max = typeof e.fields.maxHp === 'number' ? e.fields.maxHp : null
  const hp = typeof e.fields.hp === 'number' ? e.fields.hp : max
  return { hp, max, temp: Math.max(0, num(e.fields.tempHp, 0)) }
}

/** Damage takes temporary HP first, and HP never drop below 0. */
export function damaged(h: Hp, amount: number): Hp {
  if (amount <= 0) return h
  const fromTemp = Math.min(h.temp, amount)
  return { ...h, temp: h.temp - fromTemp, hp: h.hp === null ? null : Math.max(0, h.hp - (amount - fromTemp)) }
}

export function healed(h: Hp, amount: number): Hp {
  if (amount <= 0 || h.hp === null) return h
  return { ...h, hp: h.max === null ? h.hp + amount : Math.min(h.max, h.hp + amount) }
}

/** Temporary HP don't stack: the higher amount wins. */
export const withTemp = (h: Hp, amount: number): Hp => ({ ...h, temp: Math.max(h.temp, Math.max(0, amount)) })

export const hpFields = (h: Hp) => ({ hp: h.hp, tempHp: h.temp })

/** A Long Rest: full HP, temporary HP gone, one level of Exhaustion removed, spell slots and Hit Dice back. */
export function longRestFields(e: Entity): Entity['fields'] {
  const { max, hp } = hpOf(e)
  return {
    ...e.fields,
    hp: max ?? hp,
    tempHp: 0,
    exhaustion: Math.max(0, Math.trunc(num(e.fields.exhaustion, 0)) - 1),
    slotsUsed: [],
    hitDiceUsed: 0,
  }
}

export const coins = (e: Entity): Coins => coinsOf(e.fields.coins)

/** Read a coins value, treating anything missing as 0. */
export function coinsOf(c: unknown): Coins {
  const raw = c && typeof c === 'object' && !Array.isArray(c) ? (c as Partial<Coins>) : {}
  return { cp: num(raw.cp, 0), sp: num(raw.sp, 0), ep: num(raw.ep, 0), gp: num(raw.gp, 0), pp: num(raw.pp, 0) }
}

/** Total wealth in gold pieces (fractions kept). */
export function totalGp(c: Coins): number {
  return (Object.keys(COPPER) as (keyof Coins)[]).reduce((sum, k) => sum + c[k] * COPPER[k], 0) / 100
}

export function actions(e: Entity): CharAction[] {
  return Array.isArray(e.fields.actions) ? (e.fields.actions as CharAction[]) : []
}

export function inventory(e: Entity): InventoryItem[] {
  return Array.isArray(e.fields.inventory) ? (e.fields.inventory as InventoryItem[]) : []
}

export function conditions(e: Entity): string[] {
  return list(e.fields.conditions)
}

export const exhaustion = (e: Entity) => Math.min(6, Math.max(0, Math.trunc(num(e.fields.exhaustion, 0))))

/** "Wizard 3" style summary line for lists. */
export function summary(e: Entity): string {
  const cls = typeof e.fields.class === 'string' ? e.fields.class.trim() : ''
  const species = typeof e.fields.species === 'string' ? e.fields.species.trim() : ''
  return [species, cls ? `${cls} ${level(e)}` : `Level ${level(e)}`].filter(Boolean).join(' ')
}
