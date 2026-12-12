import { abilityMod, healed, hpFields, hpOf, level } from '../data/character'
import { CLASSES } from '../data/options'
import type { Entity } from '../data/types'
import { type RollResult, roll } from './dice'
import type { Rng } from './rng'
import { isPactMagic } from './slots'

/** A character's Hit Dice, biggest first: "3d10 + 2d6" gives [{10, 3}, {6, 2}]. */
export function hitDicePool(e: Entity): { die: number; count: number }[] {
  const text = typeof e.fields.hitDice === 'string' ? e.fields.hitDice : ''
  const pool = [...text.matchAll(/(\d+)\s*d\s*(\d+)/gi)].map((m) => ({ die: Number(m[2]), count: Number(m[1]) })).filter((p) => p.count > 0)
  if (pool.length) return pool.sort((a, b) => b.die - a.die)
  const cls = typeof e.fields.class === 'string' ? CLASSES.find((c) => c.name.toLowerCase() === e.fields.class!.toString().trim().split(/[\s/]/)[0].toLowerCase()) : undefined
  return cls ? [{ die: cls.die, count: level(e) }] : []
}

export const hitDiceTotal = (e: Entity) => hitDicePool(e).reduce((n, p) => n + p.count, 0)
export const hitDiceUsed = (e: Entity) => Math.min(hitDiceTotal(e), Math.max(0, Math.trunc(typeof e.fields.hitDiceUsed === 'number' ? e.fields.hitDiceUsed : 0)))
export const hitDiceLeft = (e: Entity) => hitDiceTotal(e) - hitDiceUsed(e)

/** The die the next Hit Die spent will be (the biggest left), or null if none are left. */
export function nextHitDie(e: Entity): number | null {
  let skip = hitDiceUsed(e)
  for (const p of hitDicePool(e)) {
    if (skip < p.count) return p.die
    skip -= p.count
  }
  return null
}

/** "3 of 5 Hit Dice left (d10)". */
export function hitDiceText(e: Entity): string {
  const total = hitDiceTotal(e)
  if (!total) return ''
  const dice = [...new Set(hitDicePool(e).map((p) => `d${p.die}`))].join('/')
  return `${hitDiceLeft(e)} of ${total} Hit Dice left (${dice})`
}

/**
 * Spend one Hit Die on a Short Rest (SRD 5.2): roll it and add the Constitution modifier; regain that many HP (never
 * fewer than 0) up to the maximum. Null if none are left.
 */
export function spendHitDie(e: Entity, rng?: Rng): { fields: Entity['fields']; roll: RollResult; gained: number } | null {
  const die = nextHitDie(e)
  if (die === null) return null
  const con = abilityMod(e, 'Constitution')
  const r = roll(`1d${die}${con ? (con > 0 ? `+${con}` : `${con}`) : ''}`, { rng, label: `${e.name}: Hit Die` })
  const before = hpOf(e)
  const after = healed(before, Math.max(0, r.total))
  return {
    fields: { ...e.fields, ...hpFields(after), hitDiceUsed: hitDiceUsed(e) + 1 },
    roll: r,
    gained: (after.hp ?? 0) - (before.hp ?? 0),
  }
}

/** The end of a Short Rest: a Warlock's Pact Magic slots come back. (Hit Dice are spent one at a time during it.) */
export function shortRestFields(e: Entity): Entity['fields'] {
  return isPactMagic(e) ? { ...e.fields, slotsUsed: [] } : e.fields
}
