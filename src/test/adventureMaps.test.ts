import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ADVENTURES, buildCampaign } from '../adventures'
import { MAP_PLANS, adventureMap } from '../adventures/maps'
import type { MapGrid } from '../data/types'
import { reviveGrid, tileAt } from '../tools/map'

const campaigns = ADVENTURES.filter((a) => a.format === 'Campaign')

/** Squares reachable on foot from `from`; all stairs and portals count as joined (they lead to the boxed places). */
function reachable(g: MapGrid, from: { x: number; y: number }): Set<number> {
  const seen = new Set<number>([from.y * g.w + from.x])
  const links = [...g.tiles].flatMap((ch, i) => ('<>@'.includes(ch) ? [i] : []))
  const stack = [from.y * g.w + from.x]
  let linked = false
  while (stack.length) {
    const i = stack.pop()!
    const x = i % g.w
    const y = Math.floor(i / g.w)
    const next: number[] = []
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && y + dy >= 0 && x + dx < g.w && y + dy < g.h) next.push((y + dy) * g.w + x + dx)
    if (!linked && links.includes(i)) {
      linked = true
      next.push(...links)
    }
    for (const n of next) {
      if (seen.has(n) || tileAt(g, n % g.w, Math.floor(n / g.w)).cost === null) continue
      seen.add(n)
      stack.push(n)
    }
  }
  return seen
}

describe('the holiday campaigns’ full maps', () => {
  it('has one for every holiday campaign', () => {
    expect(campaigns.length).toBe(20)
    for (const a of campaigns) expect(MAP_PLANS[a.id], a.id).toBeTruthy()
    for (const id of Object.keys(MAP_PLANS)) expect(campaigns.map((a) => a.id)).toContain(id)
  })

  for (const a of campaigns) {
    it(`${a.title}: every place, numbered, reachable, and the same every time`, () => {
      const m = adventureMap(a, (k) => k)!
      const g = m.grid
      expect(reviveGrid(g)).toEqual(g)
      expect(m.width).toBeLessThanOrEqual(100)
      const notes = g.notes!
      for (const l of a.locations) expect(notes.some((n) => n.id === `loc-${l.key}`), `${a.id}: ${l.key}`).toBe(true)
      expect(new Set(notes.map((n) => n.y * g.w + n.x)).size).toBe(notes.length)
      for (const e of a.encounters) if (e.location) expect(notes.find((n) => n.id === `loc-${e.location}`)!.text).toContain(e.name)
      // Starting place visible, the rest under fog.
      const start = notes.find((n) => n.id === `loc-${a.chapters[0].scenes[0].location}`)!
      expect(g.fog![start.y * g.w + start.x]).toBe('0')
      expect(g.fog!.includes('1')).toBe(true)
      const seen = reachable(g, start)
      for (const n of notes) expect(seen.has(n.y * g.w + n.x), `${a.id}: can't reach note ${n.label} (${n.text.slice(0, 40)}) at ${n.x},${n.y}`).toBe(true)
      expect(adventureMap(a, (k) => k)).toEqual(m)
    })
  }

  it('comes with the campaign when the adventure starts, monsters named', () => {
    const a = campaigns[0]
    const srd = { monsters: JSON.parse(readFileSync('public/srd/monsters.json', 'utf8')), items: JSON.parse(readFileSync('public/srd/magic-items.json', 'utf8')) }
    const { entities } = buildCampaign(a, srd, { now: 1 })
    const map = entities.find((e) => e.kind === 'map')!
    expect(map.name).toBe(`${a.title}: full map`)
    expect(map.fields.location).toBe(entities.find((e) => e.kind === 'location' && e.name === a.locations[0].name)!.id)
    const grid = map.fields.grid as MapGrid
    expect(grid.notes!.some((n) => n.text.includes('⚔️'))).toBe(true)
    expect(entities.filter((e) => e.kind === 'map')).toHaveLength(1)
    expect(buildCampaign(ADVENTURES.find((x) => x.format === 'One-shot')!, srd).entities.some((e) => e.kind === 'map')).toBe(false)
  })
})
