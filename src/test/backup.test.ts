import { describe, expect, it } from 'vitest'
import { BackupError, backupFileName, makeBackup, parseBackup } from '../data/backup'
import type { Campaign, Entity } from '../data/types'

const campaign: Campaign = { id: 'c1', name: 'Sunken Crown', description: 'Sea adventure', createdAt: 1, updatedAt: 2 }
const goblin: Entity = {
  id: 'm1', campaignId: 'c1', kind: 'monster', name: 'Goblin',
  fields: { ac: 15, hp: 7, abilities: { str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 8 } },
  createdAt: 1, updatedAt: 1,
}
const ambush: Entity = {
  id: 'e1', campaignId: 'c1', kind: 'encounter', name: 'Ambush',
  fields: { difficulty: 'Easy', monsters: [{ monsterId: 'm1', count: 4 }] },
  createdAt: 1, updatedAt: 1,
}

describe('backup', () => {
  it('round-trips campaigns and entities', () => {
    const json = JSON.stringify(makeBackup([campaign], [goblin, ambush]))
    const back = parseBackup(json)
    expect(back.campaigns).toEqual([campaign])
    expect(back.entities).toEqual([goblin, ambush])
  })

  it('only includes entities of the exported campaigns', () => {
    const stray: Entity = { ...goblin, id: 'x', campaignId: 'other' }
    expect(makeBackup([campaign], [goblin, stray]).entities).toEqual([goblin])
  })

  it('keeps each campaign’s Bot DM story, but never the Bot DM settings or key', () => {
    const story = { entries: [{ t: 'dm', id: 'a', text: 'The bell tolls.' }], memory: ['Marta fears the pond'] } as never
    const empty = { entries: [], memory: [] }
    const backup = makeBackup([campaign], [goblin], new Date(), { c1: story, other: story, c2: empty })
    expect(Object.keys(backup.botLogs ?? {})).toEqual(['c1'])
    const json = JSON.stringify(backup)
    expect(json).not.toMatch(/claudeKey|localUrl/)
    expect(parseBackup(json).botLogs?.c1).toEqual(story)
    // Older backups have no stories; broken ones are dropped.
    expect(parseBackup(JSON.stringify(makeBackup([campaign], []))).botLogs).toBeUndefined()
    expect(parseBackup(JSON.stringify({ ...backup, botLogs: { c1: 'junk' } })).botLogs).toBeUndefined()
  })

  it('names the file by date', () => {
    expect(backupFileName(new Date(2026, 11, 10))).toBe('dm-companion-backup-2026-12-10.json')
  })

  it.each([
    ['not json', 'not valid JSON'],
    ['{"app":"something-else"}', 'not a DM Companion backup'],
    ['{"app":"dnd-dm-companion","version":99,"campaigns":[],"entities":[]}', 'newer version'],
    ['{"app":"dnd-dm-companion","version":1}', 'damaged'],
    ['{"app":"dnd-dm-companion","version":1,"campaigns":[],"entities":[]}', 'no campaigns'],
  ])('rejects bad file %s', (json, message) => {
    expect(() => parseBackup(json)).toThrow(BackupError)
    expect(() => parseBackup(json)).toThrow(message)
  })

  it('drops bad records and unknown or mistyped fields', () => {
    const json = JSON.stringify({
      app: 'dnd-dm-companion',
      version: 1,
      campaigns: [{ id: 'c1', name: 'A' }, { name: 'no id' }],
      entities: [
        { id: 'n1', campaignId: 'c1', kind: 'npc', name: 'Bob', fields: { role: 'Smith', attitude: 7, hack: '<x>' } },
        { id: 'n2', campaignId: 'missing', kind: 'npc', name: 'Orphan' },
        { id: 'n3', campaignId: 'c1', kind: 'dragon', name: 'Bad kind' },
        { id: 'n1', campaignId: 'c1', kind: 'npc', name: 'Duplicate id' },
        { id: 'e1', campaignId: 'c1', kind: 'encounter', fields: { monsters: [{ monsterId: 'm', count: 500 }, { count: 2 }, 'x'] } },
      ],
    })
    const back = parseBackup(json)
    expect(back.campaigns.map((c) => c.id)).toEqual(['c1'])
    expect(back.entities.map((e) => e.id)).toEqual(['n1', 'e1'])
    expect(back.entities[0].fields).toEqual({ role: 'Smith' })
    expect(back.entities[1].name).toBe('Untitled encounter')
    expect(back.entities[1].fields.monsters).toEqual([{ monsterId: 'm', count: 30 }])
  })
})
