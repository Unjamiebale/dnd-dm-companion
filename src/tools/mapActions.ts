import { getState, saveEntity } from '../data/store'
import type { Entity, MapGrid, MapToken } from '../data/types'
import type { Combat, Combatant } from './combat'
import { SQUARE_FT, TILES, distanceFt, freeSquare, reach, reviveGrid, sized, sortedNotes, tileAt, tileDef, walkSpeed } from './map'

/**
 * Battle-map actions that work outside the map screen (for the Bot DM and the combat tracker).
 * Positions shown to people and the AI are 1-based: column 1 is the left edge, row 1 the top.
 */

export const PARTY_COLOR = '#e8c170'
export const FOE_COLOR = '#e0705a'

/** The campaign's map in use: the one changed most recently. */
export function activeMap(cid: string): { entity: Entity; grid: MapGrid } | null {
  const maps = getState()
    .entities.filter((e) => e.campaignId === cid && e.kind === 'map')
    .sort((a, b) => b.updatedAt - a.updatedAt)
  const entity = maps[0]
  if (!entity) return null
  return { entity, grid: sized(reviveGrid(entity.fields.grid), entity.fields.width, entity.fields.height) }
}

export const saveMap = (entity: Entity, grid: MapGrid) =>
  saveEntity({ id: entity.id, campaignId: entity.campaignId, kind: 'map', name: entity.name, fields: { ...entity.fields, grid } })

export const turnKey = (c: Combat) => `${c.round}:${c.activeId}`

/** The tracker entry a token stands for, if any. */
export function combatantOf(t: MapToken, c: Combat): Combatant | undefined {
  if (t.ref?.kind === 'combatant') return c.combatants.find((x) => x.id === t.ref!.id)
  if (t.ref?.kind === 'character') return c.combatants.find((x) => x.pc?.id === t.ref!.id)
  return undefined
}

/** Feet already moved: a token whose combat turn has just begun has moved 0 ft. */
export function usedFt(t: MapToken, c: Combat): number {
  const x = combatantOf(t, c)
  if (x && c.activeId === x.id && t.turn !== turnKey(c)) return 0
  return t.used
}

/** Tokens for the party and every creature in the fight that isn't on the map yet. */
export function withCombatTokens(g: MapGrid, c: Combat, party: Entity[], foeSpeed: (x: Combatant) => number): { grid: MapGrid; added: string[] } {
  let grid = g
  const added: string[] = []
  const has = (kind: 'character' | 'combatant', id: string) => grid.tokens.some((t) => t.ref?.kind === kind && t.ref.id === id)
  const add = (label: string, color: string, speed: number, ref: MapToken['ref'], near: { x: number; y: number }) => {
    const spot = freeSquare(grid, near.x, near.y)
    if (!spot) return
    const id = Math.random().toString(36).slice(2, 10)
    grid = { ...grid, tokens: [...grid.tokens, { id, label, color, speed, used: 0, ref, ...spot }] }
    added.push(label)
  }
  // The party gathers on the left, their foes on the right.
  const left = { x: Math.floor(g.w / 4), y: Math.floor(g.h / 2) }
  const right = { x: Math.floor((g.w * 3) / 4), y: Math.floor(g.h / 2) }
  for (const p of party) {
    if (!has('character', p.id)) add(p.name, PARTY_COLOR, walkSpeed(p.fields.speed), { kind: 'character', id: p.id }, left)
  }
  for (const x of c.combatants) {
    if (x.pc) continue
    if (!has('combatant', x.id)) add(x.name, x.player ? PARTY_COLOR : FOE_COLOR, foeSpeed(x), { kind: 'combatant', id: x.id }, right)
  }
  return { grid, added }
}

const pos = (t: { x: number; y: number }) => `(${t.x + 1},${t.y + 1})`

/** One line per token, with movement left, and how far each side is from the other. */
export function mapSummary(name: string, g: MapGrid, c: Combat): string {
  const lines = [`Battle map "${name}": ${g.w} × ${g.h} squares of ${SQUARE_FT} ft; positions are (column,row) from the top left (1,1).`]
  if (!g.tokens.length) return `${lines[0]}\nNo tokens on it yet.`
  for (const t of g.tokens) {
    const x = combatantOf(t, c)
    const down = x && x.hp !== null && x.hp <= 0 ? ', down' : ''
    const hidden = t.hidden ? ', hidden from the players' : ''
    lines.push(`- ${t.label} at ${pos(t)}, speed ${t.speed} ft, ${Math.max(0, t.speed - usedFt(t, c))} ft of movement left${down}${hidden}`)
  }
  const friends = g.tokens.filter((t) => t.ref?.kind === 'character' || t.color === PARTY_COLOR)
  const foes = g.tokens.filter((t) => !friends.includes(t))
  if (friends.length && foes.length) {
    lines.push(
      'Distances: ' +
        friends.map((f) => `${f.label}: ${foes.map((o) => `${o.label} ${distanceFt(f, o)} ft`).join(', ')}`).join('; '),
    )
  }
  return lines.join('\n')
}

/** The whole map drawn in letters, for the AI. */
export function mapPicture(name: string, g: MapGrid, c: Combat): string {
  const marks = new Map<number, string>()
  const legend: string[] = []
  g.tokens.forEach((t, i) => {
    const ch = i < 9 ? String(i + 1) : String.fromCharCode(97 + i - 9)
    marks.set(t.y * g.w + t.x, ch)
    legend.push(`${ch} = ${t.label}`)
  })
  const rows: string[] = []
  for (let y = 0; y < g.h; y++) {
    let row = `${String(y + 1).padStart(2)} `
    for (let x = 0; x < g.w; x++) row += marks.get(y * g.w + x) ?? tileAt(g, x, y).ch
    rows.push(row)
  }
  const used = new Set(g.tiles)
  const key = TILES.filter((t) => used.has(t.ch)).map((t) => {
    const how = t.cost === null ? ' (blocks)' : t.cost === 2 ? ' (difficult)' : ''
    const secret = t.looksLike ? `, secret: players see ${tileDef(t.looksLike).label.toLowerCase()} until they find it` : ''
    return `${t.ch} ${t.label.toLowerCase()}${how}${secret}`
  })
  const notes = sortedNotes(g).map((n) => `- ${n.label} at ${pos(n)}${n.text.trim() ? `: ${n.text.trim().replace(/\s+/g, ' ')}` : ''}`)
  const fog = g.fog ? g.fog.split('').filter((f) => f === '1').length : 0
  return [
    mapSummary(name, g, c),
    `Map (row number, then one character per column):`,
    rows.join('\n'),
    `Tiles: ${key.join(', ')}`,
    legend.length ? `Tokens: ${legend.join(', ')}` : '',
    notes.length ? `Keyed areas and DM notes (for you only; don't read them out word for word or give away secrets):\n${notes.join('\n')}` : '',
    fog ? `${fog} of ${g.w * g.h} squares are still under fog of war (the players haven't seen them).` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

export interface MoveResult {
  grid: MapGrid
  text: string
  moved: number
}

/**
 * Move a token by the map's rules, as far as its movement allows: to a square, or toward another token
 * (stopping next to it). Returns null with a reason if it can't.
 */
export function moveToken(
  g: MapGrid,
  c: Combat,
  t: MapToken,
  goal: { x: number; y: number } | { toward: MapToken },
  dash = false,
): MoveResult | string {
  const left = Math.max(0, t.speed * (dash ? 2 : 1) - usedFt(t, c))
  const r = reach(g, t, left)
  let best: number | null = null
  if ('toward' in goal) {
    const o = goal.toward
    let bestScore = Infinity
    for (const [i, cost] of r.cost) {
      const x = i % g.w
      const y = Math.floor(i / g.w)
      if (g.tokens.some((k) => k.id !== t.id && k.x === x && k.y === y)) continue
      const score = distanceFt({ x, y }, o) * 1000 + cost
      if (score < bestScore) {
        bestScore = score
        best = i
      }
    }
  } else {
    if (goal.x < 0 || goal.y < 0 || goal.x >= g.w || goal.y >= g.h) return `(${goal.x + 1},${goal.y + 1}) is off the map, which is ${g.w} × ${g.h}.`
    const i = goal.y * g.w + goal.x
    if (tileAt(g, goal.x, goal.y).cost === null) return `${pos(goal)} is a ${tileAt(g, goal.x, goal.y).label.toLowerCase()}; nobody can stand there.`
    if (g.tokens.some((k) => k.id !== t.id && k.x === goal.x && k.y === goal.y)) return `Someone is already at ${pos(goal)}.`
    if (!r.cost.has(i)) return `${t.label} can't reach ${pos(goal)} with ${left} ft of movement left (it is ${distanceFt(t, goal)} ft away in a straight line).`
    best = i
  }
  if (best === null) return `${t.label} can't move.`
  const moved = r.cost.get(best) ?? 0
  const x = best % g.w
  const y = Math.floor(best / g.w)
  const tokens = g.tokens.map((k) => (k.id === t.id ? { ...k, x, y, used: usedFt(t, c) + moved, turn: turnKey(c) } : k))
  const target = 'toward' in goal ? `, ${distanceFt({ x, y }, goal.toward)} ft from ${goal.toward.label}` : ''
  return {
    grid: { ...g, tokens },
    moved,
    text: moved ? `${t.label} moves ${moved} ft to ${pos({ x, y })}${target}; ${left - moved} ft of movement left.` : `${t.label} stays at ${pos(t)}${target}.`,
  }
}
