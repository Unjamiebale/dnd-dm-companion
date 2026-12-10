import { useMemo } from 'react'
import { KIND_DEFS } from '../data/schema'
import { useStore } from '../data/store'
import type { Entity } from '../data/types'

/** Shared helpers for the screens. */
export function useCampaign(cid: string) {
  const { campaigns, entities } = useStore()
  const campaign = campaigns.find((c) => c.id === cid)
  const own = useMemo(() => entities.filter((e) => e.campaignId === cid), [entities, cid])
  const byId = useMemo(() => new Map(own.map((e) => [e.id, e])), [own])
  const nameOf = useMemo(() => (id: string) => (id ? byId.get(id)?.name : undefined), [byId])
  return { campaign, entities: own, byId, nameOf }
}

export function sortEntities(list: Entity[]): Entity[] {
  return [...list].sort((a, b) => {
    const key = KIND_DEFS[a.kind].sortKey
    if (key && a.kind === b.kind) {
      const d = key(a) - key(b)
      if (d !== 0) return d
    }
    return a.name.localeCompare(b.name, undefined, { numeric: true })
  })
}

export function errorText(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}
