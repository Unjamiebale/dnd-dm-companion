import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { getLog, clearLog } from '../bot/store'
import { awaitingReply, toTurns } from '../bot/history'
import type { BotEntry } from '../bot/types'
import { closeDb } from '../data/db'
import * as store from '../data/store'
import type { MapGrid } from '../data/types'
import * as C from '../tools/combat'
import { campaignOf, finishCombat, fightReport, lastFight, undoFinish, watchFights } from '../tools/combatActions'

beforeEach(async () => {
  await closeDb()
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase('dm-companion')
    req.onsuccess = resolve
    req.onerror = reject
  })
  await store.load()
  lastFight.set(null)
  C.combatStore.set(C.EMPTY_COMBAT)
})

const tick = () => new Promise((r) => setTimeout(r, 20))

async function setUp() {
  const camp = await store.saveCampaign({ name: 'Tomb', description: '' })
  clearLog(camp.id)
  const ana = await store.saveEntity({ campaignId: camp.id, kind: 'character', name: 'Ana', fields: { maxHp: 10, hp: 10 } })
  let fight = C.start(
    C.addCombatants(C.EMPTY_COMBAT, [
      { name: 'Ana', player: true, init: 12, hp: 10, maxHp: 10, pc: { campaignId: camp.id, id: ana.id } },
      { name: 'Ghoul', init: 8, hp: 22, maxHp: 22, xp: 200 },
    ]),
  )
  fight = C.damage(fight, fight.combatants[0].id, 6)
  C.combatStore.set(fight)
  const [pc, ghoul] = fight.combatants
  const grid: MapGrid = {
    w: 4, h: 4, tiles: '.'.repeat(16),
    tokens: [
      { id: 't1', label: 'Ana', color: '#e8c170', x: 0, y: 0, speed: 30, used: 0, ref: { kind: 'combatant', id: pc.id } },
      { id: 't2', label: 'Ghoul', color: '#e0705a', x: 3, y: 3, speed: 30, used: 0, ref: { kind: 'combatant', id: ghoul.id } },
      { id: 't3', label: 'Barrel', color: '#f2f2f2', x: 2, y: 2, speed: 0, used: 0 },
    ],
  }
  const map = await store.saveEntity({ campaignId: camp.id, kind: 'map', name: 'Crypt', fields: { width: 4, height: 4, grid } })
  return { camp, map, ghoul }
}
const tokensOn = (id: string) => (store.getState().entities.find((e) => e.id === id)!.fields.grid as MapGrid).tokens.map((t) => t.label)
const events = (cid: string) => getLog(cid).entries.filter((e) => e.t === 'event').map((e) => (e as { text: string }).text)

describe('finishing a fight', () => {
  it('clears the monsters and their tokens, tells the Bot DM, and can be undone', async () => {
    const { camp, map } = await setUp()
    await finishCombat('dm')
    expect(C.combatStore.get().combatants.map((x) => x.name)).toEqual(['Ana'])
    expect(tokensOn(map.id)).toEqual(['Ana', 'Barrel'])
    expect(events(camp.id)).toEqual([
      'The fight was ended by the DM after 1 round. No foes were defeated. Still standing, and gone from the fight: Ghoul. The characters now: Ana 4/10 HP.',
    ])
    await undoFinish()
    expect(C.combatStore.get().combatants.map((x) => x.name)).toEqual(['Ana', 'Ghoul'])
    expect(C.combatStore.get().activeId).not.toBeNull()
    expect(tokensOn(map.id).sort()).toEqual(['Ana', 'Barrel', 'Ghoul'])
    expect(events(camp.id)[1]).toMatch(/not over after all/)
    expect(lastFight.get()).toBeNull()
  })

  it('does not tell the Bot DM about a fight it ended itself', async () => {
    const { camp } = await setUp()
    const rec = await finishCombat('bot')
    expect(rec.report).toMatch(/ended by the Bot DM/)
    expect(events(camp.id)).toEqual([])
  })

  it('ends by itself the moment every foe is down, and not again after an undo until a foe is back up', async () => {
    const { camp, ghoul } = await setUp()
    const stop = watchFights()
    try {
      C.combatStore.set(C.damage(C.combatStore.get(), ghoul.id, 30))
      await tick()
      await tick()
      expect(C.combatStore.get().activeId).toBeNull()
      expect(lastFight.get()?.how).toBe('won')
      expect(events(camp.id)[0]).toBe(
        'The fight is over: every foe is down after 1 round. Defeated: Ghoul. XP: 200 in total, 200 each for Ana. The characters now: Ana 4/10 HP.',
      )
      await undoFinish()
      await tick()
      expect(C.combatStore.get().activeId).not.toBeNull() // still on: the undo isn't finished again
      C.combatStore.set(C.heal(C.combatStore.get(), ghoul.id, 5))
      C.combatStore.set(C.damage(C.combatStore.get(), ghoul.id, 5))
      await tick()
      await tick()
      expect(C.combatStore.get().activeId).toBeNull()
    } finally {
      stop()
    }
  })

  it('reports characters who are down or dead', () => {
    let c = C.start(C.addCombatants(C.EMPTY_COMBAT, [{ name: 'Bo', player: true, init: 5, hp: 3, maxHp: 12 }, { name: 'Orc', init: 9, hp: 0, maxHp: 15, xp: 100 }]))
    c = C.damage(c, c.combatants[0].id, 3)
    expect(fightReport(c, 'won')).toContain('Bo 0/12 HP (unconscious and dying)')
    expect(campaignOf(c)).toBeNull()
  })
})

describe('telling the Bot DM', () => {
  const dm = (id: string, calls: { id: string; name: string }[] = []): BotEntry => ({
    t: 'dm', id, at: 0, text: 'The ghoul lunges.', calls: calls.map((c) => ({ ...c, input: {} })), by: 'claude',
  })
  it('passes table events along with the next message, never between a tool call and its result', () => {
    const entries: BotEntry[] = [
      { t: 'player', id: 'p1', at: 0, who: 'Ana', text: 'I attack.', state: 'S' },
      dm('d1', [{ id: 'c1', name: 'change_hp' }]),
      { t: 'event', id: 'e1', at: 0, text: 'The fight is over.' },
      { t: 'result', id: 'r1', at: 0, callId: 'c1', name: 'change_hp', content: 'Ghoul 0/22' },
    ]
    expect(awaitingReply(entries)).toBe(true) // the result still wants a reply; the event doesn't change that
    const turns = toTurns(entries)
    expect(turns.map((t) => t.role)).toEqual(['user', 'assistant', 'tool', 'user'])
    expect(turns[3]).toMatchObject({ role: 'user', text: '(At the table, not said by a player: The fight is over.)' })
    const next = toTurns([...entries, dm('d2'), { t: 'event', id: 'e2', at: 0, text: 'XP: 200.' }, { t: 'player', id: 'p2', at: 0, who: '', text: 'We loot.' }])
    expect(next.at(-1)).toMatchObject({ role: 'user', text: '(At the table, not said by a player: XP: 200.)\n\nTable: We loot.' })
    expect(awaitingReply([dm('d3'), { t: 'event', id: 'e3', at: 0, text: 'Over.' }])).toBe(false)
  })
})
