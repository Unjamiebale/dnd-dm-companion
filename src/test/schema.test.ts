import { describe, expect, it } from 'vitest'
import { KIND_DEFS, abilityMod, hasValue, withoutRef } from '../data/schema'
import type { Entity } from '../data/types'

const session: Entity = {
  id: 's1', campaignId: 'c1', kind: 'session', name: 'Session 1',
  fields: { npcs: ['n1', 'n2'], locations: ['l1'], plan: 'x' },
  createdAt: 1, updatedAt: 1,
}

describe('schema', () => {
  it('works out ability modifiers', () => {
    expect([1, 8, 10, 11, 12, 20, 30].map(abilityMod)).toEqual(['-5', '-1', '+0', '+0', '+1', '+5', '+10'])
  })

  it('removes a deleted entity from link lists', () => {
    expect(withoutRef(session, 'n1')?.fields.npcs).toEqual(['n2'])
    expect(withoutRef(session, 'nobody')).toBeNull()
  })

  it('removes deleted monsters from encounters and clears single links', () => {
    const enc: Entity = { ...session, kind: 'encounter', fields: { location: 'l1', monsters: [{ monsterId: 'm1', count: 2 }, { monsterId: 'm2', count: 1 }] } }
    expect(withoutRef(enc, 'm1')?.fields.monsters).toEqual([{ monsterId: 'm2', count: 1 }])
    expect(withoutRef(enc, 'l1')?.fields.location).toBe('')
  })

  it('knows when a field is empty', () => {
    const [num] = KIND_DEFS.session.fields
    expect(hasValue(num, null)).toBe(false)
    expect(hasValue(num, 0)).toBe(true)
    expect(hasValue(KIND_DEFS.session.fields[3], '   ')).toBe(false)
  })

  it('writes list subtitles', () => {
    const npc: Entity = { ...session, kind: 'npc', fields: { role: 'Innkeeper', location: 'l1', attitude: 'Friendly' } }
    expect(KIND_DEFS.npc.subtitle(npc, (id) => (id === 'l1' ? 'Red Larch' : undefined))).toBe('Innkeeper · Red Larch · Friendly')
  })
})
