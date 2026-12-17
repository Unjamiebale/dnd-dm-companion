/**
 * A small drawing kit for the adventures' ready-made maps. Every map is drawn from a seed, so the same
 * adventure always gets the same map. Characters are the tiles in tools/map.ts.
 */

export interface Pt {
  x: number
  y: number
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export type Side = 'n' | 's' | 'e' | 'w'

/** Open ground that roads, trees and scatter may draw over. */
const GROUND = new Set([',', '.', 'R', 'G', 'Z', ':', 'T', 'M'])

/** A seeded random number from 0 (included) to 1 (not included). */
function seeded(text: string): () => number {
  let h = 1779033703 ^ text.length
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export class Canvas {
  readonly t: string[]
  /** Where each location was drawn, by its key in the adventure. */
  readonly areas = new Map<string, { rect: Rect; at: Pt }>()
  /** Extra DM notes that aren't one of the adventure's locations. */
  readonly extra: { at: Pt; text: string }[] = []
  private finished = false
  readonly r: () => number
  readonly w: number
  readonly h: number

  constructor(w: number, h: number, seed: string, base = ',') {
    this.w = w
    this.h = h
    this.t = Array.from({ length: w * h }, () => base)
    this.r = seeded(seed)
  }

  // ---------- basics ----------

  /** A whole number from a to b, both included. */
  int(a: number, b: number): number {
    return a + Math.floor(this.r() * (b - a + 1))
  }
  chance(p: number): boolean {
    return this.r() < p
  }
  inside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.w && y < this.h
  }
  get(x: number, y: number): string {
    return this.inside(x, y) ? this.t[y * this.w + x] : '#'
  }
  /** Set one square; with `on`, only if it is now one of those tiles. */
  set(x: number, y: number, ch: string, on?: Set<string> | string | null): void {
    if (!this.inside(x, y)) return
    const now = this.t[y * this.w + x]
    if (on && !(typeof on === 'string' ? on.includes(now) : on.has(now))) return
    this.t[y * this.w + x] = ch
  }
  rect(x: number, y: number, w: number, h: number, ch: string, on?: Set<string> | string | null): void {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, ch, on)
  }
  /** The edge of a rectangle. */
  frame(x: number, y: number, w: number, h: number, ch = '#'): void {
    for (let i = x; i < x + w; i++) {
      this.set(i, y, ch)
      this.set(i, y + h - 1, ch)
    }
    for (let j = y; j < y + h; j++) {
      this.set(x, j, ch)
      this.set(x + w - 1, j, ch)
    }
  }
  /** Sprinkle a tile over part of a rectangle (only over open ground unless `on` says otherwise). */
  scatter(x: number, y: number, w: number, h: number, ch: string, p: number, on: Set<string> | string = GROUND): void {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.chance(p)) this.set(i, j, ch, on)
  }
  /** A rough oval. */
  blob(cx: number, cy: number, rx: number, ry: number, ch: string, rough = 0.2, on?: Set<string> | string | null): void {
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) {
      for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
        if (d <= 1 - rough / 2 || (d <= 1 + rough && this.chance(0.5))) this.set(x, y, ch, on)
      }
    }
  }
  /** A ring (for stone circles and round towers). */
  ring(cx: number, cy: number, radius: number, ch: string, step = 1): void {
    const n = Math.max(8, Math.round(2 * Math.PI * radius))
    for (let i = 0; i < n; i += step) {
      const a = (i / n) * Math.PI * 2
      this.set(Math.round(cx + Math.cos(a) * radius), Math.round(cy + Math.sin(a) * radius), ch)
    }
  }
  /** A line `width` squares thick through the points, wandering a little if `wobble` > 0. `on` null draws over anything. */
  path(points: Pt[], ch: string, width = 1, on: Set<string> | string | null = GROUND, wobble = 0): void {
    for (let k = 1; k < points.length; k++) {
      const a = points[k - 1]
      const b = points[k]
      const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), 1)
      let drift = 0
      for (let s = 0; s <= steps; s++) {
        if (wobble && s % 3 === 0) drift = Math.max(-wobble, Math.min(wobble, drift + this.int(-1, 1)))
        const x = Math.round(a.x + ((b.x - a.x) * s) / steps)
        const y = Math.round(a.y + ((b.y - a.y) * s) / steps)
        const horizontal = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)
        for (let d = 0; d < width; d++) {
          const off = d - Math.floor((width - 1) / 2) + drift
          if (horizontal) this.set(x, y + off, ch, on)
          else this.set(x + off, y, ch, on)
        }
      }
    }
  }

  // ---------- keys and notes ----------

  /** Record where a location is; its number goes on the first open square nearest `at` (or the middle). */
  area(key: string, rect: Rect, at?: Pt): void {
    this.areas.set(key, { rect, at: at ?? { x: rect.x + Math.floor(rect.w / 2), y: rect.y + Math.floor(rect.h / 2) } })
  }
  note(at: Pt, text: string): void {
    this.extra.push({ at, text })
  }
  /** Once drawing is done: move every number and note onto a square that can be stood on, two never on one square. */
  finish(): void {
    if (this.finished) return
    this.finished = true
    const used = new Set<number>()
    const place = (p: Pt) => {
      const q = this.open(p, used)
      used.add(q.y * this.w + q.x)
      return q
    }
    for (const a of this.areas.values()) a.at = place(a.at)
    for (const e of this.extra) e.at = place(e.at)
  }
  /** The nearest square to `p` that can be stood on. */
  open(p: Pt, taken = new Set<number>()): Pt {
    const ok = (x: number, y: number) => this.inside(x, y) && !'#KFPIAQ=OV~JTCN'.includes(this.get(x, y)) && !taken.has(y * this.w + x)
    for (let r = 0; r < 20; r++)
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) if ((Math.abs(dx) === r || Math.abs(dy) === r) && ok(p.x + dx, p.y + dy)) return { x: p.x + dx, y: p.y + dy }
    return p
  }

  // ---------- buildings ----------

  /** Walls round a rectangle with `floor` inside. */
  room(x: number, y: number, w: number, h: number, floor = '.'): void {
    this.rect(x, y, w, h, floor)
    this.frame(x, y, w, h)
  }
  /** A door in the middle of one side of a rectangle (or at `along` squares from its corner). */
  door(r: Rect, side: Side, ch = '+', along?: number): Pt {
    const p =
      side === 'n' || side === 's'
        ? { x: r.x + (along ?? Math.floor(r.w / 2)), y: side === 'n' ? r.y : r.y + r.h - 1 }
        : { x: side === 'w' ? r.x : r.x + r.w - 1, y: r.y + (along ?? Math.floor(r.h / 2)) }
    this.set(p.x, p.y, ch)
    return p
  }
  /** The square just outside a door. */
  step(p: Pt, side: Side): Pt {
    return { x: p.x + (side === 'e' ? 1 : side === 'w' ? -1 : 0), y: p.y + (side === 's' ? 1 : side === 'n' ? -1 : 0) }
  }

  /** A cottage or shop: one room with a door, a hearth or a chest, maybe a table. */
  house(x: number, y: number, w: number, h: number, side: Side, opts: { floor?: string; table?: boolean; chest?: boolean } = {}): Pt {
    const r = { x, y, w, h }
    this.room(x, y, w, h, opts.floor ?? '.')
    if (opts.table ?? (w >= 5 && h >= 5)) this.rect(x + Math.floor(w / 2) - 1, y + Math.floor(h / 2), Math.min(3, w - 2), 1, 'N')
    if (opts.chest ?? this.chance(0.4)) this.set(x + 1, y + 1, 'C')
    return this.step(this.door(r, side), side)
  }

  /** A long hall: pillars down both sides, tables, and a stage or altar at the far end. */
  hall(x: number, y: number, w: number, h: number, side: Side, opts: { pillars?: boolean; tables?: boolean; end?: string; floor?: string } = {}): Pt {
    const r = { x, y, w, h }
    this.room(x, y, w, h, opts.floor ?? '.')
    const across = side === 'n' || side === 's'
    if (opts.pillars ?? true) {
      if (across) for (let j = y + 2; j < y + h - 2; j += 3) {
        this.set(x + 2, j, 'I')
        this.set(x + w - 3, j, 'I')
      }
      else for (let i = x + 2; i < x + w - 2; i += 3) {
        this.set(i, y + 2, 'I')
        this.set(i, y + h - 3, 'I')
      }
    }
    if (opts.tables ?? true) {
      if (across) for (let i = x + 4; i < x + w - 4; i += 3) this.rect(i, y + 3, 1, Math.max(1, h - 7), 'N')
      else for (let j = y + 4; j < y + h - 4; j += 3) this.rect(x + 3, j, Math.max(1, w - 7), 1, 'N')
    }
    // The far end from the door.
    const end = opts.end ?? '='
    const far: Side = side === 'n' ? 's' : side === 's' ? 'n' : side === 'e' ? 'w' : 'e'
    const inner = this.step(this.door(r, far, '#'), far === 'n' ? 's' : far === 's' ? 'n' : far === 'e' ? 'w' : 'e')
    this.set(inner.x, inner.y, end)
    return this.step(this.door(r, side), side)
  }

  /** A church: pews, an altar at the east end, a tower at the west, and a churchyard of graves. */
  church(x: number, y: number, w: number, h: number, opts: { ruined?: boolean; yard?: number; tower?: boolean } = {}): Pt {
    const yard = opts.yard ?? 0
    if (yard) {
      this.rect(x - yard, y - yard, w + yard * 2, h + yard * 2, ',', GROUND)
      this.frame(x - yard, y - yard, w + yard * 2, h + yard * 2, 'V')
      for (let j = y - yard + 1; j < y + h + yard - 1; j += 2)
        for (let i = x - yard + 1; i < x + w + yard - 1; i += 2)
          if ((i < x - 1 || i > x + w || j < y - 1 || j > y + h) && this.chance(0.45)) this.set(i, j, 'Q')
    }
    this.room(x, y, w, h, opts.ruined ? ',' : '.')
    for (let i = x + 3; i < x + w - 3; i += 2) {
      this.rect(i, y + 1, 1, Math.floor((h - 3) / 2), 'N')
      this.rect(i, y + h - 1 - Math.floor((h - 3) / 2), 1, Math.floor((h - 3) / 2), 'N')
    }
    this.set(x + w - 2, y + Math.floor(h / 2), '=')
    if (opts.tower ?? true) {
      this.room(x - 3, y + Math.floor(h / 2) - 2, 4, 5)
      this.set(x - 2, y + Math.floor(h / 2) - 1, '<')
      this.set(x, y + Math.floor(h / 2), '.')
    }
    if (opts.ruined) {
      for (let k = 0; k < (w + h) / 2; k++) {
        const edge = this.int(0, 3)
        const i = edge < 2 ? this.int(x + 1, x + w - 2) : edge === 2 ? x : x + w - 1
        const j = edge >= 2 ? this.int(y + 1, y + h - 2) : edge === 0 ? y : y + h - 1
        this.set(i, j, ':')
      }
      this.scatter(x + 1, y + 1, w - 2, h - 2, ':', 0.12, ',N')
    }
    const door = { x: (opts.tower ?? true) ? x - 3 : x, y: y + Math.floor(h / 2) }
    this.set(door.x, door.y, '+')
    if (yard) this.set(x - yard, y + Math.floor(h / 2), 'R')
    return { x: door.x - 1, y: door.y }
  }

  /** A round tower with stairs inside. */
  tower(cx: number, cy: number, radius: number, floor = '.'): void {
    this.blob(cx, cy, radius, radius, floor, 0)
    this.ring(cx, cy, radius, '#')
    this.set(cx, cy, '<')
  }

  /** A mill by water: a waterwheel on one side, gears and sacks inside. */
  mill(x: number, y: number, w: number, h: number, side: Side, wheel: Side): Pt {
    this.room(x, y, w, h)
    this.set(x + Math.floor(w / 2), y + Math.floor(h / 2), 'E')
    this.scatter(x + 1, y + 1, w - 2, h - 2, 'C', 0.15, '.')
    this.set(x + 1, y + h - 2, '>')
    const r = { x, y, w, h }
    const wp = this.door(r, wheel, '#')
    const out = this.step(wp, wheel)
    this.set(out.x, out.y, 'E')
    return this.step(this.door(r, side), side)
  }

  /** A row of market stalls or fairground tents, open on one side. */
  stalls(x: number, y: number, n: number, gap = 1, open: Side = 's', size = 3): void {
    for (let k = 0; k < n; k++) {
      const sx = x + k * (size + gap)
      this.room(sx, y, size, size)
      this.door({ x: sx, y, w: size, h: size }, open, '.')
      this.set(sx + 1, y + 1, this.chance(0.5) ? 'N' : 'C')
    }
  }

  /** Cottages scattered in a rectangle, wherever there is room on open ground. */
  houses(area: Rect, n: number, toward?: Pt, ground = ',GZ'): void {
    let placed = 0
    for (let tries = 0; tries < n * 40 && placed < n; tries++) {
      const w = this.int(4, 6)
      const h = this.int(4, 5)
      const x = this.int(area.x, area.x + area.w - w)
      const y = this.int(area.y, area.y + area.h - h)
      let free = true
      for (let j = y - 1; j <= y + h && free; j++) for (let i = x - 1; i <= x + w && free; i++) if (!ground.includes(this.get(i, j))) free = false
      if (!free) continue
      const c = toward ?? { x: area.x + area.w / 2, y: area.y + area.h / 2 }
      const dx = c.x - (x + w / 2)
      const dy = c.y - (y + h / 2)
      const side: Side = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : dy > 0 ? 's' : 'n'
      this.house(x, y, w, h, side, { table: false })
      placed++
    }
  }

  // ---------- under the ground ----------

  /** A natural cave: rough walls, kept to its largest open space, with a border of rock. */
  cave(x: number, y: number, w: number, h: number, opts: { floor?: string; fill?: number; wall?: string } = {}): Pt[] {
    const floor = opts.floor ?? '.'
    const wall = opts.wall ?? '#'
    let g: boolean[] = []
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g.push(i === 0 || j === 0 || i === w - 1 || j === h - 1 || this.chance(opts.fill ?? 0.42))
    const at = (i: number, j: number) => (i < 0 || j < 0 || i >= w || j >= h ? true : g[j * w + i])
    for (let step = 0; step < 4; step++) {
      const next: boolean[] = []
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          let n = 0
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && at(i + dx, j + dy)) n++
          next.push(i === 0 || j === 0 || i === w - 1 || j === h - 1 || n >= 5 || (n <= 1 && step < 2))
        }
      g = next
    }
    // Keep the biggest open space, so every part of the cave can be reached.
    const seen = new Set<number>()
    let best: number[] = []
    for (let k = 0; k < g.length; k++) {
      if (g[k] || seen.has(k)) continue
      const group: number[] = []
      const stack = [k]
      seen.add(k)
      while (stack.length) {
        const c = stack.pop()!
        group.push(c)
        const ci = c % w
        for (const n of [c - 1, c + 1, c - w, c + w]) {
          if (n < 0 || n >= g.length || g[n] || seen.has(n)) continue
          if ((n === c - 1 && ci === 0) || (n === c + 1 && ci === w - 1)) continue
          seen.add(n)
          stack.push(n)
        }
      }
      if (group.length > best.length) best = group
    }
    const open = new Set(best)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, open.has(j * w + i) ? floor : wall)
    return best.map((k) => ({ x: x + (k % w), y: y + Math.floor(k / w) }))
  }

  /** Rooms joined by passages inside a rectangle of rock: cellars, crypts, tunnels. Returns the rooms. */
  rooms(x: number, y: number, w: number, h: number, n: number, opts: { min?: number; max?: number } = {}): Rect[] {
    this.rect(x, y, w, h, '#')
    const out: Rect[] = []
    const min = opts.min ?? 4
    const max = opts.max ?? 8
    for (let tries = 0; tries < n * 30 && out.length < n; tries++) {
      const rw = this.int(min, max)
      const rh = this.int(min, Math.max(min, max - 2))
      const r = { x: this.int(x + 1, x + w - rw - 1), y: this.int(y + 1, y + h - rh - 1), w: rw, h: rh }
      if (out.some((o) => r.x < o.x + o.w + 1 && o.x < r.x + r.w + 1 && r.y < o.y + o.h + 1 && o.y < r.y + r.h + 1)) continue
      out.push(r)
    }
    out.sort((a, b) => a.x - b.x)
    for (const r of out) this.rect(r.x, r.y, r.w, r.h, '.')
    for (let k = 1; k < out.length; k++) {
      const a = { x: out[k - 1].x + Math.floor(out[k - 1].w / 2), y: out[k - 1].y + Math.floor(out[k - 1].h / 2) }
      const b = { x: out[k].x + Math.floor(out[k].w / 2), y: out[k].y + Math.floor(out[k].h / 2) }
      this.path([a, { x: b.x, y: a.y }, b], '.', 1, '#.')
    }
    return out
  }

  /** A walled box for a place underground or elsewhere, drawn apart from the rest of the map. */
  inset(r: Rect, label: string, at: Pt = { x: r.x + 1, y: r.y + 1 }): void {
    this.rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2, '#')
    this.note(at, label)
  }

  /** Craggy rocks or a cliff edge. */
  rocks(x: number, y: number, w: number, h: number, p = 0.35): void {
    this.scatter(x, y, w, h, ':', p)
    this.scatter(x, y, w, h, '#', p / 3)
  }

  /** Trees over open ground, thicker in clumps, with the odd clearing. */
  forest(x: number, y: number, w: number, h: number, density = 0.5): void {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) {
        const clump = Math.sin(i * 0.7 + this.r()) * Math.cos(j * 0.6) * 0.25
        if (this.chance(density + clump)) this.set(i, j, 'T', ',GZ')
      }
  }

  /** A stretch of river with a little wander. */
  river(points: Pt[], width = 3, ch = '~'): void {
    this.path(points, ch, width, null, 1)
  }

  /** A bridge: road over the water with parapets on each side. */
  bridge(a: Pt, b: Pt): void {
    const horizontal = Math.abs(b.x - a.x) >= Math.abs(b.y - a.y)
    this.path([a, b], 'R', 1, null)
    const side = horizontal ? { x: 0, y: 1 } : { x: 1, y: 0 }
    const along = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))
    for (let s = 1; s < along; s++) {
      const x = Math.round(a.x + ((b.x - a.x) * s) / along)
      const y = Math.round(a.y + ((b.y - a.y) * s) / along)
      this.set(x - side.x, y - side.y, '#', '~J')
      this.set(x + side.x, y + side.y, '#', '~J')
    }
  }

  /** A stone circle: standing stones round an altar. */
  stones(cx: number, cy: number, radius: number): void {
    this.blob(cx, cy, radius + 1, radius + 1, ',', 0)
    this.ring(cx, cy, radius, 'I', 2)
    this.set(cx, cy, '=')
  }

  /** A ship's hull on its side in the water, with a broken gap and a flooded hold. */
  ship(x: number, y: number, len: number, beam: number): Rect {
    const mid = y + Math.floor(beam / 2)
    for (let i = 0; i < len; i++) {
      const half = i < 3 ? i + 1 : Math.floor(beam / 2)
      for (let j = mid - half; j <= mid + half; j++) this.set(x + i, j, j === mid - half || j === mid + half || i === len - 1 || i === 0 ? '#' : '.')
    }
    this.set(x + Math.floor(len / 2), mid - Math.floor(beam / 2), ':')
    this.rect(x + Math.floor(len / 2), mid - 1, Math.floor(len / 2) - 1, 3, '~')
    this.set(x + 4, mid, '>')
    return { x, y: mid - Math.floor(beam / 2), w: len, h: beam }
  }
}
