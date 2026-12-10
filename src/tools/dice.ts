import { type Rng, secureRng } from './rng'

export interface DieRoll {
  value: number
  kept: boolean
}

export interface RollPart {
  sign: 1 | -1
  /** "2d6", "4d6kh3" or a plain number like "5". */
  text: string
  sides?: number
  rolls?: DieRoll[]
  value: number
}

export interface RollResult {
  expr: string
  label?: string
  parts: RollPart[]
  total: number
  /** Set when the roll was a single kept d20 that came up 20 or 1. */
  crit?: 'hit' | 'miss'
  at: number
}

export class DiceError extends Error {}

const MAX_DICE = 100
/** Lower-case, plain minus signs, no spaces around + and -. */
const normalize = (s: string) => s.toLowerCase().replace(/[−–]/g, '-').trim().replace(/\s*([+-])\s*/g, '$1')

const MAX_SIDES = 1000

/** Turns "2d6 + 5", "d20+3", "4d6kh3", "1d20 − 1" into a rolled result. */
export function roll(input: string, opts: { rng?: Rng; label?: string } = {}): RollResult {
  const rng = opts.rng ?? secureRng
  const expr = normalize(input)
  if (!expr) throw new DiceError('Type a roll, like 2d6+3')
  if (/\s/.test(expr)) throw new DiceError(`Can't read “${input.trim()}”. Try something like 2d6+3.`)
  const termRe = /([+-]?)(?:(\d*)d(\d+|%)(?:(kh|kl)(\d+))?|(\d+))/y
  const parts: RollPart[] = []
  let pos = 0
  while (pos < expr.length) {
    termRe.lastIndex = pos
    const m = termRe.exec(expr)
    if (!m || (parts.length > 0 && !m[1])) throw new DiceError(`Can't read “${input.trim()}”. Try something like 2d6+3.`)
    pos = termRe.lastIndex
    const sign = m[1] === '-' ? -1 : 1
    if (m[6] !== undefined) {
      parts.push({ sign, text: m[6], value: Number(m[6]) })
      continue
    }
    const count = m[2] === '' ? 1 : Number(m[2])
    const sides = m[3] === '%' ? 100 : Number(m[3])
    if (count < 1 || count > MAX_DICE) throw new DiceError(`Roll between 1 and ${MAX_DICE} dice at a time.`)
    if (sides < 2 || sides > MAX_SIDES) throw new DiceError(`Dice need 2 to ${MAX_SIDES} sides.`)
    const keep = m[4] ? Number(m[5]) : count
    if (keep < 1 || keep > count) throw new DiceError(`Can't keep ${keep} of ${count} dice.`)
    const values = Array.from({ length: count }, () => rng(sides))
    // Which dice to keep: the highest or lowest `keep` of them.
    const order = values.map((v, i) => ({ v, i })).sort((a, b) => (m[4] === 'kl' ? a.v - b.v : b.v - a.v))
    const keptIdx = new Set(order.slice(0, keep).map((o) => o.i))
    const rolls = values.map((value, i) => ({ value, kept: keptIdx.has(i) }))
    const value = rolls.filter((r) => r.kept).reduce((s, r) => s + r.value, 0)
    parts.push({ sign, text: `${count}d${sides}${m[4] ? m[4] + m[5] : ''}`, sides, rolls, value })
  }

  const total = parts.reduce((s, p) => s + p.sign * p.value, 0)
  const dice = parts.filter((p) => p.rolls)
  let crit: RollResult['crit']
  if (dice.length === 1 && dice[0].sides === 20) {
    const kept = dice[0].rolls!.filter((r) => r.kept)
    if (kept.length === 1) crit = kept[0].value === 20 ? 'hit' : kept[0].value === 1 ? 'miss' : undefined
  }
  return { expr: prettyExpr(parts), label: opts.label, parts, total, crit, at: Date.now() }
}

function prettyExpr(parts: RollPart[]): string {
  return parts.map((p, i) => (i === 0 ? (p.sign < 0 ? `-${p.text}` : p.text) : `${p.sign < 0 ? ' - ' : ' + '}${p.text}`)).join('')
}

export type D20Mode = 'normal' | 'adv' | 'dis'

/** Build a d20 expression with a modifier and advantage/disadvantage. */
export function d20Expr(mod: number, mode: D20Mode = 'normal'): string {
  const die = mode === 'adv' ? '2d20kh1' : mode === 'dis' ? '2d20kl1' : '1d20'
  return mod === 0 ? die : `${die}${mod > 0 ? '+' : '-'}${Math.abs(mod)}`
}

/** Average of a dice expression, rounded down (as stat blocks do). */
export function average(input: string): number | null {
  const expr = normalize(input)
  const m = /^(\d*)d(\d+)([+-]\d+)?$/.exec(expr)
  if (!m) return null
  const count = m[1] === '' ? 1 : Number(m[1])
  return Math.floor((count * (Number(m[2]) + 1)) / 2 + Number(m[3] ?? 0))
}
