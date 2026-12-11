import { allScenes, findScene, getAdventure, runKey } from '../adventures'
import type { AdvScene } from '../adventures/types'
import { level } from '../data/character'
import { getState, updateAdventureRun } from '../data/store'
import type { AdventureRun, Entity, Kind, MonsterGroup } from '../data/types'
import { loadSrd } from '../srd/srd'
import { generateLoot, type Tier } from '../tools/loot'
import { makeName, placeName, tavernName } from '../tools/names'
import { type Rng, pick, secureRng } from '../tools/rng'
import { party } from './context'
import { newId } from './store'
import type { BotEntry, BotLog, Choice, ScriptAction, ToolCall } from './types'

/**
 * The offline Bot DM. It needs no internet or AI: it reads out the adventure,
 * offers choices, asks for checks, starts fights, and answers yes/no questions
 * with an oracle roll. All its tables are original writing.
 */

export interface Reply {
  text: string
  calls: ToolCall[]
  choices?: Choice[]
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

// ---------- original tables ----------

const ORACLE = [
  'No, and things get worse.',
  'No.',
  'No, but there is a small consolation.',
  'Yes, but there is a cost or a complication.',
  'Yes.',
  'Yes, and something extra goes your way.',
]

const EVENTS = [
  'A sudden downpour drives everyone under the nearest roof, where strangers are already sheltering.',
  'A child runs up, presses a folded note into the nearest hand, and vanishes into the crowd.',
  'Smoke rises on the horizon: something is burning, and it is not a campfire.',
  'A merchant’s cart has lost a wheel across the road. The merchant looks very nervous about the cargo.',
  'Someone has been following the party for an hour. They duck out of sight when noticed.',
  'A bell rings three times in the distance. The locals stop what they are doing and go quiet.',
  'An old soldier recognises one of you, or claims to, and insists on buying a drink.',
  'Tracks cross the path: large, clawed, and fresh. They lead toward water.',
  'A wanted poster on a post shows a face the party has seen before.',
  'The ground shakes briefly. Birds burst from the trees all at once.',
  'A wounded messenger staggers in with a sealed letter for someone who is not here.',
  'Two rival guild members are about to come to blows in the street, and each wants the party on their side.',
  'A stray dog adopts the party and refuses to leave. It seems to know the way somewhere.',
  'Strange music drifts from a building that everyone insists has been empty for years.',
  'A shrine by the road has fresh offerings, and one of them is a weapon still wet with blood.',
  'Fog rolls in thick and fast. Voices call out from inside it, using the party’s names.',
  'A noble’s carriage stops beside the party, and a gloved hand beckons from the window.',
  'The party’s next meal or drink tastes strange. Someone nearby is watching closely to see if they finish it.',
  'A map falls out of a passing traveller’s pack. An X is marked in fresh ink.',
  'Lightning strikes a tree nearby, splitting it open to show something hidden inside the trunk.',
]

const PLACE_LOOKS = [
  'Moss-covered stones lean together like old men sharing a secret.',
  'The air smells of wet ash, and the only sound is dripping water.',
  'Lanterns burn in the windows, but no one answers a knock.',
  'Wildflowers grow here in a perfect ring, and nothing else grows inside it.',
  'Carvings on the walls show a battle; someone has scratched out every face.',
  'The floor is scattered with old bones, picked clean and neatly sorted by size.',
  'A cold wind blows from a crack in the ground, carrying a faint hum.',
  'Everything is covered in dust except one chair, which looks recently used.',
]

const MANNERS = [
  'speaks in a whisper and keeps glancing at the door',
  'laughs too loudly at everything',
  'is suspicious of strangers but loves to gossip',
  'wants something from the party and is bad at hiding it',
  'is kind, tired, and owed money by half the town',
  'answers every question with another question',
  'is very proud of a small and unimpressive achievement',
  'is plainly lying about something, but seems frightened rather than wicked',
]

/** Random fights by party level: original groupings of SRD 5.2 monsters. */
const FIGHTS: { upTo: number; groups: { name: string; count: number }[][] }[] = [
  {
    upTo: 2,
    groups: [
      [{ name: 'Goblin Warrior', count: 3 }],
      [{ name: 'Wolf', count: 2 }],
      [{ name: 'Skeleton', count: 3 }],
      [{ name: 'Bandit', count: 3 }],
      [{ name: 'Giant Rat', count: 4 }],
      [{ name: 'Kobold Warrior', count: 4 }],
      [{ name: 'Cultist', count: 2 }, { name: 'Zombie', count: 1 }],
    ],
  },
  {
    upTo: 4,
    groups: [
      [{ name: 'Bugbear Warrior', count: 1 }, { name: 'Goblin Warrior', count: 3 }],
      [{ name: 'Ghoul', count: 2 }],
      [{ name: 'Hobgoblin Warrior', count: 3 }],
      [{ name: 'Dire Wolf', count: 2 }],
      [{ name: 'Bandit Captain', count: 1 }, { name: 'Bandit', count: 3 }],
      [{ name: 'Gnoll Warrior', count: 3 }],
      [{ name: 'Harpy', count: 2 }],
    ],
  },
  {
    upTo: 8,
    groups: [
      [{ name: 'Owlbear', count: 1 }],
      [{ name: 'Ogre', count: 2 }],
      [{ name: 'Wight', count: 1 }, { name: 'Zombie', count: 4 }],
      [{ name: 'Manticore', count: 1 }],
      [{ name: 'Gargoyle', count: 2 }],
      [{ name: 'Basilisk', count: 1 }],
    ],
  },
  {
    upTo: 99,
    groups: [
      [{ name: 'Troll', count: 2 }],
      [{ name: 'Hill Giant', count: 2 }],
      [{ name: 'Wraith', count: 1 }, { name: 'Specter', count: 3 }],
      [{ name: 'Young Green Dragon', count: 1 }],
    ],
  },
]

// ---------- helpers ----------

const HELP =
  'Tap an option below, or type a yes/no question ending in “?” and I’ll roll the oracle. ' +
  'I’m the offline bot, so I can’t follow everything you type; for a DM that understands anything, switch to Claude or a local AI in Bot DM settings.'

function words(s: string): Set<string> {
  return new Set(
    s
      .toLowerCase()
      .replace(/[^a-z0-9 ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 3 && !['with', 'that', 'this', 'into', 'from', 'then', 'there', 'their', 'what', 'have'].includes(w)),
  )
}

/** The choice a typed message most likely means, if any. */
export function matchChoice(textIn: string, choices: Choice[]): Choice | undefined {
  const t = textIn.trim().toLowerCase()
  const exact = choices.find((c) => c.label.toLowerCase() === t)
  if (exact) return exact
  const said = words(t)
  const keyword = (c: Choice) => {
    const a = c.action
    if (a.k === 'look' && /\b(look|examine|explore|around|describe)\b/.test(t)) return 3
    if (a.k === 'fight' && /\b(attack|fight|charge|kill)\b/.test(t)) return 3
    if ((a.k === 'treasure' || a.k === 'loot') && /\b(treasure|loot|search|gold)\b/.test(t)) return 3
    if (a.k === 'talk' && /\b(talk|speak|ask|chat|greet)\b/.test(t)) return 1
    if (a.k === 'scene' && /\b(go|leave|head|travel|enter|follow)\b/.test(t)) return 1
    return 0
  }
  let best: Choice | undefined
  let bestScore = 0
  for (const c of choices) {
    const overlap = [...words(c.label)].filter((w) => said.has(w)).length
    const score = overlap * 2 + keyword(c)
    if (score > bestScore) {
      best = c
      bestScore = score
    }
  }
  return bestScore >= 2 ? best : undefined
}

interface Ctx {
  cid: string
  run?: AdventureRun
  scene?: AdvScene
  byId: Map<string, Entity>
  rng: Rng
}

function context(cid: string, rng: Rng): Ctx {
  const { campaigns, entities } = getState()
  const run = campaigns.find((c) => c.id === cid)?.adventure
  const adv = getAdventure(run?.id)
  const scene = adv && run ? (findScene(adv, run.scene) ?? allScenes(adv)[0]).scene : undefined
  const byId = new Map(entities.filter((e) => e.campaignId === cid).map((e) => [e.id, e]))
  return { cid, run, scene, byId, rng }
}

const entityOf = (ctx: Ctx, kind: Kind, key: string | undefined) => (key && ctx.run ? ctx.byId.get(ctx.run.keys[runKey(kind, key)] ?? '') : undefined)

function sceneChoices(ctx: Ctx): Choice[] {
  const sc = ctx.scene
  if (!sc) return freeChoices(ctx)
  const out: Choice[] = [{ label: '👀 Look around', action: { k: 'look' } }]
  for (const c of sc.checks ?? []) out.push({ label: `🎲 Try ${c.skill}`, action: { k: 'check', skill: c.skill, dc: c.dc, text: c.text } })
  for (const key of sc.npcs ?? []) {
    const n = entityOf(ctx, 'npc', key)
    if (n) out.push({ label: `💬 Talk to ${n.name}`, action: { k: 'talk', npc: n.id } })
  }
  const enc = entityOf(ctx, 'encounter', sc.encounter)
  if (enc) out.push({ label: `⚔️ Fight: ${enc.name}`, action: { k: 'fight', encounter: enc.id } })
  if (sc.treasure || sc.items?.length) out.push({ label: '💰 Search for treasure', action: { k: 'treasure' } })
  for (const n of sc.next) out.push({ label: `→ ${n.label}`, action: { k: 'scene', to: n.to } })
  if (!sc.next.length) out.push({ label: '↺ Play the adventure again', action: { k: 'restart' } })
  return out
}

function freeChoices(ctx: Ctx): Choice[] {
  const out: Choice[] = [
    { label: '🗺️ Explore somewhere', action: { k: 'place' } },
    { label: '🧑 Meet someone', action: { k: 'meet' } },
    { label: '✨ Something happens', action: { k: 'event' } },
  ]
  const encounters = [...ctx.byId.values()].filter((e) => e.kind === 'encounter').slice(0, 3)
  for (const e of encounters) out.push({ label: `⚔️ Fight: ${e.name}`, action: { k: 'fight', encounter: e.id } })
  out.push({ label: '⚔️ Random fight', action: { k: 'fight', encounter: '' } })
  out.push({ label: '💰 Find treasure', action: { k: 'loot' } })
  return out
}

function readScene(ctx: Ctx): string {
  const sc = ctx.scene
  if (!sc) return ''
  const place = entityOf(ctx, 'location', sc.location)
  const read = sc.read?.length ? sc.read.join('\n') : str(place?.fields.description)
  return `**${sc.title}**\n${read || 'You look around.'}`
}

/** What the party sees when they look around: the place, and who is here. */
function lookAround(ctx: Ctx): string {
  const sc = ctx.scene
  if (!sc) return pick(PLACE_LOOKS, ctx.rng)
  const place = entityOf(ctx, 'location', sc.location)
  const people = (sc.npcs ?? []).map((k) => entityOf(ctx, 'npc', k)).filter((e): e is Entity => !!e)
  const lines = [place ? `**${place.name}**. ${str(place.fields.description)}` : readScene(ctx)]
  if (people.length) lines.push(`Here: ${people.map((n) => `**${n.name}**${str(n.fields.appearance) ? `, ${str(n.fields.appearance).replace(/\.$/, '')}` : ''}`).join('; ')}.`)
  return lines.join('\n')
}

function check(skill: string, dc: number, success: string, fail: string, reason: string): ToolCall {
  return { id: newId(), name: 'ask_check', input: { who: 'everyone', check: skill, dc, reason, success_text: success, fail_text: fail } }
}

function partyTier(cid: string): number {
  const pcs = party(cid)
  return pcs.length ? Math.round(pcs.reduce((s, e) => s + level(e), 0) / pcs.length) : 1
}

function monsterGroups(ctx: Ctx, encounterId: string): { name: string; count: number }[] {
  const enc = encounterId ? ctx.byId.get(encounterId) : undefined
  if (enc) {
    const groups = Array.isArray(enc.fields.monsters) ? (enc.fields.monsters as MonsterGroup[]) : []
    return groups.flatMap((g) => {
      const m = ctx.byId.get(g.monsterId)
      return m ? [{ name: m.name, count: g.count }] : []
    })
  }
  const lvl = partyTier(ctx.cid)
  return pick(FIGHTS.find((f) => lvl <= f.upTo)!.groups, ctx.rng)
}

async function lootText(cid: string, rng: Rng): Promise<string> {
  const lvl = partyTier(cid)
  const tier = (lvl <= 4 ? 0 : lvl <= 10 ? 1 : lvl <= 16 ? 2 : 3) as Tier
  const items = await loadSrd('items').catch(() => [])
  const loot = generateLoot('individual', tier, items, rng)
  const coinsText = (Object.entries(loot.coins) as [string, number][]).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k}`)
  const things = [...coinsText, ...loot.valuables, ...loot.trinkets, ...loot.magic.map((m) => `**${m.name}** (${m.rarity})`)]
  return things.length ? `You find: ${things.join(', ')}.` : 'You search carefully, but find nothing of value.'
}

// ---------- doing a choice ----------

async function act(ctx: Ctx, a: ScriptAction): Promise<Reply> {
  const choices = () => sceneChoices(ctx)
  switch (a.k) {
    case 'look':
      return { text: lookAround(ctx), calls: [], choices: choices() }
    case 'scene': {
      if (!ctx.run) return { text: HELP, calls: [], choices: choices() }
      const adv = getAdventure(ctx.run.id)!
      const to = findScene(adv, a.to)
      if (!to) return { text: 'That way is closed.', calls: [], choices: choices() }
      await updateAdventureRun(ctx.cid, (r) => ({ ...r, scene: a.to, visited: r.visited.includes(a.to) ? r.visited : [...r.visited, a.to] }))
      const next = { ...ctx, run: { ...ctx.run, scene: a.to }, scene: to.scene }
      return { text: readScene(next), calls: [], choices: sceneChoices(next) }
    }
    case 'restart': {
      if (!ctx.run) return { text: HELP, calls: [], choices: choices() }
      const first = allScenes(getAdventure(ctx.run.id)!)[0].scene
      return act(ctx, { k: 'scene', to: first.id })
    }
    case 'check':
      return {
        text: `Who tries? Each character who has a go taps **Roll**.`,
        calls: [check(a.skill, a.dc, a.text, 'Nothing comes of it this time.', '')],
      }
    case 'talk': {
      const n = ctx.byId.get(a.npc)
      if (!n) return { text: 'There’s no one by that name here.', calls: [], choices: choices() }
      const intro = `**${n.name}**${str(n.fields.role) ? `, ${str(n.fields.role)}` : ''}. ${str(n.fields.appearance)} ${str(n.fields.personality)}`.trim()
      const secret = str(n.fields.secrets)
      if (!secret) return { text: intro, calls: [], choices: choices() }
      if (n.fields.attitude === 'Friendly') return { text: `${intro}\nThey tell you what they know: ${secret}`, calls: [], choices: choices() }
      return {
        text: `${intro}\nWill they open up? Someone make a Charisma (Persuasion) check.`,
        calls: [check('Charisma (Persuasion)', n.fields.attitude === 'Hostile' ? 15 : 12, `${n.name} opens up: ${secret}`, `${n.name} won’t say any more for now.`, `win ${n.name} over`)],
      }
    }
    case 'fight': {
      const groups = monsterGroups(ctx, a.encounter)
      const enc = a.encounter ? ctx.byId.get(a.encounter) : undefined
      const setup = enc ? str(enc.fields.setup) : `${groups.map((g) => `${g.count} × ${g.name}`).join(' and ')} attack!`
      return {
        text: `${setup}\nRoll the fight on the combat tracker; come back here when it’s over.`,
        calls: [{ id: newId(), name: 'start_combat', input: { monsters: groups } }],
        choices: ctx.scene
          ? [{ label: '💰 Search for treasure', action: { k: 'treasure' } }, ...sceneChoices(ctx).filter((c) => c.action.k !== 'fight' && c.action.k !== 'treasure')]
          : [{ label: '💰 Search the fallen', action: { k: 'loot' } }, ...freeChoices(ctx).filter((c) => c.action.k !== 'fight')],
      }
    }
    case 'treasure': {
      const sc = ctx.scene
      const items = (sc?.items ?? []).map((k) => entityOf(ctx, 'item', k)).filter((e): e is Entity => !!e)
      const text = sc?.treasure || items.length ? [sc?.treasure, items.length ? `Among it: ${items.map((i) => `**${i.name}**`).join(', ')}.` : ''].filter(Boolean).join('\n') : await lootText(ctx.cid, ctx.rng)
      return { text: `${text}\nAdd what you keep to your character sheets.`, calls: [], choices: choices() }
    }
    case 'loot':
      return { text: `${await lootText(ctx.cid, ctx.rng)}\nAdd what you keep to your character sheets.`, calls: [], choices: freeChoices(ctx) }
    case 'oracle': {
      const r = ctx.rng(6)
      return { text: `🔮 The oracle answers (${r} of 6): **${ORACLE[r - 1]}**`, calls: [], choices: choices() }
    }
    case 'event':
      return { text: pick(EVENTS, ctx.rng), calls: [], choices: choices() }
    case 'place': {
      const locs = [...ctx.byId.values()].filter((e) => e.kind === 'location')
      const loc = locs.length && ctx.rng(3) > 1 ? pick(locs, ctx.rng) : null
      const text = loc
        ? `**${loc.name}**. ${str(loc.fields.description) || pick(PLACE_LOOKS, ctx.rng)}`
        : `**${ctx.rng(2) === 1 ? placeName(ctx.rng) : tavernName(ctx.rng)}**. ${pick(PLACE_LOOKS, ctx.rng)}`
      return { text, calls: [], choices: choices() }
    }
    case 'meet': {
      const npcs = [...ctx.byId.values()].filter((e) => e.kind === 'npc')
      if (npcs.length && ctx.rng(3) > 1) return act(ctx, { k: 'talk', npc: pick(npcs, ctx.rng).id })
      return { text: `You meet **${makeName('human', ctx.rng)}**, who ${pick(MANNERS, ctx.rng)}.`, calls: [], choices: choices() }
    }
  }
}

/** The newest entry that isn't an error. */
const lastReal = (entries: BotEntry[]) => [...entries].reverse().find((e) => e.t !== 'error')

/** The choices on offer: from the newest DM message. */
export function currentChoices(entries: BotEntry[]): Choice[] {
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i]
    if (e.t === 'player') return []
    if (e.t === 'dm') return e.choices ?? []
  }
  return []
}

/** The scripted bot's next message. */
export async function scriptedReply(cid: string, log: BotLog, rng: Rng = secureRng): Promise<Reply> {
  const ctx = context(cid, rng)
  const last = lastReal(log.entries)

  // A check the bot asked for has been rolled: say how it went.
  if (last?.t === 'result' && last.name === 'ask_check') {
    const call = log.entries.flatMap((e) => (e.t === 'dm' ? e.calls : [])).find((c) => c.id === last.callId)
    const passed = /– success|natural 20/.test(last.content)
    const text = passed ? str(call?.input.success_text) || 'It works!' : str(call?.input.fail_text) || 'No luck this time.'
    return { text, calls: [], choices: sceneChoices(ctx) }
  }

  if (!last || last.t === 'chapter') {
    const intro = ctx.scene ? readScene(ctx) : `Welcome, adventurers. Where does your story take you?`
    return { text: `${intro}\n\n${HELP}`, calls: [], choices: sceneChoices(ctx) }
  }

  if (last.t === 'player') {
    const offered = currentChoices(log.entries.slice(0, log.entries.lastIndexOf(last)))
    const pickd = matchChoice(last.text, offered.length ? offered : sceneChoices(ctx))
    if (pickd) return act(ctx, pickd.action)
    if (last.text.trim().endsWith('?')) return act(ctx, { k: 'oracle' })
    return { text: `Decide together how that goes, then carry on. ${HELP}`, calls: [], choices: sceneChoices(ctx) }
  }

  return { text: HELP, calls: [], choices: sceneChoices(ctx) }
}
