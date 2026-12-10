import { describe, expect, it } from 'vitest'
import { type Route, href, parentRoute, parseRoute } from '../router'

const routes: Route[] = [
  { name: 'home' },
  { name: 'backup' },
  { name: 'campaignNew' },
  { name: 'campaign', cid: 'c1' },
  { name: 'campaignEdit', cid: 'c1' },
  { name: 'list', cid: 'c1', kind: 'npc' },
  { name: 'entityNew', cid: 'c1', kind: 'npc' },
  { name: 'entity', cid: 'c1', kind: 'npc', id: 'n1' },
  { name: 'entityEdit', cid: 'c1', kind: 'npc', id: 'n1' },
  { name: 'dice' },
  { name: 'combat' },
  { name: 'combatAdd' },
  { name: 'ref', section: 'spells' },
  { name: 'refItem', section: 'monsters', id: 'adult-red-dragon' },
  { name: 'gen', section: 'loot' },
  { name: 'credits' },
  { name: 'adventures' },
  { name: 'adventure', aid: 'ember-toll' },
  { name: 'run', cid: 'c1' },
  { name: 'run', cid: 'c1', scene: 'tunnel' },
  { name: 'outline', cid: 'c1' },
]

describe('router', () => {
  it.each(routes)('round-trips %o', (route) => {
    expect(parseRoute(href(route))).toEqual(route)
  })

  it('falls back sensibly on junk', () => {
    expect(parseRoute('')).toEqual({ name: 'home' })
    expect(parseRoute('#/nope')).toEqual({ name: 'home' })
    expect(parseRoute('#/c/c1/dragons')).toEqual({ name: 'campaign', cid: 'c1' })
    expect(parseRoute('#/ref/bogus')).toEqual({ name: 'ref', section: 'monsters' })
    expect(parseRoute('#/gen')).toEqual({ name: 'gen', section: 'names' })
  })

  it('goes back up one level', () => {
    expect(parentRoute({ name: 'entityEdit', cid: 'c1', kind: 'npc', id: 'n1' })).toEqual({ name: 'entity', cid: 'c1', kind: 'npc', id: 'n1' })
    expect(parentRoute({ name: 'entity', cid: 'c1', kind: 'npc', id: 'n1' })).toEqual({ name: 'list', cid: 'c1', kind: 'npc' })
    expect(parentRoute({ name: 'home' })).toBeNull()
  })
})
