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

/** Damage uses up temporary HP first and never goes below 0. */
export function damage(c: Combat, id: string, amount: number): Combat {
  const x = c.combatants.find((y) => y.id === id)
  if (!x || amount <= 0) return c
  const fromTemp = Math.min(x.temp, amount)
  const rest = amount - fromTemp
  return update(c, id, { temp: x.temp - fromTemp, hp: x.hp === null ? null : Math.max(0, x.hp - rest) })
}

export function heal(c: Combat, id: string, amount: number): Combat {
  const x = c.combatants.find((y) => y.id === id)
  if (!x || x.hp === null || amount <= 0) return c
  const hp = x.maxHp === null ? x.hp + amount : Math.min(x.maxHp, x.hp + amount)
  return update(c, id, { hp })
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

export function step(c: Combat, dir: 1 | -1): Combat {
  const order = ordered(c)
  if (!order.length) return c
  const i = order.findIndex((x) => x.id === c.activeId)
  if (i === -1) return { ...c, round: Math.max(1, c.round), activeId: order[0].id }
  let j = i + dir
  let round = c.round
  if (j >= order.length) {
    j = 0
    round++
  } else if (j < 0) {
    if (round <= 1) return c
    j = order.length - 1
    round--
  }
  return { ...c, round, activeId: order[j].id }
}

/** End the fight: monsters leave, players stay for the next one with fresh initiative. */
export function end(c: Combat): Combat {
  return {
    round: 0,
    activeId: null,
    combatants: c.combatants.filter((x) => x.player).map((x) => ({ ...x, init: null, conditions: [], temp: 0 })),
  }
}

export function hpState(x: Combatant): 'ok' | 'bloodied' | 'down' | 'unknown' {
  if (x.hp === null) return 'unknown'
  if (x.hp <= 0) return 'down'
  if (x.maxHp !== null && x.hp <= x.maxHp / 2) return 'bloodied'
  return 'ok'
}

export const abilityModOf = (score: number) => Math.floor((score - 10) / 2)
