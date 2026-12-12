import type { AbilityName } from '../data/character'
import type { CharAction } from '../data/types'
import { type D20Mode, type RollResult, d20Expr, roll } from './dice'
import type { Rng } from './rng'
import type { SpellAction } from './spellActions'

/** One kind of damage in an attack: "1d10+8" Slashing. */
export interface DamagePart {
  expr: string
  type: string
}

/** Something a combatant can do to a target, worked out so it can be rolled. */
export interface AttackOption {
  key: string
  name: string
  /** Action, Bonus action, Reaction, Legendary… for grouping. */
  group: string
  /** attack: d20 against AC. save: targets roll against a DC. damage: it just hits. heal: restores HP. */
  kind: 'attack' | 'save' | 'damage' | 'heal'
  bonus?: number
  dc?: number
  ability?: AbilityName
  damage: DamagePart[]
  /** Half damage on a successful save. */
  half: boolean
  /** Darts or beams: the attack (or damage) happens this many times. */
  count: number
  spell?: { id: string; level: number; slot: number; conc: boolean }
}

/** Who's on the receiving end. */
export interface Target {
  id: string
  name: string
  ac: number | null
  /** Saving throw bonus for each ability, Exhaustion already taken off. */
  save: (ability: AbilityName) => number
  res: string[]
  imm: string[]
  vuln: string[]
  /** Unconscious or Paralyzed: a hit from within 5 feet is a Critical Hit. */
  critsOnHit?: boolean
}

export interface TargetResult {
  targetId: string
  name: string
  outcome: 'hit' | 'crit' | 'miss' | 'saved' | 'failed' | 'auto' | 'healed' | 'unknown'
  /** The d20 roll(s), for display. */
  rolls: RollResult[]
  /** Damage (or healing) to apply to this target, after resistances. */
  amount: number
  /** "immune to Fire", "resists Cold"… */
  notes: string[]
  /** With no AC to check against: the damage if the DM says it hit. */
  ifHit?: number
}

const ABILITY: Record<string, AbilityName> = {
  str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma',
}
const abilityOf = (s: string): AbilityName | undefined => ABILITY[s.trim().slice(0, 3).toLowerCase()]
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : s)
const num = (s: string) => Number(s.replace(/[−–]/g, '-').replace(/\s/g, ''))
const DICE = String.raw`\d+d\d+(?:\s*[+−–-]\s*\d+)?`
const tidy = (expr: string) => expr.replace(/[−–]/g, '-').replace(/\s/g, '')

/** Damage written like "1d8+3 slashing" or "2d10 Fire" or "2d8+4 healing". */
function partsFrom(text: string): DamagePart[] {
  const out: DamagePart[] = []
  for (const m of text.matchAll(new RegExp(`(${DICE})\\s*([A-Za-z]+)?`, 'g'))) {
    out.push({ expr: tidy(m[1]), type: cap(m[2] ?? '') })
    break // the first is the attack's damage; anything after (e.g. "two hands: 1d10+3") is an alternative
  }
  return out
}

/** A weapon or attack from a character's Actions & attacks. */
export function fromCharAction(a: CharAction, i: number): AttackOption | null {
  const damage = partsFrom(a.damage)
  const hit = a.hit.trim()
  const save = /DC\s*(\d+)\s*([A-Za-z]{3})/i.exec(hit)
  const base = { key: `a${i}`, name: a.name.trim() || 'Attack', group: a.time, damage, half: false, count: 1 }
  if (/^[+−-]?\d+$/.test(hit)) return { ...base, kind: 'attack', bonus: num(hit) }
  if (save && abilityOf(save[2])) return { ...base, kind: 'save', dc: Number(save[1]), ability: abilityOf(save[2]) }
  if (damage.length) return { ...base, kind: damage[0].type === 'Healing' ? 'heal' : 'damage' }
  return null
}

/** A spell from the Magic list. */
export function fromSpell(s: SpellAction): AttackOption | null {
  const damage = partsFrom(s.damage)
  const spell = { id: s.id, level: s.level, slot: s.slot, conc: s.conc }
  const base = { key: `s-${s.id}`, name: s.name, group: s.time, damage, half: s.half, count: s.count, spell }
  const save = /^DC (\d+) (\w{3})/.exec(s.hit)
  if (/^[+-]\d+$/.test(s.hit)) return { ...base, kind: 'attack', bonus: Number(s.hit) }
  if (save) return { ...base, kind: 'save', dc: Number(save[1]), ability: abilityOf(save[2]) }
  if (damage.length && damage[0].type === 'Healing') return { ...base, kind: 'heal' }
  if (damage.length) return { ...base, kind: 'damage' }
  return null
}

/** Damage listed in a stat block: "13 (1d10 + 8) Slashing damage plus 5 (2d4) Fire damage". */
function statBlockDamage(text: string): DamagePart[] {
  return [...text.matchAll(new RegExp(String.raw`\d+\s*\((${DICE})\)\s*([A-Za-z]+)\s+damage`, 'g'))].map((m) => ({ expr: tidy(m[1]), type: cap(m[2]) }))
}

/** An action from a monster's stat block (SRD 5.2 or 5.1 wording); null for things that aren't attacks, like Multiattack. */
export function fromStatBlock(name: string, text: string, group: string, key: string): AttackOption | null {
  const attack = /Attack(?: Roll)?:\s*([+−–-]\s*\d+)/.exec(text) ?? /([+−–-]\s*\d+) to hit/.exec(text)
  if (attack) {
    const hitText = text.split(/\bHit:/)[1] ?? ''
    return { key, name, group, kind: 'attack', bonus: num(attack[1]), damage: statBlockDamage(hitText.split(/\bMiss:/)[0]), half: false, count: 1 }
  }
  const save =
    /(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) Saving Throw:\s*DC (\d+)/.exec(text) ??
    /DC (\d+) (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/i.exec(text)
  if (save) {
    const [ability, dc] = /^\d+$/.test(save[1]) ? [save[2], save[1]] : [save[1], save[2]]
    const fail = (text.split(/\bFailure:/)[1] ?? text).split(/\bSuccess:/)[0]
    return {
      key, name, group, kind: 'save', dc: Number(dc), ability: abilityOf(ability), damage: statBlockDamage(fail),
      half: /Success:\s*Half damage|half as much damage/i.test(text), count: 1,
    }
  }
  return null
}

/** A campaign monster's Actions box: one action a line, like "Bite. Melee Attack Roll: +4 … Hit: 7 (1d8 + 3) Piercing damage." */
export function fromActionsText(text: string): AttackOption[] {
  return text
    .split('\n')
    .map((line, i) => {
      const m = /^\s*([^.:]{1,40})[.:]\s*([\s\S]*)$/.exec(line)
      return m ? fromStatBlock(m[1].trim(), m[2], 'Action', `t${i}`) : null
    })
    .filter((x): x is AttackOption => x !== null)
}

/** Double the dice of a Critical Hit: "1d10+8" becomes "2d10+8". */
export const critExpr = (expr: string) => expr.replace(/(\d+)d(\d+)/g, (_, n, d) => `${Number(n) * 2}d${d}`)

/** Damage types from a stat block's "Fire, Cold; Charmed" (conditions after the semicolon are ignored). */
export const damageTypes = (s: string | undefined) =>
  (s ?? '').split(';')[0].split(/,|\band\b/).map((t) => cap(t.trim().replace(/^.*\b(\w+)$/, '$1'))).filter(Boolean)

/** Apply immunity, resistance and vulnerability to rolled damage of each type. */
function adjust(rolled: { amount: number; type: string }[], t: Target): { amount: number; notes: string[] } {
  const notes: string[] = []
  let amount = 0
  for (const { amount: a, type } of rolled) {
    if (type && t.imm.includes(type)) {
      notes.push(`immune to ${type}`)
      continue
    }
    if (type && t.res.includes(type)) {
      notes.push(`resists ${type}`)
      amount += Math.floor(a / 2)
      continue
    }
    if (type && t.vuln.includes(type)) {
      notes.push(`vulnerable to ${type}`)
      amount += a * 2
      continue
    }
    amount += a
  }
  return { amount, notes }
}

export interface AttackResult {
  option: AttackOption
  results: TargetResult[]
  /** The damage or healing rolls, for display. */
  damageRolls: RollResult[]
}

/**
 * Roll an action against targets. Attacks roll a d20 per target (and per beam) against AC, doubling damage dice on a
 * natural 20; saves roll the damage once and each target saves for none or half; healing and sure hits just roll.
 * `exhaustion` lowers the attacker's d20 by 2 a level.
 */
export function resolve(option: AttackOption, targets: Target[], opts: { mode?: D20Mode; exhaustion?: number; rng?: Rng } = {}): AttackResult {
  const rng = opts.rng
  const mode = opts.mode ?? 'normal'
  const damageRolls: RollResult[] = []
  const rollDamage = (crit: boolean) =>
    option.damage.map((d) => {
      const r = roll(crit ? critExpr(d.expr) : d.expr, { rng, label: `${option.name}${crit ? ' (critical)' : ''}${d.type ? ` ${d.type}` : ''}` })
      damageRolls.push(r)
      return { amount: r.total, type: d.type === 'Healing' ? '' : d.type }
    })
  const results: TargetResult[] = []

  if (option.kind === 'attack') {
    for (const t of targets) {
      const res: TargetResult = { targetId: t.id, name: t.name, outcome: 'miss', rolls: [], amount: 0, notes: [] }
      let hits = 0
      let crits = 0
      let unknown = 0
      for (let i = 0; i < Math.max(1, option.count); i++) {
        const r = roll(d20Expr((option.bonus ?? 0) - 2 * (opts.exhaustion ?? 0), mode), { rng, label: `${option.name} vs ${t.name}` })
        res.rolls.push(r)
        const crit = r.crit === 'hit'
        const lands = r.crit !== 'miss' && (crit || (t.ac !== null && r.total >= t.ac))
        if (t.ac === null && r.crit !== 'miss' && !crit) {
          unknown++
          res.ifHit = (res.ifHit ?? 0) + adjust(rollDamage(false), t).amount
          continue
        }
        if (!lands) continue
        const isCrit = crit || !!t.critsOnHit
        hits++
        if (isCrit) crits++
        const a = adjust(rollDamage(isCrit), t)
        res.amount += a.amount
        for (const n of a.notes) if (!res.notes.includes(n)) res.notes.push(n)
      }
      res.outcome = unknown && !hits ? 'unknown' : crits ? 'crit' : hits ? 'hit' : 'miss'
      if (unknown) res.notes.push(`no AC known: ${res.rolls.map((r) => r.total).join(', ')} to hit`)
      if (option.count > 1) res.notes.unshift(`${hits} of ${option.count} hit`)
      results.push(res)
    }
  } else if (option.kind === 'save') {
    const rolled = option.damage.length ? rollDamage(false) : []
    for (const t of targets) {
      const r = roll(d20Expr(option.ability ? t.save(option.ability) : 0), { rng, label: `${t.name}: ${option.ability ?? ''} save (DC ${option.dc})` })
      const saved = r.total >= (option.dc ?? 10)
      const a = adjust(rolled.map((x) => ({ ...x, amount: saved ? (option.half ? Math.floor(x.amount / 2) : 0) : x.amount })), t)
      results.push({ targetId: t.id, name: t.name, outcome: saved ? 'saved' : 'failed', rolls: [r], amount: a.amount, notes: a.notes })
    }
  } else if (option.kind === 'heal') {
    const rolled = rollDamage(false)
    for (const t of targets) results.push({ targetId: t.id, name: t.name, outcome: 'healed', rolls: [], amount: rolled.reduce((s, x) => s + x.amount, 0), notes: [] })
  } else {
    for (const t of targets) {
      const res: TargetResult = { targetId: t.id, name: t.name, outcome: 'auto', rolls: [], amount: 0, notes: [] }
      for (let i = 0; i < Math.max(1, option.count); i++) {
        const a = adjust(rollDamage(false), t)
        res.amount += a.amount
        for (const n of a.notes) if (!res.notes.includes(n)) res.notes.push(n)
      }
      results.push(res)
    }
  }
  return { option, results, damageRolls }
}

/** Conditions on a target that give attackers Advantage, or on an attacker that give them Disadvantage (SRD 5.2). */
export function suggestedMode(attacker: string[], target: string[]): { mode: D20Mode; why: string } {
  const adv = target.filter((c) => ['Blinded', 'Paralyzed', 'Petrified', 'Restrained', 'Stunned', 'Unconscious'].includes(c)).map((c) => `target ${c}`)
  const dis = attacker.filter((c) => ['Blinded', 'Frightened', 'Poisoned', 'Prone', 'Restrained'].includes(c)).map((c) => `attacker ${c}`)
  if (target.includes('Invisible')) dis.push('target Invisible')
  if (attacker.includes('Invisible')) adv.push('attacker Invisible')
  if (adv.length && dis.length) return { mode: 'normal', why: `Advantage and Disadvantage cancel out (${[...adv, ...dis].join(', ')})` }
  if (adv.length) return { mode: 'adv', why: `Advantage: ${adv.join(', ')}` }
  if (dis.length) return { mode: 'dis', why: `Disadvantage: ${dis.join(', ')}` }
  return { mode: 'normal', why: '' }
}
