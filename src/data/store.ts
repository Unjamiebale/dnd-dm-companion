import { useSyncExternalStore } from 'react'
import * as db from './db'
import { KIND_DEFS, withoutRef } from './schema'
import type { AdventureRun, Campaign, Entity, FieldValue, Kind } from './types'

export interface State {
  loaded: boolean
  error: string | null
  campaigns: Campaign[]
  entities: Entity[]
}

let state: State = { loaded: false, error: null, campaigns: [], entities: [] }
const listeners = new Set<() => void>()

function set(next: Partial<State>) {
  state = { ...state, ...next }
  for (const l of listeners) l()
}

export function getState(): State {
  return state
}

export function useStore(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

export async function load(): Promise<void> {
  try {
    const { campaigns, entities } = await db.loadAll()
    set({ loaded: true, error: null, campaigns, entities })
  } catch (err) {
    set({ loaded: true, error: err instanceof Error ? err.message : String(err) })
  }
}

const newId = () => crypto.randomUUID()

export async function saveCampaign(input: { id?: string; name: string; description: string }): Promise<Campaign> {
  const now = Date.now()
  const existing = input.id ? state.campaigns.find((c) => c.id === input.id) : undefined
  const campaign: Campaign = {
    id: existing?.id ?? newId(),
    name: input.name.trim() || 'Untitled campaign',
    description: input.description,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    ...(existing?.adventure ? { adventure: existing.adventure } : {}),
  }
  await db.putCampaign(campaign)
  set({
    campaigns: existing
      ? state.campaigns.map((c) => (c.id === campaign.id ? campaign : c))
      : [...state.campaigns, campaign],
  })
  return campaign
}

/** Change where the DM is in a premade adventure. */
export async function updateAdventureRun(cid: string, change: (run: AdventureRun) => AdventureRun): Promise<void> {
  const c = state.campaigns.find((x) => x.id === cid)
  if (!c?.adventure) return
  const next: Campaign = { ...c, adventure: change(c.adventure), updatedAt: Date.now() }
  set({ campaigns: state.campaigns.map((x) => (x.id === cid ? next : x)) })
  await db.putCampaign(next)
}

export async function removeCampaign(id: string): Promise<void> {
  const ids = state.entities.filter((e) => e.campaignId === id).map((e) => e.id)
  await db.deleteCampaign(id, ids)
  set({
    campaigns: state.campaigns.filter((c) => c.id !== id),
    entities: state.entities.filter((e) => e.campaignId !== id),
  })
}

export async function saveEntity(input: {
  id?: string
  campaignId: string
  kind: Kind
  name: string
  fields: Record<string, FieldValue>
}): Promise<Entity> {
  const now = Date.now()
  const existing = input.id ? state.entities.find((e) => e.id === input.id) : undefined
  const entity: Entity = {
    id: existing?.id ?? newId(),
    campaignId: input.campaignId,
    kind: input.kind,
    name: input.name.trim() || `Untitled ${KIND_DEFS[input.kind].label.toLowerCase()}`,
    fields: input.fields,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
  await db.putEntities([entity])
  set({
    entities: existing ? state.entities.map((e) => (e.id === entity.id ? entity : e)) : [...state.entities, entity],
  })
  touchCampaign(entity.campaignId, now)
  return entity
}

/** Delete an entity and remove links to it from everything else in its campaign. */
export async function removeEntity(id: string): Promise<void> {
  const target = state.entities.find((e) => e.id === id)
  if (!target) return
  const now = Date.now()
  const updated: Entity[] = []
  for (const e of state.entities) {
    if (e.campaignId !== target.campaignId || e.id === id) continue
    const cleaned = withoutRef(e, id)
    if (cleaned) updated.push({ ...cleaned, updatedAt: now })
  }
  await db.deleteEntity(id, updated)
  const byId = new Map(updated.map((e) => [e.id, e]))
  set({ entities: state.entities.filter((e) => e.id !== id).map((e) => byId.get(e.id) ?? e) })
  touchCampaign(target.campaignId, now)
}

/** Bump the campaign's "last changed" time; best effort, never blocks a save. */
function touchCampaign(id: string, now: number) {
  const c = state.campaigns.find((x) => x.id === id)
  if (!c) return
  const next = { ...c, updatedAt: now }
  set({ campaigns: state.campaigns.map((x) => (x.id === id ? next : x)) })
  db.putCampaign(next).catch(() => {})
}

/** Put imported campaigns in place of any with the same id. */
export async function importCampaigns(campaigns: Campaign[], entities: Entity[]): Promise<void> {
  const ids = new Set(campaigns.map((c) => c.id))
  const removeIds = state.entities.filter((e) => ids.has(e.campaignId)).map((e) => e.id)
  await db.replaceCampaigns(campaigns, entities, removeIds)
  set({
    campaigns: [...state.campaigns.filter((c) => !ids.has(c.id)), ...campaigns],
    entities: [...state.entities.filter((e) => !ids.has(e.campaignId)), ...entities],
  })
}
