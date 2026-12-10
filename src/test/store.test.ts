import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { loadAll, closeDb } from '../data/db'
import * as store from '../data/store'

beforeEach(async () => {
  await closeDb()
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase('dm-companion')
    req.onsuccess = resolve
    req.onerror = reject
  })
  await store.load()
})

describe('store', () => {
  it('saves to the database and survives a reload', async () => {
    const c = await store.saveCampaign({ name: '  Sunken Crown ', description: '' })
    await store.saveEntity({ campaignId: c.id, kind: 'npc', name: 'Bob', fields: { role: 'Smith' } })
    const saved = await loadAll()
    expect(saved.campaigns.map((x) => x.name)).toEqual(['Sunken Crown'])
    expect(saved.entities.map((x) => x.name)).toEqual(['Bob'])
    expect(store.getState().entities).toHaveLength(1)
  })

  it('names untitled entries', async () => {
    const c = await store.saveCampaign({ name: '', description: '' })
    const e = await store.saveEntity({ campaignId: c.id, kind: 'npc', name: ' ', fields: {} })
    expect(c.name).toBe('Untitled campaign')
    expect(e.name).toBe('Untitled npc')
  })

  it('unlinks a deleted entity everywhere', async () => {
    const c = await store.saveCampaign({ name: 'A', description: '' })
    const m = await store.saveEntity({ campaignId: c.id, kind: 'monster', name: 'Goblin', fields: {} })
    const enc = await store.saveEntity({
      campaignId: c.id, kind: 'encounter', name: 'Ambush',
      fields: { monsters: [{ monsterId: m.id, count: 3 }] },
    })
    await store.removeEntity(m.id)
    const saved = await loadAll()
    expect(saved.entities.map((e) => e.id)).toEqual([enc.id])
    expect(saved.entities[0].fields.monsters).toEqual([])
  })

  it('deletes a campaign with all its contents', async () => {
    const a = await store.saveCampaign({ name: 'A', description: '' })
    const b = await store.saveCampaign({ name: 'B', description: '' })
    await store.saveEntity({ campaignId: a.id, kind: 'note', name: 'a', fields: {} })
    await store.saveEntity({ campaignId: b.id, kind: 'note', name: 'b', fields: {} })
    await store.removeCampaign(a.id)
    const saved = await loadAll()
    expect(saved.campaigns.map((c) => c.name)).toEqual(['B'])
    expect(saved.entities.map((e) => e.name)).toEqual(['b'])
  })

  it('import replaces same campaign and leaves others alone', async () => {
    const a = await store.saveCampaign({ name: 'A', description: '' })
    const b = await store.saveCampaign({ name: 'B', description: '' })
    await store.saveEntity({ campaignId: a.id, kind: 'note', name: 'old', fields: {} })
    await store.saveEntity({ campaignId: b.id, kind: 'note', name: 'keep', fields: {} })
    await store.importCampaigns(
      [{ ...a, name: 'A restored' }],
      [{ id: 'n-new', campaignId: a.id, kind: 'note', name: 'restored', fields: {}, createdAt: 1, updatedAt: 1 }],
    )
    const saved = await loadAll()
    expect(saved.campaigns.map((c) => c.name).sort()).toEqual(['A restored', 'B'])
    expect(saved.entities.map((e) => e.name).sort()).toEqual(['keep', 'restored'])
    expect(store.getState().entities.map((e) => e.name).sort()).toEqual(['keep', 'restored'])
  })
})
