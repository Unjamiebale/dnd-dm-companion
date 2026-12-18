import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import conditionsJson from '../../public/srd/conditions.json?raw'
import itemsJson from '../../public/srd/magic-items.json?raw'
import monstersJson from '../../public/srd/monsters.json?raw'
import spellsJson from '../../public/srd/spells.json?raw'
import { ADVENTURES, allScenes } from '../adventures'
import { startAdventure } from '../adventures/start'
import { toClaudeMessages } from '../bot/claude'
import { tableState } from '../bot/context'
import { advance, begin, resolveCheck, say } from '../bot/engine'
import { awaitingReply, OPENING, pendingCalls, toTurns } from '../bot/history'
import { baseUrl, blockedAsMixedContent, localFetch, mixedContentHelp, onHomeNetwork, toOpenAiMessages } from '../bot/local'
import { currentChoices, matchChoice, scriptedReply } from '../bot/scripted'
import { DEFAULT_SETTINGS, botSettings, clearLog, getLog, modeReady } from '../bot/store'
import { TOOLS, checkOutcome, checkTargets, runTool, sheetBonus } from '../bot/tools'
import type { BotEntry, Choice } from '../bot/types'
import * as R from '../data/character'
import { closeDb } from '../data/db'
import * as store from '../data/store'
import type { Entity } from '../data/types'
import { EMPTY_COMBAT, combatStore } from '../tools/combat'

// The SRD files are served from public/ in the app; here fetch reads them from disk.
const FILES: Record<string, string> = {
  'monsters.json': monstersJson,
  'magic-items.json': itemsJson,
  'spells.json': spellsJson,
  'conditions.json': conditionsJson,
}
vi.stubGlobal('fetch', async (url: string) => {
  const file = Object.keys(FILES).find((f) => String(url).endsWith(f))
  return file ? new Response(FILES[file]) : new Response('missing', { status: 404 })
})

const claude = vi.hoisted(() => ({ replies: [] as { text: string; calls: { id: string; name: string; input: Record<string, unknown> }[]; raw?: unknown }[] }))
vi.mock('../bot/claude', async (orig) => {
  const real = await orig<typeof import('../bot/claude')>()
  return { ...real, claudeReply: vi.fn(async () => claude.replies.shift() ?? { text: 'The end.', calls: [] }) }
})

const at = 0
const P = (text: string, extra: Partial<BotEntry> = {}): BotEntry => ({ t: 'player', id: `p${text}`, at, who: 'Ana', text, ...extra }) as BotEntry
const DM = (text: string, calls: { id: string; name: string; input?: Record<string, unknown> }[] = [], extra = {}): BotEntry =>
  ({ t: 'dm', id: `d${text}`, at, text, calls: calls.map((c) => ({ input: {}, ...c })), by: 'local', ...extra }) as BotEntry
const RES = (callId: string, content: string): BotEntry => ({ t: 'result', id: `r${callId}`, at, callId, name: 'roll_dice', content })

async function freshStore() {
  await closeDb()
  await new Promise((resolve, reject) => {
    const req = indexedDB.deleteDatabase('dm-companion')
    req.onsuccess = resolve
    req.onerror = reject
  })
  await store.load()
  combatStore.set(EMPTY_COMBAT)
}

async function campaignWithParty() {
  const c = await store.saveCampaign({ name: 'Test', description: 'A test campaign' })
  const ana = await store.saveEntity({
    campaignId: c.id,
    kind: 'character',
    name: 'Ana Swift',
    fields: {
      level: 5, class: 'Rogue', maxHp: 33, hp: 33, ac: 15,
      abilities: { str: 8, dex: 16, con: 12, int: 12, wis: 14, cha: 10 },
      saves: ['Dexterity'], skills: ['Stealth', 'Perception'], expertise: ['Stealth'],
      inventory: [{ name: 'Potion of Healing', qty: 2, note: '' }], coins: { cp: 0, sp: 0, ep: 0, gp: 10, pp: 0 },
    },
  })
  const bo = await store.saveEntity({ campaignId: c.id, kind: 'character', name: 'Bo', fields: { level: 1, maxHp: 10, exhaustion: 1 } })
  return { c, ana, bo }
}

const entity = (id: string): Entity => store.getState().entities.find((e) => e.id === id)!

describe('the conversation sent to the AI', () => {
  it('only sends the newest chapter, and starts with the players', () => {
    const turns = toTurns([P('old'), { t: 'chapter', id: 'c', at, title: 'Chapter 2' }, DM('Hello'), P('hi')])
    expect(turns.map((t) => t.role)).toEqual(['user', 'assistant', 'user'])
    expect(turns[0]).toMatchObject({ text: OPENING })
  })

  it('fills in a result for a tool call that never got one, the same way every time', () => {
    const log = [P('go'), DM('Rolling', [{ id: 'a', name: 'roll_dice' }, { id: 'b', name: 'roll_dice' }]), RES('a', '7'), P('next')]
    const turns = toTurns(log)
    expect(turns.filter((t) => t.role === 'tool').map((t) => (t.role === 'tool' ? [t.callId, t.error ?? false] : null))).toEqual([
      ['a', false],
      ['b', true],
    ])
    expect(toTurns(log)).toEqual(turns)
  })

  it('knows when checks are waiting and when the bot owes a reply', () => {
    const log = [P('go'), DM('Roll!', [{ id: 'k', name: 'ask_check' }])]
    expect(pendingCalls(log).map((c) => c.id)).toEqual(['k'])
    expect(awaitingReply(log)).toBe(false)
    const done = [...log, RES('k', '15')]
    expect(pendingCalls(done)).toEqual([])
    expect(awaitingReply(done)).toBe(true)
  })

  it('builds Claude messages: results grouped after the call, Claude’s own replies resent exactly', () => {
    const raw = [{ type: 'thinking', thinking: '', signature: 'sig' }, { type: 'text', text: 'You see a door.' }]
    const log = [
      P('look', { state: '<table_state>x</table_state>' }),
      DM('You see a door.', [], { by: 'claude', raw }),
      P('open it'),
      DM('Two rolls', [{ id: 'a', name: 'roll_dice', input: { dice: 'd20' } }, { id: 'b', name: 'roll_dice', input: { dice: 'd6' } }]),
      RES('a', '12'),
      RES('b', '3'),
    ]
    const msgs = toClaudeMessages(toTurns(log))
    expect(msgs.map((m) => m.role)).toEqual(['user', 'assistant', 'user', 'assistant', 'user'])
    expect(msgs[0].content).toEqual([
      { type: 'text', text: 'Ana: look' },
      { type: 'text', text: '<table_state>x</table_state>' },
    ])
    expect(msgs[1].content).toBe(raw)
    expect((msgs[3].content as { type: string }[]).map((b) => b.type)).toEqual(['text', 'tool_use', 'tool_use'])
    expect((msgs[4].content as { type: string; tool_use_id?: string }[]).map((b) => b.tool_use_id)).toEqual(['a', 'b'])
  })

  it('builds OpenAI-style messages for a local server', () => {
    const msgs = toOpenAiMessages('SYS', toTurns([P('hi', { state: 'S' }), DM('Roll', [{ id: 'a', name: 'roll_dice', input: { dice: 'd4' } }]), RES('a', '2')]))
    expect(msgs[0]).toEqual({ role: 'system', content: 'SYS' })
    expect(msgs[1]).toEqual({ role: 'user', content: 'Ana: hi\n\nS' })
    expect(msgs[2].tool_calls?.[0].function).toEqual({ name: 'roll_dice', arguments: '{"dice":"d4"}' })
    expect(msgs[3]).toEqual({ role: 'tool', tool_call_id: 'a', content: '2' })
  })

  it('keeps tools in a fixed order with closed schemas', () => {
    expect(TOOLS.map((t) => t.name)).toEqual([
      'ask_check', 'roll_dice', 'start_combat', 'combat_status', 'next_turn', 'end_combat', 'change_hp', 'set_condition',
      'change_inventory', 'change_coins', 'long_rest', 'short_rest', 'lookup_rules', 'go_to_scene', 'remember', 'map_status', 'move_token',
    ])
    for (const t of TOOLS) expect(t.input_schema.additionalProperties).toBe(false)
  })
})

describe('local AI address', () => {
  it('adds https and /v1', () => {
    expect(baseUrl('my-pc.tail1.ts.net')).toBe('https://my-pc.tail1.ts.net/v1')
    expect(baseUrl('https://my-pc.tail1.ts.net/')).toBe('https://my-pc.tail1.ts.net/v1')
    expect(baseUrl('http://192.168.1.5:11434/v1')).toBe('http://192.168.1.5:11434/v1')
  })

  it('uses plain http for home-network addresses typed without one', () => {
    expect(baseUrl('192.168.1.20:11434')).toBe('http://192.168.1.20:11434/v1')
    expect(baseUrl('10.0.0.4:1234/')).toBe('http://10.0.0.4:1234/v1')
    expect(baseUrl('my-pc.local:11434')).toBe('http://my-pc.local:11434/v1')
    expect(baseUrl('localhost:11434')).toBe('http://localhost:11434/v1')
    expect(baseUrl('ollama.example.com')).toBe('https://ollama.example.com/v1')
  })

  it('knows which addresses are at home', () => {
    expect(onHomeNetwork('192.168.0.9')).toBe('local')
    expect(onHomeNetwork('172.20.1.1')).toBe('local')
    expect(onHomeNetwork('172.32.1.1')).toBeNull()
    expect(onHomeNetwork('100.101.1.2')).toBe('local')
    expect(onHomeNetwork('127.0.0.1')).toBe('loopback')
    expect(onHomeNetwork('[::1]')).toBe('loopback')
    expect(onHomeNetwork('8.8.8.8')).toBeNull()
    expect(onHomeNetwork('pc.ts.net')).toBeNull()
  })

  it('spots http calls the browser may block, and says what to do', () => {
    expect(blockedAsMixedContent('http://192.168.1.5:11434/v1', 'https:')).toBe(true)
    expect(blockedAsMixedContent('https://pc.ts.net/v1', 'https:')).toBe(false)
    expect(blockedAsMixedContent('http://localhost:11434/v1', 'https:')).toBe(false)
    expect(mixedContentHelp('http://192.168.1.5:11434/v1')).toMatch(/Chrome or Edge.*Allow.*Tailscale/s)
    expect(mixedContentHelp('http://pc.example.com/v1')).toMatch(/https:\/\//)
  })

  it('tells Chrome an http server is on the home network', async () => {
    const seen: RequestInit[] = []
    const was = { fetch: globalThis.fetch, location: (globalThis as { location?: unknown }).location }
    Object.assign(globalThis, { location: { protocol: 'https:' }, fetch: async (_u: string, init: RequestInit) => (seen.push(init), new Response('{}')) })
    try {
      await localFetch('http://192.168.1.5:11434/v1/models')
      await localFetch('http://localhost:11434/v1/models')
      await localFetch('https://pc.ts.net/v1/models')
    } finally {
      Object.assign(globalThis, was)
    }
    expect(seen.map((i) => (i as { targetAddressSpace?: string }).targetAddressSpace)).toEqual(['local', 'loopback', undefined])
  })

  it('says what each mode still needs', () => {
    expect(modeReady(DEFAULT_SETTINGS)).toBeNull()
    expect(modeReady({ ...DEFAULT_SETTINGS, mode: 'claude' })).toMatch(/API key/)
    expect(modeReady({ ...DEFAULT_SETTINGS, mode: 'local', localUrl: 'x' })).toMatch(/model/)
  })
})

describe('Bot DM tools', () => {
  beforeEach(freshStore)

  it('finds the sheet bonus for checks and saves', async () => {
    const { ana } = await campaignWithParty()
    const e = entity(ana.id)
    expect(sheetBonus(e, 'Stealth')).toEqual({ bonus: 9, label: 'Stealth' })
    expect(sheetBonus(e, 'Wisdom (Perception)')).toEqual({ bonus: 5, label: 'Perception' })
    expect(sheetBonus(e, 'Dexterity saving throw')).toEqual({ bonus: 6, label: 'Dexterity save' })
    expect(sheetBonus(e, 'DEX save')).toEqual({ bonus: 6, label: 'Dexterity save' })
    expect(sheetBonus(e, 'Strength')).toEqual({ bonus: -1, label: 'Strength' })
    expect(sheetBonus(e, 'initiative')?.bonus).toBe(3)
    expect(sheetBonus(e, 'attack with dagger')).toBeNull()
  })

  it('works out who rolls, with Exhaustion, and judges the results', async () => {
    const { c } = await campaignWithParty()
    const all = checkTargets(c.id, { who: 'everyone', check: 'Stealth' })
    expect(all.map((t) => [t.name, t.bonus])).toEqual([
      ['Ana Swift', 9],
      ['Bo', -2], // +0 Dex, -2 for Exhaustion 1
    ])
    expect(checkTargets(c.id, { who: 'ana', check: 'attack', bonus: 7 })).toMatchObject([{ name: 'Ana Swift', bonus: 7 }])
    const out = checkOutcome({ check: 'Stealth', dc: 12 }, all, [
      { name: 'Ana Swift', d20: 20, total: 29 },
      { name: 'Bo', d20: 5, total: 3 },
    ])
    expect(out.content).toContain('Ana Swift: 29 on Stealth (d20 20 +9) (natural 20!) – success')
    expect(out.content).toContain('Bo: 3 on Stealth (d20 5 -2) – failure')
  })

  it('takes a short rest: Hit Dice spent as asked, never past full HP', async () => {
    const { c, ana } = await campaignWithParty()
    await store.saveEntity({ ...ana, fields: { ...ana.fields, hp: 10 } })
    const out = await runTool(c.id, { id: 'r', name: 'short_rest', input: { character: 'Ana', hit_dice: 2 } })
    expect(out.content).toMatch(/^☕ Short rest\. Ana Swift spent 2 Hit Dice \(\+\d+, \+\d+ HP\): \d+\/33 HP, 3 of 5 Hit Dice left \(d8\)\.$/)
    const after = store.getState().entities.find((e) => e.id === ana.id)!
    expect(after.fields.hitDiceUsed).toBe(2)
    expect((await runTool(c.id, { id: 'r2', name: 'short_rest', input: { character: 'Nobody' } })).error).toBe(true)
  })

  it('starts a fight with SRD monsters and the party, and records damage on sheets', async () => {
    const { c, ana } = await campaignWithParty()
    const start = await runTool(c.id, { id: '1', name: 'start_combat', input: { monsters: [{ name: 'goblin warrior', count: 2 }, { name: 'Nonsuch', count: 1 }] } })
    expect(start.error).toBeUndefined()
    expect(start.content).toContain('Not found, so not added: Nonsuch')
    const fight = combatStore.get()
    expect(fight.combatants.map((x) => x.name).sort()).toEqual(['Ana Swift', 'Bo', 'Goblin Warrior 1', 'Goblin Warrior 2'])
    expect(fight.round).toBe(1)
    expect(fight.combatants.every((x) => x.init !== null)).toBe(true)

    const hit = await runTool(c.id, { id: '2', name: 'change_hp', input: { target: 'Ana', damage: 8 } })
    expect(hit.content).toContain('HP 25/33')
    expect(R.hpOf(entity(ana.id)).hp).toBe(25) // synced to the sheet

    const gob = await runTool(c.id, { id: '3', name: 'change_hp', input: { target: 'Goblin Warrior 2', damage: 50 } })
    expect(gob.content).toContain('Defeated')

    await runTool(c.id, { id: '4', name: 'set_condition', input: { target: 'Ana', condition: 'poisoned', active: true } })
    expect(R.conditions(entity(ana.id))).toEqual(['Poisoned'])
    expect((await runTool(c.id, { id: '5', name: 'set_condition', input: { target: 'Ana', condition: 'Sleepy', active: true } })).error).toBe(true)

    const next = await runTool(c.id, { id: '6', name: 'next_turn', input: {} })
    expect(next.content).toMatch(/Round \d: .+’s turn/)
    await runTool(c.id, { id: '7', name: 'end_combat', input: {} })
    expect(combatStore.get().combatants.map((x) => x.name).sort()).toEqual(['Ana Swift', 'Bo'])
    expect(R.conditions(entity(ana.id))).toEqual([]) // ending the fight clears conditions, as the tracker does
  })

  it('puts a fight on the battle map and moves tokens by the rules', async () => {
    const { c } = await campaignWithParty()
    expect((await runTool(c.id, { id: 'm0', name: 'move_token', input: { name: 'Ana' } })).error).toBe(true) // no map yet
    const map = await store.saveEntity({ campaignId: c.id, kind: 'map', name: 'Cave', fields: { width: 16, height: 8 } })
    const start = await runTool(c.id, { id: 'm1', name: 'start_combat', input: { monsters: [{ name: 'Goblin Warrior', count: 1 }] } })
    expect(start.content).toContain('Placed on the battle map "Cave": Ana Swift, Bo, Goblin Warrior')
    const state = tableState(c.id, [], false).text
    expect(state).toContain('Battle map "Cave": 16 × 8 squares')
    expect(state).toMatch(/Ana Swift: Goblin Warrior \d+ ft/)

    const pic = await runTool(c.id, { id: 'm2', name: 'map_status', input: {} })
    expect(pic.content).toContain(' 1 ................')
    expect(pic.content).toContain('1 = Ana Swift')

    // The goblin closes in, stopping next to Ana; then can't go further than its speed.
    const close = await runTool(c.id, { id: 'm3', name: 'move_token', input: { name: 'goblin', toward: 'Ana', dash: true } })
    expect(close.error).toBeUndefined()
    expect(close.content).toMatch(/Goblin Warrior moves \d+ ft to \(\d+,\d+\), 5 ft from Ana Swift/)
    expect(close.card).toMatchObject({ link: 'map', mapId: map.id })
    const far = await runTool(c.id, { id: 'm4', name: 'move_token', input: { name: 'Bo', column: 16, row: 8, dash: false } })
    expect(far.error).toBe(true)
    expect(far.content).toContain("can't reach (16,8)")
    const wall = await runTool(c.id, { id: 'm5', name: 'move_token', input: { name: 'Bo', column: 99, row: 1 } })
    expect(wall.content).toContain('off the map')
  })

  it('changes inventory and coins, refusing to go below zero', async () => {
    const { c, ana } = await campaignWithParty()
    expect((await runTool(c.id, { id: '1', name: 'change_inventory', input: { character: 'Ana', item: 'potion of healing', change: -1 } })).content).toContain('now 1')
    expect((await runTool(c.id, { id: '2', name: 'change_inventory', input: { character: 'Ana', item: 'Potion of Healing', change: -5 } })).error).toBe(true)
    await runTool(c.id, { id: '3', name: 'change_inventory', input: { character: 'Ana', item: 'Rope', change: 1 } })
    expect(R.inventory(entity(ana.id)).map((i) => `${i.name}×${i.qty}`)).toEqual(['Potion of Healing×1', 'Rope×1'])
    await runTool(c.id, { id: '4', name: 'change_coins', input: { character: 'Ana', coin: 'gp', change: -4 } })
    expect(R.coins(entity(ana.id)).gp).toBe(6)
    expect((await runTool(c.id, { id: '5', name: 'change_coins', input: { character: 'Ana', coin: 'gp', change: -40 } })).error).toBe(true)
  })

  it('rolls dice, looks up rules and keeps notes', async () => {
    const { c } = await campaignWithParty()
    const r = await runTool(c.id, { id: '1', name: 'roll_dice', input: { dice: '2d6+3', reason: 'Goblin damage' } })
    expect(r.content).toMatch(/^2d6 \+ 3 = \d+$/)
    expect(r.card).toMatchObject({ kind: 'roll', label: 'Goblin damage' })
    expect((await runTool(c.id, { id: '2', name: 'roll_dice', input: { dice: 'lots' } })).error).toBe(true)
    expect((await runTool(c.id, { id: '3', name: 'lookup_rules', input: { kind: 'spell', name: 'fireball' } })).content).toContain('Fireball')
    expect((await runTool(c.id, { id: '4', name: 'lookup_rules', input: { kind: 'monster', name: 'Owlbear' } })).content).toContain('AC')
    await runTool(c.id, { id: '5', name: 'remember', input: { note: 'The innkeeper owes Ana a favour.' } })
    expect(getLog(c.id).memory).toEqual(['The innkeeper owes Ana a favour.'])
    expect((await runTool(c.id, { id: '6', name: 'go_to_scene', input: { scene_id: 'mill' } })).error).toBe(true)
    clearLog(c.id)
  })

  it('moves an adventure on to another scene and tells the AI all about it', async () => {
    const adv = ADVENTURES[0]
    const c = await startAdventure(adv)
    const to = allScenes(adv)[1].scene
    const out = await runTool(c.id, { id: '1', name: 'go_to_scene', input: { scene_id: to.id } })
    expect(out.content).toContain(`SCENE "${to.id}"`)
    expect(out.content).toContain('DM notes (secret)')
    const run = store.getState().campaigns.find((x) => x.id === c.id)!.adventure!
    expect(run.scene).toBe(to.id)
    expect(run.visited).toContain(to.id)
    const state = tableState(c.id, [], true).text
    expect(state).toContain(`Current scene:\nSCENE "${to.id}"`)
    expect(tableState(c.id, [], false).text).toContain('(details given earlier)')
  })
})

describe('scripted Bot DM', () => {
  beforeEach(async () => {
    await freshStore()
    botSettings.set(DEFAULT_SETTINGS)
  })

  it('matches typed words to the choices on offer', () => {
    const choices: Choice[] = [
      { label: '👀 Look around', action: { k: 'look' } },
      { label: '💬 Talk to Marta Reed', action: { k: 'talk', npc: 'x' } },
      { label: '→ Follow the sleepwalkers to the pond', action: { k: 'scene', to: 'pond' } },
    ]
    expect(matchChoice('👀 Look around', choices)?.action.k).toBe('look')
    expect(matchChoice('I want to talk to Marta', choices)?.action.k).toBe('talk')
    expect(matchChoice('we follow the sleepwalkers', choices)?.action.k).toBe('scene')
    expect(matchChoice('I juggle', choices)).toBeUndefined()
  })

  it('opens an adventure with its read-aloud text and choices', async () => {
    const adv = ADVENTURES[0]
    const c = await startAdventure(adv)
    const first = allScenes(adv)[0].scene
    const r = await scriptedReply(c.id, { entries: [], memory: [] })
    expect(r.text).toContain(first.title)
    expect(r.text).toContain(first.read![0].slice(0, 30))
    expect(r.choices!.map((x) => x.action.k)).toContain('scene')
  })

  it('answers a yes/no question with the oracle', async () => {
    const { c } = await campaignWithParty()
    const r = await scriptedReply(c.id, { entries: [P('Is the door locked?')], memory: [] }, () => 4)
    expect(r.text).toContain('(4 of 6): **Yes, but there is a cost')
  })

  it('answers rules questions in its own words', async () => {
    const { c } = await campaignWithParty()
    const ask = async (q: string) => (await scriptedReply(c.id, { entries: [P(q)], memory: [] })).text
    expect(await ask('How does grappling work?')).toContain('**Grappling**')
    expect(await ask('what happens at 0 hp?')).toContain('Death Saves')
    expect(await ask('How does a light weapon work?')).toContain('two weapons')
    expect(await ask('What does cover do?')).toContain('Half Cover')
    expect(await ask('how much is a gold piece worth in silver?')).toContain('10 silver')
  })

  it('looks up conditions, spells, monsters and magic items', async () => {
    const { c } = await campaignWithParty()
    const ask = async (q: string) => (await scriptedReply(c.id, { entries: [P(q)], memory: [] })).text
    expect(await ask('What does prone do?')).toMatch(/^\*\*Prone\*\*/)
    const fireball = await ask('What does Fireball do?')
    expect(fireball).toContain('**Fireball**: Level 3')
    expect(await ask('How many hit points does an owlbear have?')).toMatch(/\*\*Owlbear\*\*.*\n\d+ Hit Points/)
    expect(await ask('what are the stats for a goblin warrior?')).toContain('AC ')
    expect(await ask('What is a Bag of Holding?')).toContain('**Bag of Holding**')
  })

  it('knows the party and the fight', async () => {
    const { c } = await campaignWithParty()
    const ask = async (q: string, who = '') => (await scriptedReply(c.id, { entries: [P(q, { who } as Partial<BotEntry>)], memory: [] })).text
    expect(await ask('Who is in the party?')).toMatch(/Ana Swift[\s\S]*Bo/)
    expect(await ask('What is Ana’s AC?')).toContain('Armor Class is 15')
    expect(await ask('how much gold does ana have?')).toContain('10 gp')
    expect(await ask('What is my stealth bonus?', 'Ana')).toContain('to Stealth checks')
    expect(await ask('What is my AC?')).toContain('Whose?')
    expect(await ask('Whose turn is it?')).toContain('no fight')
  })

  it('rolls dice, turns actions into checks, and makes up names', async () => {
    const { c } = await campaignWithParty()
    const reply = (q: string, who = '') => scriptedReply(c.id, { entries: [P(q, { who } as Partial<BotEntry>)], memory: [] })
    const dice = await reply('roll 2d6+3')
    expect(dice.calls[0]).toMatchObject({ name: 'roll_dice', input: { dice: '2d6+3' } })
    expect((await reply('roll a d20 with advantage')).calls[0].input.dice).toBe('2d20kh1')
    expect((await reply('roll stats')).calls).toHaveLength(6)
    const climb = await reply('I climb the wall', 'Ana')
    expect(climb.calls[0]).toMatchObject({ name: 'ask_check', input: { who: 'Ana Swift', check: 'Strength (Athletics)' } })
    expect(climb.calls[0].input.success_text).toBeTruthy()
    expect((await reply('give me a dwarf name')).text).toContain('dwarf name')
    expect((await reply('help')).text).toContain('Rules')
  })

  it('has more to say: rumours, markets, camps, and open questions', async () => {
    const { c } = await campaignWithParty()
    const reply = (q: string) => scriptedReply(c.id, { entries: [P(q)], memory: [] })
    expect((await reply('Any rumours?')).text).toMatch(/“.+”/)
    expect((await reply('What can we buy at the market?')).text).toContain('wares')
    expect((await reply('Who stole the crown?')).text).toContain('oracle offers')
    expect((await reply('How many guards are there?')).text).toContain('oracle says')
    const choices = (await reply('we sing a sea shanty badly')).choices!.map((x) => x.action.k)
    expect(choices).toEqual(expect.arrayContaining(['rumour', 'travel', 'shop', 'camp']))
  })

  it('doesn’t repeat itself when it can help it', async () => {
    const { c } = await campaignWithParty()
    const seen = new Set<string>()
    let entries: BotEntry[] = []
    for (let i = 0; i < 20; i++) {
      const r = await scriptedReply(c.id, { entries: [...entries, P('✨ Something happens')], memory: [] })
      seen.add(r.text)
      entries = [...entries, P('✨ Something happens'), DM(r.text)]
    }
    expect(seen.size).toBe(20)
  })

  it('runs a whole scene: choices move the story, checks wait for the players', async () => {
    const adv = ADVENTURES[0]
    const c = await startAdventure(adv)
    await campaignWithParty().then(() => {}) // a party in another campaign doesn’t matter
    await begin(c.id)
    let entries = getLog(c.id).entries
    expect(entries.map((e) => e.t)).toEqual(['chapter', 'dm'])

    // Follow the first way on.
    const go = currentChoices(entries).find((x) => x.action.k === 'scene')!
    await say(c.id, '', go.label)
    const run = store.getState().campaigns.find((x) => x.id === c.id)!.adventure!
    expect(run.scene).toBe((go.action as { to: string }).to)

    // Find a scene with a check, try it, and roll.
    const withCheck = allScenes(adv).find((s) => s.scene.checks?.length)!.scene
    await store.updateAdventureRun(c.id, (r) => ({ ...r, scene: withCheck.id }))
    await say(c.id, '', 'look around')
    const tryIt = currentChoices(getLog(c.id).entries).find((x) => x.action.k === 'check')!
    await say(c.id, '', tryIt.label)
    entries = getLog(c.id).entries
    const [call] = pendingCalls(entries)
    expect(call.name).toBe('ask_check')
    await say(c.id, '', 'ignored while a check is waiting')
    expect(getLog(c.id).entries.length).toBe(entries.length)

    await resolveCheck(c.id, call.id, call.input, [{ name: 'Table', bonus: 0, label: 'x' }], [{ name: 'Table', d20: 20, total: 20 }])
    const last = getLog(c.id).entries.at(-1)!
    expect(last.t).toBe('dm')
    expect(last.t === 'dm' && last.text).toBe(withCheck.checks![0].text)
    clearLog(c.id)
  })
})

describe('AI Bot DM loop', () => {
  beforeEach(async () => {
    await freshStore()
    botSettings.set({ ...DEFAULT_SETTINGS, mode: 'claude', claudeKey: 'sk-test' })
    claude.replies.length = 0
  })

  it('sends the table state, runs tools, and stops for the players’ checks', async () => {
    const { c } = await campaignWithParty()
    claude.replies.push(
      { text: 'Goblins burst from the reeds!', calls: [{ id: 't1', name: 'start_combat', input: { monsters: [{ name: 'Goblin Warrior', count: 1 }] } }] },
      { text: 'Ana, strike!', calls: [{ id: 't2', name: 'ask_check', input: { who: 'Ana', check: 'attack', bonus: 5, dc: 15, reason: 'Shortsword' } }] },
      { text: 'Your blade finds its mark.', calls: [] },
    )
    await begin(c.id)
    let entries = getLog(c.id).entries
    const opening = entries.find((e) => e.t === 'player')!
    expect(opening.t === 'player' && opening.state).toContain('Ana Swift (Rogue 5)')
    expect(entries.map((e) => e.t)).toEqual(['chapter', 'player', 'dm', 'result', 'dm'])
    expect(combatStore.get().combatants.length).toBe(3)
    const [call] = pendingCalls(entries)
    expect(call.id).toBe('t2')

    const targets = checkTargets(c.id, call.input)
    await resolveCheck(c.id, 't2', call.input, targets, [{ name: 'Ana Swift', d20: 14, total: 19 }])
    entries = getLog(c.id).entries
    expect(entries.at(-2)).toMatchObject({ t: 'result', callId: 't2' })
    expect(entries.at(-1)).toMatchObject({ t: 'dm', text: 'Your blade finds its mark.' })

    // Nothing changed since, so the next message carries no new table state.
    claude.replies.push({ text: 'Fine.', calls: [] })
    await say(c.id, 'Ana Swift', 'I wait.')
    const mine = getLog(c.id).entries.findLast((e) => e.t === 'player')!
    expect(mine.t === 'player' && mine.state).toContain('Combat tracker') // the fight started since the opening
    claude.replies.push({ text: 'Still fine.', calls: [] })
    await say(c.id, 'Ana Swift', 'I keep waiting.')
    const again = getLog(c.id).entries.findLast((e) => e.t === 'player')!
    expect(again.t === 'player' && again.state).toBeUndefined()
    clearLog(c.id)
  })

  it('shows a clear message when the key is missing instead of calling Claude', async () => {
    const { c } = await campaignWithParty()
    botSettings.set({ ...DEFAULT_SETTINGS, mode: 'claude', claudeKey: '' })
    await advance(c.id)
    expect(getLog(c.id).entries.at(-1)).toMatchObject({ t: 'error' })
    clearLog(c.id)
  })
})

describe('home copy over plain http', () => {
  it('makes ids even where crypto.randomUUID is missing', async () => {
    const was = crypto.randomUUID
    Object.defineProperty(crypto, 'randomUUID', { configurable: true, value: undefined })
    try {
      await import('../polyfills')
      const id = crypto.randomUUID()
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
      expect(crypto.randomUUID()).not.toBe(id)
    } finally {
      Object.defineProperty(crypto, 'randomUUID', { configurable: true, value: was })
    }
  })
})
