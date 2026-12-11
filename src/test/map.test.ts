import { describe, expect, it } from 'vitest'
import type { MapGrid, MapToken } from '../data/types'
import { distanceFt, emptyGrid, freeSquare, initials, paint, pathTo, randomDungeon, reach, reviveGrid, sized, walkSpeed } from '../tools/map'

const tok = (x: number, y: number, extra: Partial<MapToken> = {}): MapToken => ({ id: 'a', label: 'Ana', color: '#e8c170', x, y, speed: 30, used: 0, ...extra })
const at = (g: MapGrid, x: number, y: number) => y * g.w + x

describe('battle map movement', () => {
  it('reaches 6 squares in any direction with 30 ft (diagonals cost 5 ft)', () => {
    const g = emptyGrid(20, 20)
    const r = reach(g, tok(10, 10), 30)
    expect(r.cost.get(at(g, 16, 16))).toBe(30)
    expect(r.cost.has(at(g, 17, 10))).toBe(false)
    expect(pathTo(r, at(g, 16, 16))).toHaveLength(7)
  })

  it('goes round walls and pays double for difficult terrain', () => {
    let g = emptyGrid(10, 10)
    for (let y = 0; y < 9; y++) g = paint(g, 5, y, '#')
    // Straight through is 10 ft, but the wall forces a trip down to row 9 and back.
    expect(reach(g, tok(4, 0), 100).cost.get(at(g, 6, 0))).toBe(5 * 18)
    expect(reach(g, tok(4, 0), 60).cost.has(at(g, 6, 0))).toBe(false)
    let w = emptyGrid(10, 1)
    w = paint(w, 1, 0, '~')
    expect(reach(w, tok(0, 0), 30).cost.get(at(w, 2, 0))).toBe(15)
  })

  it("can't squeeze diagonally between two walls", () => {
    let g = emptyGrid(3, 3)
    g = paint(paint(g, 1, 0, '#'), 0, 1, '#')
    const r = reach(g, tok(0, 0), 30)
    expect(r.cost.size).toBe(1)
  })

  it('treats other creatures as difficult terrain and never ends on them', () => {
    const g: MapGrid = { ...emptyGrid(5, 1), tokens: [tok(0, 0), tok(1, 0, { id: 'b', label: 'Goblin' })] }
    const r = reach(g, g.tokens[0], 30)
    expect(r.cost.get(at(g, 1, 0))).toBe(10)
    expect(r.cost.get(at(g, 2, 0))).toBe(15)
  })
})

describe('map helpers', () => {
  it('resizes, keeping tiles and moving tokens inside', () => {
    const g = { ...paint(emptyGrid(10, 10), 2, 2, '#'), tokens: [tok(9, 9)] }
    const s = sized(g, 6, 4)
    expect(s.tiles).toHaveLength(24)
    expect(s.tiles[2 * 6 + 2]).toBe('#')
    expect(s.tokens[0]).toMatchObject({ x: 5, y: 3 })
    expect(sized(g, 100, 1).w).toBe(40)
  })

  it('reads speeds, distances and initials', () => {
    expect(walkSpeed('30 ft., fly 60 ft.')).toBe(30)
    expect(walkSpeed('')).toBe(30)
    expect(distanceFt({ x: 0, y: 0 }, { x: 3, y: 5 })).toBe(25)
    expect(initials('Giant Rat 2')).toBe('G2')
    expect(initials('Rhogar')).toBe('R')
  })

  it('finds a free square and builds a random dungeon with open floor', () => {
    expect(randomDungeon(20, 20, () => 1).tiles).toHaveLength(400)
    const real = randomDungeon(24, 24)
    expect(real.tiles.includes('.')).toBe(true)
    expect(freeSquare(real, 12, 12)).not.toBeNull()
  })

  it('cleans up bad saved maps', () => {
    expect(reviveGrid('nope')).toBeNull()
    const g = reviveGrid({ w: 4, h: 4, tiles: '#Z', tokens: [{ id: 't', x: 9, y: 9, color: 'red' }, { bad: true }] })!
    expect(g.tiles).toBe('#' + '.'.repeat(15))
    expect(g.tokens).toHaveLength(1)
    expect(g.tokens[0]).toMatchObject({ x: 3, y: 3, color: '#e8c170', speed: 30 })
  })
})
