import type { MapGrid, MapToken } from '../data/types'
import { type Rng, secureRng } from './rng'

/** Battle map rules: 5-foot squares, diagonals cost the same as straight moves (SRD 5.2). */

export type TileGroup = 'Basics' | 'Doors' | 'Features' | 'Terrain' | 'Traps & magic'
export const TILE_GROUPS: TileGroup[] = ['Basics', 'Doors', 'Features', 'Terrain', 'Traps & magic']

export interface TileDef {
  ch: string
  label: string
  color: string
  /** Movement cost multiplier, or null where nobody can walk. */
  cost: 1 | 2 | null
  /** Optional symbol drawn on the tile. */
  mark?: string
  group: TileGroup
  /** A secret: the tile the players see until they find it. */
  looksLike?: string
}

export const TILES: TileDef[] = [
  { ch: '.', label: 'Floor', color: '#8a7354', cost: 1, group: 'Basics' },
  { ch: '#', label: 'Wall', color: '#1c140e', cost: null, group: 'Basics' },
  { ch: ':', label: 'Rubble', color: '#6e6256', cost: 2, mark: '∴', group: 'Basics' },
  { ch: '<', label: 'Stairs up', color: '#a08a6a', cost: 1, mark: '▲', group: 'Basics' },
  { ch: '>', label: 'Stairs down', color: '#66543c', cost: 1, mark: '▼', group: 'Basics' },
  { ch: 'W', label: 'Crawlway', color: '#5c4a36', cost: 2, mark: '⋯', group: 'Basics' },
  { ch: '+', label: 'Door', color: '#a8692e', cost: 1, mark: '▯', group: 'Doors' },
  { ch: 'K', label: 'Locked door', color: '#7a4a22', cost: null, mark: '▮', group: 'Doors' },
  { ch: 'S', label: 'Secret door', color: '#3b2a1c', cost: 1, mark: 'S', group: 'Doors', looksLike: '#' },
  { ch: 'F', label: 'False door', color: '#5e3d22', cost: null, mark: '⊠', group: 'Doors', looksLike: '+' },
  { ch: 'P', label: 'Portcullis', color: '#4a4a52', cost: null, mark: '‖', group: 'Doors' },
  { ch: '?', label: 'Illusory wall', color: '#33283a', cost: 1, mark: '?', group: 'Doors', looksLike: '#' },
  { ch: 'I', label: 'Pillar', color: '#5a5048', cost: null, mark: '●', group: 'Features' },
  { ch: 'A', label: 'Statue', color: '#7d7d86', cost: null, mark: '♜', group: 'Features' },
  { ch: '=', label: 'Altar', color: '#5d4630', cost: null, mark: '⊓', group: 'Features' },
  { ch: 'N', label: 'Table / bench', color: '#6b4a2b', cost: 2, mark: '▬', group: 'Features' },
  { ch: 'Q', label: 'Gravestone', color: '#77756f', cost: null, mark: '✝', group: 'Features' },
  { ch: 'C', label: 'Chest / coffin', color: '#7b5a2e', cost: 2, mark: '▭', group: 'Features' },
  { ch: 'E', label: 'Lever / button', color: '#8a7354', cost: 1, mark: '⊙', group: 'Features' },
  { ch: '~', label: 'Water', color: '#3f6f8f', cost: 2, mark: '≈', group: 'Terrain' },
  { ch: 'T', label: 'Trees', color: '#4c6b3a', cost: 2, mark: '♣', group: 'Terrain' },
  { ch: ',', label: 'Grass', color: '#6f7d44', cost: 1, group: 'Terrain' },
  { ch: 'R', label: 'Road / cobbles', color: '#8d877a', cost: 1, group: 'Terrain' },
  { ch: 'G', label: 'Sand / mud', color: '#b79a62', cost: 1, group: 'Terrain' },
  { ch: 'Z', label: 'Snow', color: '#d9dfe4', cost: 1, group: 'Terrain' },
  { ch: 'J', label: 'Ice', color: '#9fc4d6', cost: 2, mark: '◇', group: 'Terrain' },
  { ch: 'V', label: 'Hedge / fence', color: '#3d5a2a', cost: null, mark: '≡', group: 'Terrain' },
  { ch: 'L', label: 'Lava / fire', color: '#c4501f', cost: 2, mark: '♨', group: 'Terrain' },
  { ch: 'M', label: 'Mist / darkness', color: '#4a4558', cost: 1, mark: '░', group: 'Terrain' },
  { ch: 'O', label: 'Pit', color: '#050302', cost: null, mark: '○', group: 'Terrain' },
  { ch: '^', label: 'Hazard', color: '#9b3d2c', cost: 1, mark: '!', group: 'Traps & magic' },
  { ch: 'X', label: 'Hidden trap', color: '#8f5a3c', cost: 1, mark: '✕', group: 'Traps & magic', looksLike: '.' },
  { ch: '@', label: 'Portal', color: '#5b3f8c', cost: 1, mark: '◎', group: 'Traps & magic' },
  { ch: '*', label: 'Magic / glyph', color: '#3f7d6e', cost: 1, mark: '✦', group: 'Traps & magic' },
]
const BY_CH = new Map(TILES.map((t) => [t.ch, t]))
export const tileDef = (ch: string): TileDef => BY_CH.get(ch) ?? TILES[0]
export const tileAt = (g: MapGrid, x: number, y: number): TileDef => tileDef(g.tiles[y * g.w + x])
/** Tiles that sit in a wall line, which the room tool leaves alone. */
const IN_WALL = new Set(['+', 'K', 'S', 'F', 'P', '?'])

export const SQUARE_FT = 5
export const MIN_SIZE = 4
export const MAX_SIZE = 100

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
  let fog = ''
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const inside = x < g.w && y < g.h
      tiles += inside ? (g.tiles[y * g.w + x] ?? '.') : '.'
      // New squares start hidden if the map uses fog at all.
      if (g.fog) fog += inside ? (g.fog[y * g.w + x] ?? '0') : '1'
    }
  }
  const inside = <T extends { x: number; y: number }>(t: T) => ({ ...t, x: Math.min(w - 1, t.x), y: Math.min(h - 1, t.y) })
  const out: MapGrid = { ...g, w, h, tiles, tokens: g.tokens.map(inside) }
  if (g.notes) out.notes = g.notes.map(inside)
  if (g.fog) out.fog = fog
  return out
}

export function paint(g: MapGrid, x: number, y: number, ch: string): MapGrid {
  if (x < 0 || y < 0 || x >= g.w || y >= g.h) return g
  const i = y * g.w + x
  if (g.tiles[i] === ch) return g
  return { ...g, tiles: g.tiles.slice(0, i) + ch + g.tiles.slice(i + 1) }
}

const box = (a: { x: number; y: number }, b: { x: number; y: number }, g: MapGrid) => ({
  x0: Math.max(0, Math.min(a.x, b.x)),
  y0: Math.max(0, Math.min(a.y, b.y)),
  x1: Math.min(g.w - 1, Math.max(a.x, b.x)),
  y1: Math.min(g.h - 1, Math.max(a.y, b.y)),
})

/** Fill a rectangle (corners in either order) with one tile. */
export function paintRect(g: MapGrid, a: { x: number; y: number }, b: { x: number; y: number }, ch: string): MapGrid {
  const { x0, y0, x1, y1 } = box(a, b, g)
  const t = g.tiles.split('')
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) t[y * g.w + x] = ch
  return { ...g, tiles: t.join('') }
}

/** A room: walls round the edge of the rectangle and `floor` inside. Doors already in the wall line stay. */
export function paintRoom(g: MapGrid, a: { x: number; y: number }, b: { x: number; y: number }, floor = '.'): MapGrid {
  const { x0, y0, x1, y1 } = box(a, b, g)
  const t = g.tiles.split('')
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * g.w + x
      const edge = x === x0 || y === y0 || x === x1 || y === y1
      if (!edge) t[i] = floor
      else if (!IN_WALL.has(t[i])) t[i] = '#'
    }
  }
  return { ...g, tiles: t.join('') }
}

/** Paint-bucket: every square joined (side by side) to (x, y) with the same tile becomes `ch`. */
export function floodFill(g: MapGrid, x: number, y: number, ch: string): MapGrid {
  if (x < 0 || y < 0 || x >= g.w || y >= g.h) return g
  const from = g.tiles[y * g.w + x]
  if (from === ch) return g
  const t = g.tiles.split('')
  const stack = [y * g.w + x]
  while (stack.length) {
    const i = stack.pop()!
    if (t[i] !== from) continue
    t[i] = ch
    const cx = i % g.w
    if (cx > 0) stack.push(i - 1)
    if (cx < g.w - 1) stack.push(i + 1)
    if (i >= g.w) stack.push(i - g.w)
    if (i < g.w * (g.h - 1)) stack.push(i + g.w)
  }
  return { ...g, tiles: t.join('') }
}

/** The map as the players know it: secret doors look like wall, hidden traps like floor, and so on. */
export function playerGrid(g: MapGrid): MapGrid {
  let tiles = ''
  for (const ch of g.tiles) tiles += BY_CH.get(ch)?.looksLike ?? ch
  return tiles === g.tiles ? g : { ...g, tiles }
}

/** Whether the players have not seen this square yet. */
export const fogged = (g: MapGrid, x: number, y: number) => g.fog?.[y * g.w + x] === '1'

/** Hide (fog) or reveal a rectangle of squares. */
export function setFog(g: MapGrid, a: { x: number; y: number }, b: { x: number; y: number }, hidden: boolean): MapGrid {
  const { x0, y0, x1, y1 } = box(a, b, g)
  const f = (g.fog ?? '0'.repeat(g.w * g.h)).split('')
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) f[y * g.w + x] = hidden ? '1' : '0'
  return { ...g, fog: f.join('') }
}

/** Fog the whole map, or clear the fog entirely. */
export const fogAll = (g: MapGrid, hidden: boolean): MapGrid => {
  if (hidden) return { ...g, fog: '1'.repeat(g.w * g.h) }
  const { fog: _, ...rest } = g
  return rest
}

/** The next free key for a note: one more than the highest number used so far. */
export function nextNoteLabel(g: MapGrid): string {
  const nums = (g.notes ?? []).map((n) => Number(n.label)).filter((n) => Number.isInteger(n))
  return String(nums.length ? Math.max(...nums) + 1 : 1)
}

export const noteAt = (g: MapGrid, x: number, y: number) => g.notes?.find((n) => n.x === x && n.y === y)

/** Notes in key order: 1, 2, … 10, then letters. */
export const sortedNotes = (g: MapGrid) =>
  [...(g.notes ?? [])].sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }) || a.y - b.y || a.x - b.x)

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
  let tiles = ''
  for (const ch of (o.tiles.slice(0, w * h) + '.'.repeat(w * h)).slice(0, w * h)) tiles += BY_CH.has(ch) ? ch : '.'
  const clampX = (n: number) => Math.min(w - 1, Math.max(0, Math.trunc(n)))
  const clampY = (n: number) => Math.min(h - 1, Math.max(0, Math.trunc(n)))
  const tokens: MapToken[] = (Array.isArray(o.tokens) ? o.tokens : [])
    .filter((t): t is Record<string, unknown> => !!t && typeof t === 'object')
    .filter((t) => typeof t.id === 'string' && typeof t.x === 'number' && typeof t.y === 'number')
    .map((t) => ({
      id: t.id as string,
      label: typeof t.label === 'string' ? t.label : '?',
      color: typeof t.color === 'string' && /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#e8c170',
      x: clampX(t.x as number),
      y: clampY(t.y as number),
      speed: typeof t.speed === 'number' && t.speed >= 0 ? Math.min(240, t.speed) : 30,
      used: typeof t.used === 'number' && t.used >= 0 ? t.used : 0,
      ...(typeof t.turn === 'string' ? { turn: t.turn } : {}),
      ...(t.ref && typeof t.ref === 'object' && typeof (t.ref as { id?: unknown }).id === 'string'
        ? { ref: { kind: (t.ref as { kind?: unknown }).kind === 'combatant' ? ('combatant' as const) : ('character' as const), id: (t.ref as { id: string }).id } }
        : {}),
      ...(t.hidden === true ? { hidden: true } : {}),
    }))
  const out: MapGrid = { w, h, tiles, tokens }
  if (Array.isArray(o.notes)) {
    out.notes = o.notes
      .filter((n): n is Record<string, unknown> => !!n && typeof n === 'object')
      .filter((n) => typeof n.id === 'string' && typeof n.x === 'number' && typeof n.y === 'number')
      .map((n) => ({
        id: n.id as string,
        x: clampX(n.x as number),
        y: clampY(n.y as number),
        label: typeof n.label === 'string' ? n.label.slice(0, 4) : '?',
        text: typeof n.text === 'string' ? n.text : '',
      }))
  }
  if (typeof o.fog === 'string') out.fog = (o.fog.slice(0, w * h) + '0'.repeat(w * h)).slice(0, w * h).replace(/[^01]/g, '0')
  return out
}
