import { level } from '../data/character'
import type { Entity } from '../data/types'
import { lineLevel } from './spells'

/** Spell slots by level for full casters (Bard, Cleric, Druid, Sorcerer, Wizard), SRD 5.2. Index 0 = character level 1. */
const FULL = [
  [2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
]
/** Paladins and Rangers (SRD 5.2: slots from level 1). */
const HALF = [
  [2], [2], [3], [3], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1],
  [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2],
]
const FULL_CASTERS = ['Bard', 'Cleric', 'Druid', 'Sorcerer', 'Wizard']
const HALF_CASTERS = ['Paladin', 'Ranger']

/** Warlock Pact Magic: [how many, slot level]. */
function pact(lvl: number): [number, number] {
  const count = lvl >= 17 ? 4 : lvl >= 11 ? 3 : lvl >= 2 ? 2 : 1
  const at = Math.min(5, Math.ceil(lvl / 2))
  return [count, at]
}

const padded = (a: number[]) => Array.from({ length: 9 }, (_, i) => a[i] ?? 0)

/** Slots written in the Spells box, like "1st (4 slots): …"; null if none are written. */
export function slotsFromText(text: string): number[] | null {
  const out = padded([])
  let found = false
  for (const line of text.split('\n')) {
    const lv = lineLevel(line)
    const m = /\((\d+)\s*slots?\)/i.exec(line)
    if (lv && m) {
      out[lv - 1] = Number(m[1])
      found = true
    }
  }
  return found ? out : null
}

/** Slots from the class table, for a single class. */
export function slotsForClass(cls: string, lvl: number): number[] {
  const name = cls.trim().replace(/\s+\d+$/, '')
  const l = Math.min(20, Math.max(1, Math.trunc(lvl) || 1))
  if (FULL_CASTERS.some((c) => c.toLowerCase() === name.toLowerCase())) return padded(FULL[l - 1])
  if (HALF_CASTERS.some((c) => c.toLowerCase() === name.toLowerCase())) return padded(HALF[l - 1])
  if (name.toLowerCase() === 'warlock') {
    const [count, at] = pact(l)
    const out = padded([])
    out[at - 1] = count
    return out
  }
  return padded([])
}

/** How many slots of each level (index 0 = 1st) a character has: from the Spells box, or else their class. */
export function slotMax(e: Entity): number[] {
  const text = typeof e.fields.spells === 'string' ? e.fields.spells : ''
  return slotsFromText(text) ?? slotsForClass(typeof e.fields.class === 'string' ? e.fields.class : '', level(e))
}

export function slotsUsed(e: Entity): number[] {
  const v = e.fields.slotsUsed
  return padded(Array.isArray(v) ? v.map((n) => (typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.trunc(n)) : 0)) : [])
}

export const hasSlots = (e: Entity) => slotMax(e).some((n) => n > 0)
export const slotsLeft = (e: Entity, lvl: number) => Math.max(0, slotMax(e)[lvl - 1] - slotsUsed(e)[lvl - 1])

/** Fields after spending (+1) or getting back (-1) a slot of a level. */
export function slotFields(e: Entity, lvl: number, change: 1 | -1): Entity['fields'] {
  const used = slotsUsed(e)
  used[lvl - 1] = Math.min(slotMax(e)[lvl - 1], Math.max(0, used[lvl - 1] + change))
  return { ...e.fields, slotsUsed: used }
}

export const isPactMagic = (e: Entity) => typeof e.fields.class === 'string' && /^\s*warlock\b/i.test(e.fields.class) && !slotsFromText(String(e.fields.spells ?? ''))
