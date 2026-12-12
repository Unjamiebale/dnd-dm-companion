import { d20Expr, roll } from './dice'
import { persisted } from './persisted'

export const CONDITIONS = [
  'Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible',
  'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious', 'Concentrating',
]

export interface Combatant {
  id: string
  name: string
  /** Rolled initiative; null until rolled or typed in. */
  init: number | null
  initMod: number
  hp: number | null
  maxHp: number | null
  temp: number
  ac: number | null
  player: boolean
  conditions: string[]
  exhaustion: number
  note: string
  /** Where the stat block lives, if anywhere. */
  srdId?: string
  monster?: { campaignId: string; id: string }
  /** The player character this combatant is; HP and conditions are saved back to it. */
  pc?: { campaignId: string; id: string }
  /** XP for defeating it (monsters). */
  xp?: number
  /** A player at 0 HP: death saving throws so far. */
  deathSaves?: { ok: number; fail: number }
  /** Three successful death saves: unconscious but no longer rolling. */
  stable?: boolean
  /** Three failed death saves. */
  dead?: boolean
  /** Took damage while concentrating: the Constitution save DC to keep it, until rolled or dismissed. */
  concentrationDc?: number | null
}

export interface Combat {
  combatants: Combatant[]
  round: number
  /** Whose turn it is; null before combat starts. */
  activeId: string | null
}

export const EMPTY_COMBAT: Combat = { combatants: [], round: 0, activeId: null }

function revive(raw: unknown): Combat | null {
  if (!raw || typeof raw !== 'object') return null
  const c = raw as Combat
  return Array.isArray(c.combatants) && typeof c.round === 'number' ? c : null
}

export const combatStore = persisted<Combat>('dmc.combat', EMPTY_COMBAT, revive)

/** Initiative order: highest first, ties by modifier, then players first, unrolled last. */
export function ordered(c: Combat): Combatant[] {
  return c.combatants
    .map((x, i) => ({ x, i }))
    .sort((a, b) => {
      const ai = a.x.init ?? -Infinity
      const bi = b.x.init ?? -Infinity
      if (ai !== bi) return bi - ai
      if (a.x.initMod !== b.x.initMod) return b.x.initMod - a.x.initMod
      if (a.x.player !== b.x.player) return a.x.player ? -1 : 1
      return a.i - b.i
    })
    .map(({ x }) => x)
}

export type NewCombatant = Partial<Omit<Combatant, 'id' | 'name'>> & { name: string }

/** Add combatants; repeated names get numbers ("Goblin 1", "Goblin 2"). */
export function addCombatants(c: Combat, list: NewCombatant[]): Combat {
  const all = c.combatants.map((x) => ({ ...x }))
  const base = (n: string) => n.replace(/ \d+$/, '')
  for (const item of list) {
    const name = item.name.trim() || 'Combatant'
    const same = list.filter((x) => base(x.name.trim()) === base(name)).length + all.filter((x) => base(x.name) === base(name)).length
    let finalName = name
    if (same > 1 && !item.player) {
      // Number every copy, including one already in the fight under the plain name.
      const plain = all.find((x) => x.name === name)
      if (plain) plain.name = `${name} 1`
      let n = 1
      while (all.some((x) => x.name === `${name} ${n}`)) n++
      finalName = `${name} ${n}`
    }
    all.push({
      init: null,
      initMod: 0,
      hp: null,
      maxHp: null,
      temp: 0,
      ac: null,
      player: false,
      conditions: [],
      exhaustion: 0,
      note: '',
      ...item,
      name: finalName,
      id: crypto.randomUUID(),
    })
  }
  return { ...c, combatants: all }
}

export function update(c: Combat, id: string, patch: Partial<Combatant>): Combat {
  return { ...c, combatants: c.combatants.map((x) => (x.id === id ? { ...x, ...patch } : x)) }
}

export function remove(c: Combat, id: string): Combat {
  let activeId = c.activeId
  if (activeId === id) {
    const order = ordered(c)
    const i = order.findIndex((x) => x.id === id)
    const rest = order.filter((x) => x.id !== id)
    activeId = rest.length ? rest[i % rest.length].id : null
  }
  return { ...c, activeId, combatants: c.combatants.filter((x) => x.id !== id) }
}

const without = (list: string[], name: string) => list.filter((x) => x !== name)

/**
 * Damage uses up temporary HP first and never goes below 0. A player dropping to 0 falls Unconscious and starts
 * death saves (and loses Concentration); damage while already at 0 is a failed death save. Damage to someone
 * concentrating asks for a Constitution save (DC 10 or half the damage, up to 30).
 */
export function damage(c: Combat, id: string, amount: number): Combat {
  const x = c.combatants.find((y) => y.id === id)
  if (!x || amount <= 0) return c
  const fromTemp = Math.min(x.temp, amount)
  const rest = amount - fromTemp
  const hp = x.hp === null ? null : Math.max(0, x.hp - rest)
  const patch: Partial<Combatant> = { temp: x.temp - fromTemp, hp }
  if (x.player && hp === 0 && !x.dead) {
    if (x.hp === 0) {
      // Already down: a hit is a failed save (and wakes a stable character's saves up again).
      const fail = (x.deathSaves?.fail ?? 0) + 1
      patch.deathSaves = { ok: x.deathSaves?.ok ?? 0, fail: Math.min(3, fail) }
      patch.stable = false
      if (fail >= 3) patch.dead = true
    } else {
      patch.deathSaves = { ok: 0, fail: 0 }
      patch.stable = false
      patch.conditions = [...without(x.conditions, 'Concentrating'), ...(x.conditions.includes('Unconscious') ? [] : ['Unconscious'])]
      patch.concentrationDc = null
    }
  } else if (x.conditions.includes('Concentrating') && rest + fromTemp > 0) {
    if (hp === 0) {
      patch.conditions = without(x.conditions, 'Concentrating')
      patch.concentrationDc = null
    } else {
      patch.concentrationDc = Math.min(30, Math.max(10, Math.floor(amount / 2), x.concentrationDc ?? 0))
    }
  }
  return update(c, id, patch)
}

export function heal(c: Combat, id: string, amount: number): Combat {
  const x = c.combatants.find((y) => y.id === id)
  if (!x || x.hp === null || amount <= 0 || x.dead) return c
  const hp = x.maxHp === null ? x.hp + amount : Math.min(x.maxHp, x.hp + amount)
  const patch: Partial<Combatant> = { hp }
  // Any healing brings a player back: no more death saves, and they wake up.
  if (x.player && x.hp === 0 && hp > 0) {
    patch.deathSaves = undefined
    patch.stable = false
    patch.conditions = without(x.conditions, 'Unconscious')
  }
  return update(c, id, patch)
}

/**
 * Record a death saving throw: 10 or more succeeds, a natural 20 brings them back with 1 HP, a natural 1 counts as
 * two failures. Three successes and they are stable; three failures and they die.
 */
export function deathSave(c: Combat, id: string, total: number, natural: number): Combat {
  const x = c.combatants.find((y) => y.id === id)
  if (!x || x.hp !== 0 || x.dead || x.stable) return c
  if (natural === 20) {
    return update(c, id, { hp: 1, deathSaves: undefined, stable: false, conditions: without(x.conditions, 'Unconscious') })
  }
  const saves = { ok: x.deathSaves?.ok ?? 0, fail: x.deathSaves?.fail ?? 0 }
  if (natural === 1) saves.fail += 2
  else if (total >= 10) saves.ok += 1
  else saves.fail += 1
  saves.ok = Math.min(3, saves.ok)
  saves.fail = Math.min(3, saves.fail)
  return update(c, id, { deathSaves: saves, stable: saves.ok >= 3 && saves.fail < 3, dead: saves.fail >= 3 })
}

/** Whether this combatant is out of the fight: a monster at 0 HP, or a dead character. */
export const isOut = (x: Combatant) => (!x.player && x.hp !== null && x.hp <= 0) || x.dead === true

/** Every monster in the fight is down (and there was at least one). */
export function allFoesDown(c: Combat): boolean {
  const foes = c.combatants.filter((x) => !x.player)
  return foes.length > 0 && foes.every((x) => x.hp !== null && x.hp <= 0)
}

export interface FightSummary {
  rounds: number
  defeated: { name: string; xp: number }[]
  totalXp: number
  players: string[]
  /** XP for each player, shared equally. */
  each: number
}

/** What the fight came to: monsters defeated, their XP, and each player's share. */
export function summary(c: Combat): FightSummary {
  const defeated = c.combatants.filter((x) => !x.player && x.hp !== null && x.hp <= 0).map((x) => ({ name: x.name, xp: x.xp ?? 0 }))
  const totalXp = defeated.reduce((n, d) => n + d.xp, 0)
  const players = c.combatants.filter((x) => x.player).map((x) => x.name)
  return { rounds: c.round, defeated, totalXp, players, each: players.length ? Math.floor(totalXp / players.length) : 0 }
}

/** Temporary HP don't stack: keep the higher amount. */
export function setTemp(c: Combat, id: string, amount: number): Combat {
  const x = c.combatants.find((y) => y.id === id)
  if (!x || amount < 0) return c
  return update(c, id, { temp: Math.max(x.temp, amount) })
}

export function rollInitiative(c: Combat, which: 'monsters' | 'missing'): Combat {
  return {
    ...c,
    combatants: c.combatants.map((x) => {
      const wanted = which === 'monsters' ? !x.player : x.init === null
      return wanted ? { ...x, init: roll(d20Expr(x.initMod)).total } : x
    }),
  }
}

export function start(c: Combat): Combat {
  const first = ordered(c)[0]
  return first ? { ...c, round: 1, activeId: first.id } : c
}

/** Move to the next (or previous) turn. Monsters at 0 HP and dead characters are skipped. */
export function step(c: Combat, dir: 1 | -1): Combat {
  const order = ordered(c)
  if (!order.length) return c
  const i = order.findIndex((x) => x.id === c.activeId)
  if (i === -1) return { ...c, round: Math.max(1, c.round), activeId: order[0].id }
  const skipOut = order.some((x) => !isOut(x))
  let j = i
  let round = c.round
  for (let tries = 0; tries < order.length; tries++) {
    j += dir
    if (j >= order.length) {
      j = 0
      round++
    } else if (j < 0) {
      if (round <= 1) return c
      j = order.length - 1
      round--
    }
    if (!skipOut || !isOut(order[j])) break
  }
  return { ...c, round, activeId: order[j].id }
}

/** End the fight: monsters leave, players stay for the next one with fresh initiative. */
export function end(c: Combat): Combat {
  return {
    round: 0,
    activeId: null,
    combatants: c.combatants
      .filter((x) => x.player)
      .map((x) => ({
        ...x,
        init: null,
        // Conditions from the fight end with it, but someone at 0 HP stays Unconscious until healed.
        conditions: x.hp === 0 && !x.dead ? ['Unconscious'] : [],
        temp: 0,
        concentrationDc: null,
      })),
  }
}

export function hpState(x: Combatant): 'ok' | 'bloodied' | 'down' | 'unknown' {
  if (x.hp === null) return 'unknown'
  if (x.hp <= 0) return 'down'
  if (x.maxHp !== null && x.hp <= x.maxHp / 2) return 'bloodied'
  return 'ok'
}

export const abilityModOf = (score: number) => Math.floor((score - 10) / 2)
