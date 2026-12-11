import type { MapGrid, MapToken } from '../data/types'
import { type Rng, secureRng } from './rng'

/** Battle map rules: 5-foot squares, diagonals cost the same as straight moves (SRD 5.2). */

export interface TileDef {
  ch: string
  label: string
  color: string
  /** Movement cost multiplier, or null where nobody can walk. */
  cost: 1 | 2 | null
  /** Optional symbol drawn on the tile. */
  mark?: string
}

export const TILES: TileDef[] = [
  { ch: '.', label: 'Floor', color: '#8a7354', cost: 1 },
  { ch: '#', label: 'Wall', color: '#1c140e', cost: null },
  { ch: '+', label: 'Door', color: '#a8692e', cost: 1, mark: '▯' },
  { ch: ':', label: 'Rubble', color: '#6e6256', cost: 2, mark: '∴' },
  { ch: '~', label: 'Water', color: '#3f6f8f', cost: 2, mark: '≈' },
  { ch: 'T', label: 'Trees', color: '#4c6b3a', cost: 2, mark: '♣' },
  { ch: '^', label: 'Hazard', color: '#9b3d2c', cost: 1, mark: '!' },
  { ch: 'O', label: 'Pit', color: '#050302', cost: null, mark: '○' },
  { ch: ',', label: 'Grass', color: '#6f7d44', cost: 1 },
]
const BY_CH = new Map(TILES.map((t) => [t.ch, t]))
export const tileAt = (g: MapGrid, x: number, y: number): TileDef => BY_CH.get(g.tiles[y * g.w + x]) ?? TILES[0]

export const SQUARE_FT = 5
export const MIN_SIZE = 4
export const MAX_SIZE = 40

const clampSize = (n: unknown, fallback: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.trunc(n))) : fallback

export function emptyGrid(w = 16, h = 16, tile = '.'): MapGrid {
  return { w, h, tiles: tile.repeat(w * h), tokens: [] }
}

/** A grid of exactly w × h: tiles are kept where they fit, and tokens moved inside. */
export function sized(g: MapGrid | null | undefined, wIn: unknown, hIn: unknown): MapGrid {
  const w = clampSize(wIn, g?.w ?? 16)
  const h = clampSize(hIn, g?.h ?? 16)
  if (!g) return emptyGrid(w, h)
  if (g.w === w && g.h === h && g.tiles.length === w * h) return g
  let tiles = ''
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) tiles += x < g.w && y < g.h ? (g.tiles[y * g.w + x] ?? '.') : '.'
  }
  const tokens = g.tokens.map((t) => ({ ...t, x: Math.min(w - 1, t.x), y: Math.min(h - 1, t.y) }))
  return { ...g, w, h, tiles, tokens }
}

export function paint(g: MapGrid, x: number, y: number, ch: string): MapGrid {
  if (x < 0 || y < 0 || x >= g.w || y >= g.h) return g
  const i = y * g.w + x
  if (g.tiles[i] === ch) return g
  return { ...g, tiles: g.tiles.slice(0, i) + ch + g.tiles.slice(i + 1) }
}

export const tokenAt = (g: MapGrid, x: number, y: number) => g.tokens.find((t) => t.x === x && t.y === y)

export interface Reach {
  /** Cost in feet to reach each square, by index (y * w + x). */
  cost: Map<number, number>
  /** The square each one is reached from, for drawing the path. */
  prev: Map<number, number>
}

/**
 * Every square a token can reach with `feet` of movement. Walls and pits block; rubble, water and trees
 * (and squares with other creatures in) cost double. It can't squeeze diagonally between two walls.
 */
export function reach(g: MapGrid, token: MapToken, feet: number): Reach {
  const start = token.y * g.w + token.x
  const cost = new Map<number, number>([[start, 0]])
  const prev = new Map<number, number>()
  const occupied = new Set(g.tokens.filter((t) => t.id !== token.id).map((t) => t.y * g.w + t.x))
  const open = (x: number, y: number) => x >= 0 && y >= 0 && x < g.w && y < g.h && tileAt(g, x, y).cost !== null
  // Costs are small whole multiples of 5, so a simple bucket queue is enough.
  const queue: number[][] = [[start]]
  for (let c = 0; c < queue.length; c++) {
    for (const i of queue[c] ?? []) {
      if (cost.get(i) !== c * SQUARE_FT) continue
      const x = i % g.w
      const y = Math.floor(i / g.w)
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue
          const nx = x + dx
          const ny = y + dy
          if (!open(nx, ny)) continue
          if (dx && dy && !open(x + dx, y) && !open(x, y + dy)) continue
          const ni = ny * g.w + nx
          const step = (tileAt(g, nx, ny).cost === 2 || occupied.has(ni) ? 2 : 1) * SQUARE_FT
          const total = c * SQUARE_FT + step
          if (total > feet) continue
          if (total < (cost.get(ni) ?? Infinity)) {
            cost.set(ni, total)
            prev.set(ni, i)
            const bucket = total / SQUARE_FT
            ;(queue[bucket] ??= []).push(ni)
          }
        }
      }
    }
  }
  return { cost, prev }
}

/** Squares from the token to `target`, start included. */
export function pathTo(r: Reach, target: number): number[] {
  if (!r.cost.has(target)) return []
  const path = [target]
  let at = target
  while (r.prev.has(at)) {
    at = r.prev.get(at)!
    path.push(at)
  }
  return path.reverse()
}

/** Straight-line distance in feet (diagonals count as 5 ft), ignoring walls. */
export const distanceFt = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) * SQUARE_FT

/** Speed in feet from text like "30 ft., fly 60 ft." (walking speed only). */
export function walkSpeed(text: unknown, fallback = 30): number {
  if (typeof text === 'number' && Number.isFinite(text)) return text
  const m = typeof text === 'string' ? /(\d+)\s*ft/.exec(text) : null
  return m ? Number(m[1]) : fallback
}

/** The nearest square to (x, y) that is walkable and empty, or null if the map is full. */
export function freeSquare(g: MapGrid, x = 0, y = 0): { x: number; y: number } | null {
  for (let r = 0; r < Math.max(g.w, g.h); r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue
        const nx = x + dx
        const ny = y + dy
        if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h) continue
        if (tileAt(g, nx, ny).cost !== null && !tokenAt(g, nx, ny)) return { x: nx, y: ny }
      }
    }
  }
  return null
}

/** Up to two letters for a token: "Giant Rat 2" → "G2", "Ana Brightwood" → "AB". */
export function initials(name: string): string {
  const words = name.replace(/\(.*?\)/g, '').split(/\s+/).filter(Boolean)
  const num = words.length > 1 && /^\d+$/.test(words[words.length - 1]) ? words.pop()! : ''
  const letters = words.map((w) => w[0]).join('')
  return ((num ? letters[0] + num : letters.slice(0, 2)) || '?').toUpperCase().slice(0, 3)
}

/** Walls around the edge, floor inside. */
export function walledRoom(w: number, h: number): MapGrid {
  let tiles = ''
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) tiles += x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.'
  return { w, h, tiles, tokens: [] }
}

/** A quick random dungeon: rooms joined by corridors, with doors and a little rubble and water. */
export function randomDungeon(w: number, h: number, rng: Rng = secureRng): MapGrid {
  const t = Array.from({ length: h }, () => Array<string>(w).fill('#'))
  const rooms: { x: number; y: number; w: number; h: number }[] = []
  for (let tries = 0; tries < 60 && rooms.length < Math.max(2, Math.floor((w * h) / 60)); tries++) {
    const rw = 3 + rng(Math.max(1, Math.min(6, w - 5)))
    const rh = 3 + rng(Math.max(1, Math.min(5, h - 5)))
    if (rw >= w - 2 || rh >= h - 2) continue
    const rx = rng(w - rw - 1)
    const ry = rng(h - rh - 1)
    const clash = rooms.some((r) => rx <= r.x + r.w && rx + rw >= r.x && ry <= r.y + r.h && ry + rh >= r.y)
    if (clash) continue
    rooms.push({ x: rx, y: ry, w: rw, h: rh })
    for (let y = ry; y < ry + rh; y++) for (let x = rx; x < rx + rw; x++) t[y][x] = '.'
  }
  const inRoom = (x: number, y: number) => rooms.some((r) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h)
  const carve = (x: number, y: number) => {
    if (t[y][x] !== '#') return
    // A corridor stepping out of a room gets a door.
    const nextToRoom = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => inRoom(x + dx, y + dy))
    t[y][x] = nextToRoom && rng(3) === 1 ? '+' : '.'
  }
  const centre = (r: (typeof rooms)[number]) => ({ x: r.x + Math.floor(r.w / 2), y: r.y + Math.floor(r.h / 2) })
  for (let i = 1; i < rooms.length; i++) {
    const a = centre(rooms[i - 1])
    const b = centre(rooms[i])
    const horizontalFirst = rng(2) === 1
    let x = a.x
    let y = a.y
    const stepX = () => {
      while (x !== b.x) {
        x += Math.sign(b.x - x)
        carve(x, y)
      }
    }
    const stepY = () => {
      while (y !== b.y) {
        y += Math.sign(b.y - y)
        carve(x, y)
      }
    }
    if (horizontalFirst) {
      stepX()
      stepY()
    } else {
      stepY()
      stepX()
    }
  }
  // A few features inside rooms.
  for (const r of rooms) {
    if (rng(3) === 1) t[r.y + rng(r.h) - 1][r.x + rng(r.w) - 1] = ':'
    if (rng(5) === 1) t[r.y + rng(r.h) - 1][r.x + rng(r.w) - 1] = '~'
  }
  return { w, h, tiles: t.map((row) => row.join('')).join(''), tokens: [] }
}

/** Accepts only a well-formed map (used when reading backups and old saves). */
export function reviveGrid(v: unknown): MapGrid | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null
  const o = v as Record<string, unknown>
  const w = clampSize(o.w, 0)
  const h = clampSize(o.h, 0)
  if (!w || !h || typeof o.tiles !== 'string') return null
  const tiles = (o.tiles.slice(0, w * h) + '.'.repeat(w * h)).slice(0, w * h).replace(/[^.#+:~T^O,]/g, '.')
  const tokens: MapToken[] = (Array.isArray(o.tokens) ? o.tokens : [])
    .filter((t): t is Record<string, unknown> => !!t && typeof t === 'object')
    .filter((t) => typeof t.id === 'string' && typeof t.x === 'number' && typeof t.y === 'number')
    .map((t) => ({
      id: t.id as string,
      label: typeof t.label === 'string' ? t.label : '?',
      color: typeof t.color === 'string' && /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#e8c170',
      x: Math.min(w - 1, Math.max(0, Math.trunc(t.x as number))),
      y: Math.min(h - 1, Math.max(0, Math.trunc(t.y as number))),
      speed: typeof t.speed === 'number' && t.speed >= 0 ? Math.min(240, t.speed) : 30,
      used: typeof t.used === 'number' && t.used >= 0 ? t.used : 0,
      ...(typeof t.turn === 'string' ? { turn: t.turn } : {}),
      ...(t.ref && typeof t.ref === 'object' && typeof (t.ref as { id?: unknown }).id === 'string'
        ? { ref: { kind: (t.ref as { kind?: unknown }).kind === 'combatant' ? ('combatant' as const) : ('character' as const), id: (t.ref as { id: string }).id } }
        : {}),
    }))
  return { w, h, tiles, tokens }
}
