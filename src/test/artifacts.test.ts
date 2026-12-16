import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { itemFields } from '../srd/convert'
import { loadLibrary, loadSrd, sourceName } from '../srd/srd'

vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(String(url).replace(/^.*\/srd\//, 'public/srd/'), 'utf8')))

describe('the original artifacts', () => {
  it('are in the magic item list, complete and labelled', async () => {
    const all = await loadLibrary('items')
    const mine = all.filter((i) => i.src === 'original')
    expect(mine.length).toBeGreaterThanOrEqual(40)
    expect(sourceName('original', null)).toBe('DM Companion originals')
    const others = new Set(all.filter((i) => i.src !== 'original').map((i) => i.name.toLowerCase()))
    for (const i of mine) {
      expect(i.rarity).toBe('Artifact')
      expect(others.has(i.name.toLowerCase()), i.name).toBe(false)
      expect(i.desc, i.name).toContain('**The Price.**')
      expect(i.desc, i.name).toContain('**Destroying It.**')
      expect(itemFields(i)).toMatchObject({ rarity: 'Artifact', attunement: true })
    }
  })

  it('only name spells and monsters that the app has', async () => {
    const flat = (s: string) => s.toLowerCase().replace(/’/g, "'")
    const spells = new Set((await loadSrd('spells')).map((s) => flat(s.name)))
    const mine = (await loadLibrary('items')).filter((i) => i.src === 'original')
    for (const i of mine) for (const [, name] of i.desc.matchAll(/_([^_]+)_/g)) expect(spells.has(flat(name)), `${i.name}: ${name}`).toBe(true)
    const monsters = new Set((await loadSrd('monsters')).map((m) => m.name))
    for (const m of ['Giant Constrictor Snake', 'Earth Elemental', 'Efreeti', 'Salamander']) expect(monsters.has(m), m).toBe(true)
  })

  it('never drop as random loot', async () => {
    expect((await loadSrd('items')).some((i) => i.src === 'original')).toBe(false)
  })
})
