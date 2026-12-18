import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
// @ts-expect-error: a plain Node build script, no type declarations
import { mainWord, shrinkPath, words } from '../../scripts/build-ref-icons.mjs'
import { type RefIcons, iconFor, itemTone, loadRefIcons, monsterTone, spellTone } from '../srd/icons'
import { loadLibrary, loadRules, loadSrd } from '../srd/srd'

vi.stubGlobal('fetch', async (url: string) => new Response(readFileSync(String(url).replace(/^.*\/srd\//, 'public/srd/'), 'utf8')))

describe('reference pictures', () => {
  it('has a picture for every monster, spell, item, condition and rules page', async () => {
    const icons = await loadRefIcons()
    const sections = {
      monsters: await loadLibrary('monsters'),
      spells: await loadLibrary('spells'),
      items: await loadLibrary('items'),
      conditions: await loadSrd('conditions'),
      rules: (await loadRules()).sections,
    }
    for (const [section, list] of Object.entries(sections)) {
      expect(list.length).toBeGreaterThan(10)
      const missing = list.filter((e) => !iconFor(icons, section as 'monsters', e.id))
      expect(missing.map((e) => e.id), section).toEqual([])
    }
    for (const [name, d, author] of icons.icons) {
      expect(d, name).toMatch(/^[Mm][-\d. MmLlHhVvCcSsQqTtAaZz]+$/)
      expect(icons.authors[author], name).toBeTruthy()
    }
  })

  it('picks sensible pictures', async () => {
    const icons: RefIcons = await loadRefIcons()
    const name = (section: 'monsters' | 'spells' | 'items' | 'conditions', id: string) => iconFor(icons, section, id)?.name
    expect(name('monsters', 'adult-red-dragon')).toBe('dragon-head')
    expect(name('monsters', 'goblin-warrior')).toMatch(/goblin|swordman/)
    expect(name('spells', 'fireball')).toBe('fireball')
    expect(name('spells', 'wall-of-fire')).toBe('firewall')
    expect(name('items', 'bag-of-holding')).toBe('swap-bag')
    expect(name('conditions', 'blinded')).toBe('blindfold')
    // Old per-form ids still find the merged entry's picture.
    expect(iconFor(icons, 'monsters', 'werewolf-wolf-form')?.name).toBe(iconFor(icons, 'monsters', 'werewolf')?.name)
  })

  it('finds the noun a name is about', () => {
    expect(mainWord('Wand of Fireballs')).toBe('wand')
    expect(mainWord('Adult Red Dragon')).toBe('dragon')
    expect(mainWord('Dragon, Red')).toBe('dragon')
    expect(words('Lord of the Hunt')).toEqual(['lord', 'hunt'])
  })

  it('shortens icon paths without breaking arcs', () => {
    expect(shrinkPath('M10.04 20.06L30.55-4.449z')).toBe('M10 20.1L30.6-4.4z')
    // Arc flags may run into the next number: "a5 5 0 01.5.5" is rx 5, ry 5, rotation 0, flags 0 and 1, then .5 .5.
    expect(shrinkPath('M0 0a5 5 0 01.5.5')).toBe('M0 0a5 5 0 0 1 .5.5')
    expect(shrinkPath('M0 0a5 5 0 1012 3', 1)).toBe('M0 0a5 5 0 1 0 12 3')
    expect(shrinkPath('M.25.75h1.04', 2)).toBe('M.25.75h1.04')
  })

  it('colours tiles by kind', () => {
    expect(monsterTone('Undead')).not.toBe(monsterTone('Dragon'))
    expect(spellTone('Evocation')).not.toBe(spellTone('Illusion'))
    expect(itemTone('Very Rare')).not.toBe(itemTone('Rare'))
    expect(itemTone('Legendary')).toMatch(/^#/)
  })
})
