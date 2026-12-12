import { describe, expect, it } from 'vitest'
import type { MapGrid, MapToken } from '../data/types'
import { TILES, distanceFt, emptyGrid, floodFill, fogAll, fogged, freeSquare, initials, nextNoteLabel, paint, paintRect, paintRoom, pathTo, playerGrid, randomDungeon, reach, reviveGrid, setFog, sized, sortedNotes, walkSpeed } from '../tools/map'
import { mapPicture } from '../tools/mapActions'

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
    expect(sized(g, 200, 1).w).toBe(100)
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

describe('dungeon drawing (secret doors, traps, keys, fog)', () => {
  it('has a unique character for every tile, and each secret looks like a real tile', () => {
    const chars = TILES.map((t) => t.ch)
    expect(new Set(chars).size).toBe(chars.length)
    for (const t of TILES) if (t.looksLike) expect(chars).toContain(t.looksLike)
  })

  it('maps up to 100 squares a side', () => {
    expect(sized(null, 100, 120)).toMatchObject({ w: 100, h: 100 })
  })

  it('draws boxes, rooms that keep their doors, and fills areas', () => {
    let g = paintRect(emptyGrid(6, 6), { x: 4, y: 4 }, { x: 1, y: 1 }, '~')
    expect(g.tiles.split('').filter((c) => c === '~')).toHaveLength(16)
    g = paint(emptyGrid(5, 5), 2, 0, 'S')
    g = paintRoom(g, { x: 0, y: 0 }, { x: 4, y: 4 })
    expect(g.tiles.slice(0, 5)).toBe('##S##')
    expect(g.tiles.slice(5, 10)).toBe('#...#')
    g = floodFill(g, 2, 2, 'M')
    expect(g.tiles.split('').filter((c) => c === 'M')).toHaveLength(9)
    expect(g.tiles.slice(0, 5)).toBe('##S##')
  })

  it('shows players what secrets pretend to be, and blocks unfound secret doors', () => {
    let g = emptyGrid(3, 1)
    g = paint(paint(g, 1, 0, 'S'), 2, 0, 'X')
    expect(playerGrid(g).tiles).toBe('.#.')
    // The DM's map lets you through the secret door; the players' doesn't.
    expect(reach(g, tok(0, 0), 30).cost.has(2)).toBe(true)
    expect(reach(playerGrid(g), tok(0, 0), 30).cost.has(2)).toBe(false)
  })

  it('fogs and reveals squares, and keeps fog through resizing', () => {
    let g = fogAll(emptyGrid(4, 4), true)
    expect(fogged(g, 0, 0)).toBe(true)
    g = setFog(g, { x: 0, y: 0 }, { x: 1, y: 1 }, false)
    expect(fogged(g, 1, 1)).toBe(false)
    expect(fogged(g, 2, 2)).toBe(true)
    const big = sized(g, 6, 4)
    expect(fogged(big, 0, 0)).toBe(false)
    expect(fogged(big, 5, 0)).toBe(true)
    expect(fogAll(g, false).fog).toBeUndefined()
  })

  it('numbers keys in order and saves notes, fog and hidden tokens', () => {
    const g: MapGrid = {
      ...emptyGrid(4, 4),
      notes: [
        { id: 'a', x: 0, y: 0, label: '10', text: 'Crypt' },
        { id: 'b', x: 1, y: 0, label: '2', text: 'Arch of mist' },
      ],
      tokens: [tok(1, 1, { hidden: true })],
      fog: '1'.repeat(16),
    }
    expect(nextNoteLabel(g)).toBe('11')
    expect(nextNoteLabel(emptyGrid(4, 4))).toBe('1')
    expect(sortedNotes(g).map((n) => n.label)).toEqual(['2', '10'])
    const back = reviveGrid(JSON.parse(JSON.stringify({ ...g, tiles: 'S?FX' + '.'.repeat(12), notes: [...g.notes!, { junk: 1 }], fog: '1x' })))!
    expect(back.tiles.slice(0, 4)).toBe('S?FX')
    expect(back.notes).toHaveLength(2)
    expect(back.tokens[0].hidden).toBe(true)
    expect(back.fog).toBe('10' + '0'.repeat(14))
  })

  it('tells the Bot DM about secrets and keys', () => {
    const g: MapGrid = { ...paint(emptyGrid(4, 4), 1, 1, 'S'), notes: [{ id: 'a', x: 2, y: 2, label: '3', text: 'False crypt' }] }
    const text = mapPicture('Tomb', g, { round: 1, activeId: null, combatants: [] } as never)
    expect(text).toContain('secret door')
    expect(text).toContain('players see wall')
    expect(text).toContain('3 at (3,3): False crypt')
  })
})
