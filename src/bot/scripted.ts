import { allScenes, findScene, getAdventure, runKey } from '../adventures'
import type { AdvScene } from '../adventures/types'
import { level } from '../data/character'
import { getState, updateAdventureRun } from '../data/store'
import type { AdventureRun, Entity, Kind, MonsterGroup } from '../data/types'
import { loadSrd } from '../srd/srd'
import { generateLoot, type Tier } from '../tools/loot'
import { makeName, type NameStyle, placeName, tavernName } from '../tools/names'
import { type Rng, secureRng } from '../tools/rng'
import { answer, isQuestion, namedFoes, oracleAnswer } from './answers'
import { party } from './context'
import {
  CAMP, CHECK_FAILS, CHECK_PROMPTS, EVENTS, FIGHT_INTROS, FIGHT_OUTROS, FIGHTS, MANNERS, OCCUPATIONS, OPEN_ENDED, PLACE_LOOKS, RUMOURS, SHOP,
  SHOPKEEPERS, SIGHTS, SMELLS, SOUNDS, TRAVEL, WANTS, WEATHER,
} from './offlineTables'
import { newId } from './store'
import type { BotEntry, BotLog, Choice, ScriptAction, ToolCall } from './types'

/**
 * The offline Bot DM. It needs no internet or AI: it reads out the adventure,
 * offers choices, asks for checks, starts fights, answers questions about the
 * rules, the SRD and the party, and rolls an oracle for anything else.
 * All its tables are original writing (see offlineTables.ts).
 */

export interface Reply {
  text: string
  calls: ToolCall[]
  choices?: Choice[]
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

// ---------- helpers ----------

const HELP =
  'Tap an option below, or type to me: ask about the rules, a monster, a spell or your characters, say what you do (“I climb the wall”), or ask a question and I’ll roll the oracle. Type **help** for more. ' +
  'I’m the offline bot, so I can’t follow everything; for a DM that understands anything, switch to Claude or a local AI in Bot DM settings.'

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
  /** What the bot said lately, so it can avoid repeating itself. */
  recent: string
}

/** A random line the bot hasn't used lately, if there is one. */
function fresh<T extends string>(ctx: Ctx, list: readonly T[]): T {
  const unused = list.filter((x) => !ctx.recent.includes(x))
  const from = unused.length ? unused : list
  return from[(ctx.rng(from.length) - 1) % from.length]
}
const anyOf = <T,>(rng: Rng, list: readonly T[]): T => list[(rng(list.length) - 1) % list.length]

function context(cid: string, rng: Rng, entries: BotEntry[] = []): Ctx {
  const { campaigns, entities } = getState()
  const run = campaigns.find((c) => c.id === cid)?.adventure
  const adv = getAdventure(run?.id)
  const scene = adv && run ? (findScene(adv, run.scene) ?? allScenes(adv)[0]).scene : undefined
  const byId = new Map(entities.filter((e) => e.campaignId === cid).map((e) => [e.id, e]))
  const recent = entries
    .slice(-40)
    .flatMap((e) => (e.t === 'dm' ? [e.text] : []))
    .join('\n')
  return { cid, run, scene, byId, rng, recent }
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
    { label: '👂 Hear a rumour', action: { k: 'rumour' } },
    { label: '🥾 Travel on', action: { k: 'travel' } },
    { label: '🛒 Visit a market', action: { k: 'shop' } },
    { label: '🏕️ Make camp', action: { k: 'camp' } },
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
  if (!sc) return `${fresh(ctx, PLACE_LOOKS)}\n${senses(ctx)}`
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
  return anyOf(ctx.rng, FIGHTS.find((f) => lvl <= f.upTo)!.groups)
}

function senses(ctx: Ctx): string {
  return `You notice ${fresh(ctx, SIGHTS)}. You hear ${fresh(ctx, SOUNDS)}, and smell ${fresh(ctx, SMELLS)}.`
}

/** Winter, spring, summer or autumn, from today's date. */
const season = () => [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][new Date().getMonth()]

const STYLES: NameStyle[] = ['human', 'human', 'human', 'elf', 'dwarf', 'halfling', 'gnome', 'orc']
const someone = (ctx: Ctx) => makeName(anyOf(ctx.rng, STYLES), ctx.rng)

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

async function act(ctx: Ctx, a: ScriptAction, foes?: { name: string; count: number }[]): Promise<Reply> {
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
        text: fresh(ctx, CHECK_PROMPTS),
        calls: [check(a.skill, a.dc, a.text, fresh(ctx, CHECK_FAILS), '')],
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
      const groups = foes?.length ? foes : monsterGroups(ctx, a.encounter)
      const enc = a.encounter ? ctx.byId.get(a.encounter) : undefined
      const one = groups.length === 1 && groups[0].count === 1
      const who = groups.map((g) => (g.count === 1 ? `${/^[AEIOU]/.test(g.name) ? "an" : "a"} ${g.name}` : `${g.count} × ${g.name}`)).join(' and ')
      const setup = enc && str(enc.fields.setup) ? str(enc.fields.setup) : fresh(ctx, FIGHT_INTROS).replace('{foes}', who).replace('{s}', one ? 's' : '').replace('{have}', one ? 'has' : 'have')
      const setupText = setup.charAt(0).toUpperCase() + setup.slice(1)
      return {
        text: `${setupText}\n${fresh(ctx, FIGHT_OUTROS)}`,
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
    case 'oracle':
      return { text: oracleAnswer('?', ctx.rng), calls: [], choices: choices() }
    case 'event':
      return { text: fresh(ctx, EVENTS), calls: [], choices: choices() }
    case 'rumour': {
      const teller = `**${someone(ctx)}**, ${anyOf(ctx.rng, OCCUPATIONS)},`
      return { text: `${teller} ${anyOf(ctx.rng, ['leans in close', 'lowers their voice', 'looks around, then whispers', 'grins and says'])}: “${fresh(ctx, RUMOURS)}”`, calls: [], choices: choices() }
    }
    case 'weather':
      return { text: `🌦️ ${fresh(ctx, WEATHER[season()])}`, calls: [], choices: choices() }
    case 'travel':
      return { text: `${fresh(ctx, WEATHER[season()])}\n${fresh(ctx, TRAVEL)}`, calls: [], choices: choices() }
    case 'camp': {
      const night = fresh(ctx, CAMP)
      const trouble = ctx.rng(6) === 1
      return {
        text: `${night}${trouble ? '\nThen, in the dark, something comes for the camp…' : '\nIf the night passes in peace, everyone gets the benefits of a Long Rest.'}`,
        calls: [],
        choices: trouble ? [{ label: '⚔️ Defend the camp', action: { k: 'fight', encounter: '' } }, ...choices()] : choices(),
      }
    }
    case 'shop': {
      const wares = [...SHOP].sort(() => ctx.rng(3) - 2).slice(0, 7)
      return {
        text: [`🛒 ${anyOf(ctx.rng, SHOPKEEPERS)} runs the stall. Today’s wares:`, ...wares.map((w) => `- ${w.name}: ${w.price}`), 'Haggling? Say “I haggle” and roll Persuasion.'].join('\n'),
        calls: [],
        choices: choices(),
      }
    }
    case 'senses':
      return { text: senses(ctx), calls: [], choices: choices() }
    case 'place': {
      const locs = [...ctx.byId.values()].filter((e) => e.kind === 'location')
      const loc = locs.length && ctx.rng(3) > 1 ? anyOf(ctx.rng, locs) : null
      const text = loc
        ? `**${loc.name}**. ${str(loc.fields.description) || fresh(ctx, PLACE_LOOKS)}`
        : `**${ctx.rng(2) === 1 ? placeName(ctx.rng) : tavernName(ctx.rng)}**. ${fresh(ctx, PLACE_LOOKS)} You notice ${fresh(ctx, SIGHTS)}.`
      return { text, calls: [], choices: choices() }
    }
    case 'meet': {
      const npcs = [...ctx.byId.values()].filter((e) => e.kind === 'npc')
      if (npcs.length && ctx.rng(3) > 1) return act(ctx, { k: 'talk', npc: anyOf(ctx.rng, npcs).id })
      return {
        text: `You meet **${someone(ctx)}**, ${anyOf(ctx.rng, OCCUPATIONS)}, who ${fresh(ctx, MANNERS)}. They ${fresh(ctx, WANTS)}.`,
        calls: [],
        choices: choices(),
      }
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
  const ctx = context(cid, rng, log.entries)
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
    const pickd = () => matchChoice(last.text, offered.length ? offered : sceneChoices(ctx))
    const question = isQuestion(last.text)
    // Asking something: answer it if we can. Doing something: the choices on offer come first.
    if (!question) {
      // "I attack the bandits": fight what they named, unless the scene has its own fight.
      const foes = await namedFoes(last.text)
      const c = pickd()
      if (foes.length && c?.action.k !== 'fight') return act(ctx, { k: 'fight', encounter: '' }, foes)
      if (foes.length && c?.action.k === 'fight' && !c.action.encounter) return act(ctx, c.action, foes)
      if (c) return act(ctx, c.action)
    }
    const sc = ctx.scene
    const a = await answer(
      {
        cid,
        rng,
        who: last.who,
        place: entityOf(ctx, 'location', sc?.location),
        people: (sc?.npcs ?? []).map((k) => entityOf(ctx, 'npc', k)).filter((e): e is Entity => !!e),
      },
      last.text,
    )
    if (a?.action) return act(ctx, a.action)
    if (a) return { text: a.text, calls: a.calls ?? [], choices: sceneChoices(ctx) }
    if (question) {
      // "Can we talk to Marta?" picks the choice; "how does sneak attack work?" doesn't start a fight.
      const c = pickd()
      if (c && ['talk', 'scene', 'check'].includes(c.action.k)) return act(ctx, c.action)
      return { text: oracleAnswer(last.text, rng), calls: [], choices: sceneChoices(ctx) }
    }
    if (/\b(attack|fight|charge|kill)\b/i.test(last.text)) {
      return { text: 'Who are you attacking? Name them (“I attack the wolves”), or decide together how it goes.', calls: [], choices: sceneChoices(ctx) }
    }
    return { text: fresh(ctx, OPEN_ENDED), calls: [], choices: sceneChoices(ctx) }
  }

  return { text: HELP, calls: [], choices: sceneChoices(ctx) }
}
