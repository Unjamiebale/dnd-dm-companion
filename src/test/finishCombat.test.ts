import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { closeDb } from '../data/db'
import * as store from '../data/store'
import type { MapGrid } from '../data/types'
import { EMPTY_COMBAT, addCombatants, combatStore, start } from '../tools/combat'
import { finishCombat } from '../tools/combatActions'

beforeEach(async () => {
  await closeDb()
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase('dm-companion')
    req.onsuccess = resolve
    req.onerror = reject
  })
  await store.load()
})

describe('finishing a fight', () => {
  it('clears the monsters from the tracker and their tokens from the battle map', async () => {
    const c = await store.saveCampaign({ name: 'Tomb', description: '' })
    let fight = start(addCombatants(EMPTY_COMBAT, [{ name: 'Ana', player: true, init: 12, hp: 5, maxHp: 10 }, { name: 'Ghoul', init: 8, hp: 0, maxHp: 22, xp: 200 }]))
    const ana = fight.combatants[0]
    const ghoul = fight.combatants[1]
    fight = { ...fight }
    combatStore.set(fight)
    const grid: MapGrid = {
      w: 4, h: 4, tiles: '.'.repeat(16),
      tokens: [
        { id: 't1', label: 'Ana', color: '#e8c170', x: 0, y: 0, speed: 30, used: 0, ref: { kind: 'combatant', id: ana.id } },
        { id: 't2', label: 'Ghoul', color: '#e0705a', x: 3, y: 3, speed: 30, used: 0, ref: { kind: 'combatant', id: ghoul.id } },
        { id: 't3', label: 'Barrel', color: '#f2f2f2', x: 2, y: 2, speed: 0, used: 0 },
      ],
    }
    const map = await store.saveEntity({ campaignId: c.id, kind: 'map', name: 'Crypt', fields: { width: 4, height: 4, grid } })
    await finishCombat()
    expect(combatStore.get()).toMatchObject({ round: 0, activeId: null })
    expect(combatStore.get().combatants.map((x) => x.name)).toEqual(['Ana'])
    const saved = store.getState().entities.find((e) => e.id === map.id)!.fields.grid as MapGrid
    expect(saved.tokens.map((t) => t.label)).toEqual(['Ana', 'Barrel'])
  })
})
