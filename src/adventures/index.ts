import type { AdventureRun, Campaign, Entity, FieldValue, Kind } from '../data/types'
import { itemFields, srdToMonsterFields } from '../srd/convert'
import type { SrdItem, SrdMonster } from '../srd/srd'
import { bell } from './bell'
import { ember } from './ember'
import { HOLIDAY_ADVENTURES } from './holidays/index'
import { adventureMap } from './maps'
import type { AdvChapter, AdvScene, Adventure } from './types'

export const ADVENTURES: Adventure[] = [bell, ember, ...HOLIDAY_ADVENTURES]

export function getAdventure(id: string | undefined): Adventure | undefined {
  return ADVENTURES.find((a) => a.id === id)
}

export interface SceneRef {
  scene: AdvScene
  chapter: AdvChapter
  /** 0-based position across the whole adventure. */
  index: number
}

export function allScenes(adv: Adventure): SceneRef[] {
  const out: SceneRef[] = []
  for (const chapter of adv.chapters) for (const scene of chapter.scenes) out.push({ scene, chapter, index: out.length })
  return out
}

export function findScene(adv: Adventure, id: string): SceneRef | undefined {
  return allScenes(adv).find((s) => s.scene.id === id)
}

/** The key a run uses for an adventure entry: "npc:edda", "encounter:bell". */
export const runKey = (kind: Kind, key: string) => `${kind}:${key}`

/**
 * A new campaign holding everything the adventure needs: its NPCs, locations,
 * monsters (copied from the SRD), items, encounters, and two pinned notes.
 */
export function buildCampaign(
  adv: Adventure,
  srd: { monsters: SrdMonster[]; items: SrdItem[] },
  opts: { now?: number; newId?: () => string } = {},
): { campaign: Campaign; entities: Entity[] } {
  const now = opts.now ?? Date.now()
  const newId = opts.newId ?? (() => crypto.randomUUID())
  const campaignId = newId()
  const keys: Record<string, string> = {}
  const entities: Entity[] = []
  const idOf = (kind: Kind, key: string | undefined) => (key ? (keys[runKey(kind, key)] ?? '') : '')

  // Give every entry an id first, so entries can point at each other in any order.
  const lists: [Kind, { key: string }[]][] = [
    ['location', adv.locations],
    ['npc', adv.npcs],
    ['monster', adv.monsters],
    ['item', adv.items],
    ['encounter', adv.encounters],
  ]
  for (const [kind, list] of lists) for (const x of list) keys[runKey(kind, x.key)] = newId()

  const add = (kind: Kind, key: string | null, name: string, fields: Record<string, FieldValue>) => {
    const id = key ? keys[runKey(kind, key)] : newId()
    // Campaign pages show plain text, so drop the **bold** marks the runner uses.
    const plain = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, typeof v === 'string' ? v.replace(/\*\*/g, '') : v]))
    entities.push({ id, campaignId, kind, name, fields: plain, createdAt: now, updatedAt: now })
  }

  for (const l of adv.locations) {
    add('location', l.key, l.name, { type: l.type, parent: idOf('location', l.parent), description: l.description, notes: l.notes ?? '' })
  }
  for (const n of adv.npcs) {
    add('npc', n.key, n.name, {
      role: n.role,
      race: n.race,
      location: idOf('location', n.location),
      attitude: n.attitude,
      appearance: n.appearance,
      personality: n.personality,
      secrets: n.secrets,
    })
  }
  for (const m of adv.monsters) {
    const s = srd.monsters.find((x) => x.id === m.srd)
    if (!s) throw new Error(`${adv.title}: SRD monster “${m.srd}” is missing`)
    const fields = srdToMonsterFields(s)
    fields.notes = [m.notes, `Statistics from the SRD 5.2 stat block for ${s.name}.`].filter(Boolean).join('\n\n')
    add('monster', m.key, m.name ?? s.name, fields)
  }
  for (const i of adv.items) {
    let fields: Record<string, FieldValue>
    if (i.srd) {
      const s = srd.items.find((x) => x.id === i.srd)
      if (!s) throw new Error(`${adv.title}: SRD item “${i.srd}” is missing`)
      fields = itemFields(s)
    } else {
      fields = { type: i.type ?? '', rarity: i.rarity ?? '', description: i.description ?? '' }
    }
    add('item', i.key, i.name, fields)
  }
  for (const e of adv.encounters) {
    add('encounter', e.key, e.name, {
      location: idOf('location', e.location),
      difficulty: e.difficulty,
      monsters: e.monsters.map((g) => ({ monsterId: idOf('monster', g.m), count: g.count })),
      npcs: (e.npcs ?? []).map((k) => idOf('npc', k)),
      setup: e.setup,
      tactics: e.tactics,
      treasure: (e.treasure ?? []).map((k) => idOf('item', k)),
    })
  }
  const map = adventureMap(adv, (key) => {
    const m = adv.monsters.find((x) => x.key === key)
    return m?.name ?? srd.monsters.find((x) => x.id === m?.srd)?.name ?? key
  })
  if (map) {
    add('map', null, map.name, { width: map.width, height: map.height, location: idOf('location', map.location), grid: map.grid, notes: map.notes })
  }
  add('note', null, 'Adventure background (DM only)', { pinned: true, tags: 'adventure, lore', body: adv.background })
  add('note', null, 'How to run this adventure', { pinned: true, tags: 'adventure', body: adv.running })

  const run: AdventureRun = { id: adv.id, scene: allScenes(adv)[0].scene.id, visited: [], keys, notes: {} }
  const campaign: Campaign = {
    id: campaignId,
    name: adv.title,
    description: adv.pitch,
    createdAt: now,
    updatedAt: now,
    adventure: run,
  }
  return { campaign, entities }
}
