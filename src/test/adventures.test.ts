import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import itemsJson from '../../public/srd/magic-items.json?raw'
import monstersJson from '../../public/srd/monsters.json?raw'
import { ADVENTURES, allScenes, buildCampaign, runKey } from '../adventures'
import { makeBackup, parseBackup } from '../data/backup'
import { closeDb, loadAll } from '../data/db'
import * as store from '../data/store'
import type { MonsterGroup } from '../data/types'
import type { SrdItem, SrdMonster } from '../srd/srd'

const monsters: SrdMonster[] = JSON.parse(monstersJson)
const items: SrdItem[] = JSON.parse(itemsJson)
const srd = { monsters, items }

describe.each(ADVENTURES.map((a) => [a.title, a] as const))('%s', (_, adv) => {
  const scenes = allScenes(adv).map((s) => s.scene)
  const keys = (list: { key: string }[]) => new Set(list.map((x) => x.key))
  const npcs = keys(adv.npcs)
  const places = keys(adv.locations)
  const mons = keys(adv.monsters)
  const its = keys(adv.items)
  const encs = keys(adv.encounters)

  it('has unique keys and scene ids', () => {
    for (const list of [adv.npcs, adv.locations, adv.monsters, adv.items, adv.encounters, scenes]) {
      const ids = list.map((x) => ('key' in x ? x.key : x.id))
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('points only at things that exist', () => {
    const ids = new Set(scenes.map((s) => s.id))
    for (const s of scenes) {
      for (const n of s.next) expect(ids, `${s.id} → ${n.to}`).toContain(n.to)
      for (const k of s.npcs ?? []) expect(npcs, `${s.id} npc`).toContain(k)
      for (const k of s.items ?? []) expect(its, `${s.id} item`).toContain(k)
      if (s.location) expect(places, `${s.id} location`).toContain(s.location)
      if (s.encounter) expect(encs, `${s.id} encounter`).toContain(s.encounter)
    }
    for (const e of adv.encounters) {
      for (const g of e.monsters) expect(mons, e.key).toContain(g.m)
      for (const k of e.npcs ?? []) expect(npcs, e.key).toContain(k)
      for (const k of e.treasure ?? []) expect(its, e.key).toContain(k)
      if (e.location) expect(places, e.key).toContain(e.location)
    }
    for (const n of adv.npcs) if (n.location) expect(places, n.key).toContain(n.location)
    for (const l of adv.locations) if (l.parent) expect(places, l.key).toContain(l.parent)
    for (const m of adv.monsters) expect(monsters.map((x) => x.id), m.key).toContain(m.srd)
    for (const i of adv.items) if (i.srd) expect(items.map((x) => x.id), i.key).toContain(i.srd)
  })

  it('can reach every scene from the first, and has an ending', () => {
    const seen = new Set<string>()
    const queue = [scenes[0].id]
    while (queue.length) {
      const id = queue.shift()!
      if (seen.has(id)) continue
      seen.add(id)
      queue.push(...scenes.find((s) => s.id === id)!.next.map((n) => n.to))
    }
    expect([...seen].sort()).toEqual(scenes.map((s) => s.id).sort())
    expect(scenes.some((s) => s.next.length === 0)).toBe(true)
  })

  it('builds a campaign with everything linked up', () => {
    const { campaign, entities } = buildCampaign(adv, srd, { now: 1 })
    const byId = new Map(entities.map((e) => [e.id, e]))
    expect(campaign.name).toBe(adv.title)
    expect(campaign.adventure?.scene).toBe(scenes[0].id)
    expect(entities.every((e) => e.campaignId === campaign.id)).toBe(true)
    for (const id of Object.values(campaign.adventure!.keys)) expect(byId.has(id)).toBe(true)
    for (const e of entities) for (const v of Object.values(e.fields)) if (typeof v === 'string') expect(v).not.toContain('**')
    for (const e of entities.filter((x) => x.kind === 'encounter')) {
      for (const g of e.fields.monsters as MonsterGroup[]) expect(byId.get(g.monsterId)?.kind).toBe('monster')
    }
    // Named villains keep their name and the SRD statistics.
    const renamed = adv.monsters.find((m) => m.name)!
    const villain = byId.get(campaign.adventure!.keys[runKey('monster', renamed.key)])!
    expect(villain.name).toBe(renamed.name)
    expect(villain.fields.hp).toBe(monsters.find((m) => m.id === renamed.srd)!.hp)
  })
})

describe('adventure progress', () => {
  beforeEach(async () => {
    await closeDb()
    await new Promise((resolve, reject) => {
      const req = indexedDB.deleteDatabase('dm-companion')
      req.onsuccess = resolve
      req.onerror = reject
    })
    await store.load()
  })

  it('is saved, kept through a campaign edit, and survives a backup', async () => {
    const { campaign, entities } = buildCampaign(ADVENTURES[0], srd)
    await store.importCampaigns([campaign], entities)
    await store.updateAdventureRun(campaign.id, (r) => ({ ...r, scene: 'tunnel', visited: ['midnight', 'tunnel'], notes: { tunnel: 'Tobin fled' } }))
    await store.saveCampaign({ id: campaign.id, name: 'Our Millbrook', description: '' })

    const saved = (await loadAll()).campaigns[0]
    expect(saved.name).toBe('Our Millbrook')
    expect(saved.adventure).toMatchObject({ id: ADVENTURES[0].id, scene: 'tunnel', visited: ['midnight', 'tunnel'], notes: { tunnel: 'Tobin fled' } })

    const back = parseBackup(JSON.stringify(makeBackup([saved], (await loadAll()).entities)))
    expect(back.campaigns[0].adventure).toEqual(saved.adventure)
    expect(back.entities).toHaveLength(entities.length)
  })

  it('drops a malformed adventure from a backup but keeps the campaign', () => {
    const json = JSON.stringify({ app: 'dnd-dm-companion', version: 1, campaigns: [{ id: 'c', name: 'X', adventure: { scene: 3 } }], entities: [] })
    const b = parseBackup(json)
    expect(b.campaigns[0].name).toBe('X')
    expect(b.campaigns[0].adventure).toBeUndefined()
  })
})
