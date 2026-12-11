import { getAdventure } from '../adventures'
import {
  coins, conditions, exhaustion, hpOf, initiativeBonus, inventory, level, passive, saveBonus, signed, skillBonus, spellcasting, summary, totalGp,
  ABILITY_NAMES, SKILLS,
} from '../data/character'
import { getState } from '../data/store'
import type { Entity } from '../data/types'
import { type SrdCondition, type SrdItem, type SrdMonster, type SrdSpell, crLabel, loadLibrary, loadSrd } from '../srd/srd'
import { combatStore, ordered } from '../tools/combat'
import { NAME_STYLES, type NameStyle, makeName, placeName, tavernName } from '../tools/names'
import type { Rng } from '../tools/rng'
import { matchName, party } from './context'
import { ACTIONS, GREETINGS, MEANING_NOUNS, MEANING_VERBS, ORACLE, SHOP, THANKS } from './offlineTables'
import { RULES } from './rulesGuide'
import { excerpt, searchRules } from './rulesSearch'
import { newId } from './store'
import type { ScriptAction, ToolCall } from './types'

/**
 * What the offline Bot DM can work out from a typed message on its own: rules,
 * look-ups, the party, the fight, dice, names and other quick answers.
 * Returns undefined when it has nothing to say, so the caller can try other things.
 */

export interface Answer {
  text: string
  calls?: ToolCall[]
  /** Hand over to one of the bot's own moves instead (meet someone, an event, …). */
  action?: ScriptAction
}

export interface AskCtx {
  cid: string
  rng: Rng
  /** The character speaking, or '' for the whole table. */
  who: string
  /** Where the party is, if an adventure is running. */
  place?: Entity
  /** Who is in the current scene. */
  people: Entity[]
}

/** A random pick that stays in range whatever the dice do. */
const choose = <T,>(rng: Rng, list: readonly T[]): T => list[(rng(list.length) - 1) % list.length]
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).replace(/\s+\S*$/, '')}…` : s)
/** Lower case, letters and digits only, single spaces, padded so whole words can be found with includes(). */
const norm = (s: string) => ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `

/** The name is in the message, maybe as a plural or possessive ("Ana’s" → "anas", "owlbears"). */
const named = (n: string, key: string) => n.includes(key) || n.includes(`${key.trimEnd()}s `) || n.includes(`${key.trimEnd()}es `)

const QUESTION_START = /^(who|whos|what|whats|where|wheres|when|why|how|hows|which|is|are|am|was|were|do|does|did|can|could|will|would|should|shall|has|have|may|might)\b/

export function isQuestion(t: string): boolean {
  return t.trim().endsWith('?') || QUESTION_START.test(norm(t).trim())
}

/** Questions asking how a rule or thing works, rather than about the story. */
const ASKS_RULES = /^ (how|what|whats|when|why|explain|rules?|tell me (about|how)|remind me)\b| (can|could|may) (i|we|you|a|an) (cast|use|attack|move|take|hide|grapple|shove|dash|jump|rest|carry) | rules? | how (does|do|much|many|far|long|can) | what (does|is|are|happens) /
/** Asking to look something up. */
const ASKS_LOOKUP = /^ (what|whats|who|whos|tell me|describe|look up|lookup|info|stats|show me)\b| what (does|is|are) | how (strong|tough|dangerous|many hit points|much hp|much damage) | (stats|stat block|hp|ac|cr|armou?r class|hit points|challenge|range|level|damage) (of|for) /

/** Questions about how the game works ("how does…", "can I…", "what happens…"). */
const RULESY = / (work|works|rule|rules|allowed|legal|can i|can we|can you|can a|can an|what happens|do i need|how do i|how do you|how does|how many|how much|how long|how far|explain|mean|means|difference between) /
/** How good a rules passage must be to quote it (see rulesSearch's scores). */
const RULE_MATCH = 12

// ---------- the SRD ----------

type Found = (
  | { kind: 'condition'; x: SrdCondition }
  | { kind: 'spell'; x: SrdSpell }
  | { kind: 'monster'; x: SrdMonster }
  | { kind: 'item'; x: SrdItem }
) & {
  /** The message says what sort of thing it is ("the spell", "the monster"…), or the name is long enough to be sure. */
  sure: boolean
}

/** Words that don't change what a look-up question is about. */
const FILLER = new Set('what whats does are the how work works tell about mean means describe look lookup info show explain please can you give stats for and with have has its'.split(' '))

const HINTS: Record<Found['kind'], RegExp> = {
  spell: / (spell|spells|cast|casting|cantrip|ritual) /,
  item: / (item|magic item|wear|wield|attune|attunement|potion|ring|wand|staff|cloak|boots|sword) /,
  monster: / (monster|creature|beast|hp|ac|cr|stats|stat block|fight|hit points|armou?r class|challenge|dangerous|strong|tough) /,
  condition: / (condition|conditions) /,
}

/** The SRD entry the message names, if any: the longest name wins; hint words break ties. */
async function findInSrd(t: string, library = true): Promise<Found | undefined> {
  // The core rules first; the extra library only if they have nothing.
  return (await findIn(t, false)) ?? (library ? findIn(t, true) : undefined)
}

async function findIn(t: string, library: boolean): Promise<Found | undefined> {
  const n = norm(t)
  const load = library ? loadLibrary : loadSrd
  const [conds, spells, monsters, items] = await Promise.all([
    library ? [] : loadSrd('conditions').catch(() => []),
    load('spells').catch(() => []),
    load('monsters').catch(() => []),
    load('items').catch(() => []),
  ])
  const hits: { f: Found; len: number; rank: number }[] = []
  const add = (f: Omit<Found, 'sure'>, name: string, order: number) => {
    const full = norm(name.replace(/\(.*?\)/g, ''))
    // "Potions of Healing" can be asked about as "a potion of healing".
    const key = [full, full.replace(/^ (\w{4,})s /, ' $1 ')].find((k) => named(n, k))
    if (!key || key.trim().length < 3) return
    const hinted = HINTS[f.kind].test(n)
    // A one-word name ("Shield", "Weapon") is only sure when it's all the question asks about.
    const rest = n.replace(key, ' ').split(' ').filter((w) => w.length > 2 && !FILLER.has(w))
    const sure = hinted || f.kind === 'condition' || key.trim().includes(' ') || rest.length === 0
    hits.push({ f: { ...f, sure } as Found, len: key.length, rank: (hinted ? 10 : 0) - order })
  }
  for (const x of conds) add({ kind: 'condition', x }, x.name, 0)
  for (const x of spells) add({ kind: 'spell', x }, x.name, 1)
  for (const x of monsters) add({ kind: 'monster', x }, x.name, 2)
  for (const x of items) add({ kind: 'item', x }, x.name, 3)
  hits.sort((a, b) => b.rank - a.rank || b.len - a.len)
  return hits[0]?.f
}

const mod = (score: number) => signed(Math.floor((score - 10) / 2))
const ABBR = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA']
const blocks = (list: { n: string; d: string }[] | undefined, max: number) => (list ?? []).slice(0, max).map((b) => `- **${b.n}.** ${clip(b.d.replace(/\n+/g, ' '), 220)}`)

function monsterText(m: SrdMonster, t: string): string {
  const n = norm(t)
  const head = `**${m.name}**: ${m.size} ${m.type}, CR ${crLabel(m.cr)} (${m.xp.toLocaleString()} XP).`
  if (/ (ac|armou?r class) /.test(n) && !/ (hp|hit points) /.test(n)) return `${head}\nArmor Class ${m.ac}${m.acNote ? ` (${m.acNote})` : ''}.`
  if (/ (hp|hit points|health) /.test(n) && !/ (ac|armou?r) /.test(n)) return `${head}\n${m.hp} Hit Points (${m.hd}).`
  const lines = [
    head,
    `AC ${m.ac}, HP ${m.hp} (${m.hd}), Speed ${m.speed.replace(/\.$/, '')}.`,
    m.ab.map((s, i) => `${ABBR[i]} ${s} (${mod(s)})`).join(' · '),
    [m.res ? `Resists ${m.res}.` : '', m.imm ? `Immune to ${m.imm}.` : '', m.vuln ? `Vulnerable to ${m.vuln}.` : ''].filter(Boolean).join(' '),
    `Senses: ${m.senses}. Languages: ${m.lang || 'none'}.`,
  ]
  const traits = blocks(m.traits, 2)
  const actions = blocks(m.actions, 3)
  if (traits.length) lines.push('Traits:', ...traits)
  if (actions.length) lines.push('Actions:', ...actions)
  lines.push('The full stat block is in Reference.')
  return lines.filter(Boolean).join('\n')
}

function spellText(s: SrdSpell): string {
  const lvl = s.level === 0 ? `${s.school} cantrip` : `Level ${s.level} ${s.school}`
  return [
    `**${s.name}**: ${lvl}${s.classes.length ? ` (${s.classes.join(', ')})` : ''}.`,
    `Casting time ${s.time}${s.ritual ? ' or ritual' : ''}; range ${s.range}; components ${s.comp}; duration ${s.dur}${s.conc ? ' (Concentration)' : ''}.`,
    clip(s.desc.replace(/\n+/g, ' '), 650),
    s.higher ? `At higher levels: ${clip(s.higher.replace(/\n+/g, ' '), 250)}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

function itemText(i: SrdItem): string {
  return [`**${i.name}**: ${i.kind}, ${i.rarity}${i.attune ? ' (requires attunement)' : ''}.`, clip(i.desc.replace(/\n+/g, ' '), 650)].join('\n')
}

// ---------- the party ----------

const pcNamed = (cid: string, n: string) => {
  const pcs = party(cid)
  // Whole first names or full names, longest first, so "Ana Swift" beats "Ana".
  return pcs
    .flatMap((e) => [e.name, e.name.split(/\s+/)[0]].map((name) => ({ e, key: norm(name) })))
    .filter(({ key }) => key.trim().length >= 2 && named(n, key))
    .sort((a, b) => b.key.length - a.key.length)[0]?.e
}

function partyText(cid: string): string {
  const pcs = party(cid)
  if (!pcs.length) return 'There’s nobody in the party yet. Add characters on the Party page.'
  return ['The party:', ...pcs.map((e) => {
    const { hp, max } = hpOf(e)
    const conds = conditions(e)
    return `- **${e.name}**${summary(e) ? `, ${summary(e)}` : ''}: HP ${hp ?? '?'}/${max ?? '?'}, AC ${typeof e.fields.ac === 'number' ? e.fields.ac : '?'}${conds.length ? `, ${conds.join(', ')}` : ''}`
  })].join('\n')
}

/** One fact about a character, or a short summary. */
function characterAnswer(e: Entity, n: string): string {
  const { hp, max, temp } = hpOf(e)
  const ac = typeof e.fields.ac === 'number' ? e.fields.ac : '?'
  if (/ (hp|hit points|health|hurt|wounded) /.test(n)) return `**${e.name}** has ${hp ?? '?'} of ${max ?? '?'} Hit Points${temp ? `, plus ${temp} temporary` : ''}.`
  if (/ (ac|armou?r class|armou?r) /.test(n)) return `**${e.name}**’s Armor Class is ${ac}.`
  if (/ initiative /.test(n)) return `**${e.name}** adds ${signed(initiativeBonus(e))} to initiative.`
  if (/ (spell save|save dc|spell dc|spell attack) /.test(n)) {
    const sc = spellcasting(e)
    return sc ? `**${e.name}**: spell save DC ${sc.dc}, spell attack ${signed(sc.attack)} (${sc.ability}).` : `**${e.name}** doesn’t cast spells, as far as the sheet says.`
  }
  if (/ (gold|money|coins|gp|rich) /.test(n)) return `**${e.name}** has ${totalGp(coins(e))} gp worth of coins.`
  if (/ (inventory|gear|items|carrying|bag|pack|equipment) /.test(n)) {
    const gear = inventory(e).map((i) => (i.qty === 1 ? i.name : `${i.name} ×${i.qty}`))
    return gear.length ? `**${e.name}** is carrying: ${gear.join(', ')}.` : `**${e.name}**’s inventory is empty.`
  }
  if (/ (condition|conditions|status|exhausted|exhaustion) /.test(n)) {
    const conds = conditions(e)
    const exh = exhaustion(e)
    return conds.length || exh ? `**${e.name}**: ${[...conds, exh ? `Exhaustion ${exh}` : ''].filter(Boolean).join(', ')}.` : `**${e.name}** has no conditions.`
  }
  if (/ level /.test(n) && !/ (level up|levelling|leveling|next level) /.test(n)) return `**${e.name}** is level ${level(e)}.`
  if (/ passive /.test(n)) return `**${e.name}**: passive Perception ${passive(e, 'Perception')}, Insight ${passive(e, 'Insight')}, Investigation ${passive(e, 'Investigation')}.`
  const skill = SKILLS.find((s) => n.includes(norm(s.name)))
  if (skill) return `**${e.name}** adds ${signed(skillBonus(e, skill.name))} to ${skill.name} checks.`
  const ability = ABILITY_NAMES.find((a) => n.includes(norm(a)))
  if (ability && / save /.test(n)) return `**${e.name}** adds ${signed(saveBonus(e, ability))} to ${ability} saving throws.`
  const sc = spellcasting(e)
  return [
    `**${e.name}**${summary(e) ? `, ${summary(e)}` : ''}${str(e.fields.player) ? `, played by ${str(e.fields.player)}` : ''}.`,
    `HP ${hp ?? '?'}/${max ?? '?'}${temp ? ` +${temp}` : ''}, AC ${ac}, initiative ${signed(initiativeBonus(e))}, passive Perception ${passive(e, 'Perception')}${sc ? `, spell save DC ${sc.dc}` : ''}.`,
  ].join('\n')
}

// ---------- the campaign ----------

function campaignEntity(cid: string, n: string): Entity | undefined {
  const list = getState().entities.filter((e) => e.campaignId === cid && ['npc', 'location', 'item', 'monster'].includes(e.kind))
  return list
    .map((e) => ({ e, key: norm(e.name) }))
    .concat(list.filter((e) => e.kind === 'npc').map((e) => ({ e, key: norm(e.name.split(/\s+/)[0]) })))
    .filter(({ key }) => key.trim().length >= 3 && named(n, key))
    .sort((a, b) => b.key.length - a.key.length)[0]?.e
}

/** What the players might know about something in the campaign, never its secrets. */
function entityText(e: Entity): string {
  const f = e.fields
  switch (e.kind) {
    case 'npc':
      return [`**${e.name}**${str(f.role) ? `, ${str(f.role)}` : ''}${str(f.race) ? ` (${str(f.race)})` : ''}.`, str(f.appearance), str(f.personality)].filter(Boolean).join(' ')
    case 'location':
      return [`**${e.name}**${str(f.type) ? ` (${str(f.type)})` : ''}.`, str(f.description)].filter(Boolean).join(' ')
    case 'item':
      return `**${e.name}**${[str(f.type), str(f.rarity)].filter(Boolean).length ? `: ${[str(f.type), str(f.rarity)].filter(Boolean).join(', ')}` : ''}. Its full details are on its page.`
    default: {
      const bits = [str(f.size), str(f.type)].filter(Boolean).join(' ')
      return `**${e.name}**${bits ? `: ${bits}` : ''}${f.cr !== undefined && f.cr !== '' ? `, CR ${String(f.cr)}` : ''}${typeof f.ac === 'number' ? `, AC ${f.ac}` : ''}${typeof f.hp === 'number' ? `, HP ${f.hp}` : ''}.`
    }
  }
}

function questText(cid: string): string {
  const c = getState().campaigns.find((x) => x.id === cid)
  const adv = getAdventure(c?.adventure?.id)
  if (adv) return `**${adv.title}**: ${adv.tagline}\n${adv.pitch}`
  return str(c?.description) ? `**${c?.name}**: ${str(c?.description)}` : 'This story is yours to make. Pick something below to get started.'
}

function recapText(cid: string): string | undefined {
  const c = getState().campaigns.find((x) => x.id === cid)
  const adv = getAdventure(c?.adventure?.id)
  if (!adv || !c?.adventure) return undefined
  const titles = c.adventure.visited.map((id) => adv.chapters.flatMap((ch) => ch.scenes).find((s) => s.id === id)?.title).filter(Boolean)
  return titles.length ? `So far: ${titles.join(' → ')}.` : undefined
}

function combatAnswer(n: string): string | undefined {
  const c = combatStore.get()
  const asksFight = / (whose turn|who s turn|turn is it|initiative order|turn order|what round|which round|round is it|fight|combat|enemies|monsters|foes|left|remaining|still standing) /.test(n) && !/ (can|could|may) (i|we|you|a|an) /.test(n)
  if (!asksFight) return undefined
  if (!c.combatants.length) return / (whose turn|turn is it|initiative order|turn order|what round|which round|round is it) /.test(n) ? 'There’s no fight going on.' : undefined
  const order = ordered(c)
  const active = order.find((x) => x.id === c.activeId)
  const foes = order.filter((x) => !x.player)
  const up = foes.filter((x) => x.hp === null || x.hp > 0)
  if (/ (left|remaining|still standing|how many) /.test(n)) {
    return up.length ? `${up.length} of ${foes.length} foes still standing: ${up.map((x) => x.name).join(', ')}.` : 'Every foe is down. The fight is won!'
  }
  if (!c.activeId) return 'The fight hasn’t started yet: roll initiative on the combat tracker.'
  return [`Round ${c.round}. It’s **${active?.name ?? '?'}**’s turn.`, `Order: ${order.map((x) => (x.id === c.activeId ? `▶ ${x.name}` : x.name)).join(', ')}.`].join('\n')
}

// ---------- dice ----------

const DICE = /\b(\d*d(?:\d+|%)(?:k[hl]\d+)?(?:\s*[+-]\s*\d+)?)(?![\w])/

function diceAnswer(t: string, n: string, rng: Rng): Answer | undefined {
  if (!/ (roll|throw|chuck) /.test(n) && !/^\s*\d*d\d+/.test(t)) return undefined
  if (/ (stats|ability scores|abilities|attributes|a character) /.test(n)) {
    const calls = ABBR.map((a) => ({ id: newId(), name: 'roll_dice', input: { dice: '4d6kh3', reason: `Ability score ${a === 'STR' ? '(4d6, drop the lowest)' : ''}`.trim() } }))
    return { text: 'Six ability scores, 4d6 dropping the lowest each time. Assign them however you like:', calls }
  }
  const m = DICE.exec(t.toLowerCase())
  let dice = m ? m[1].replace(/\s+/g, '') : /\bpercent|d100\b/.test(n) ? '1d100' : / (d20|twenty) /.test(n) || / roll /.test(n) ? '1d20' : ''
  if (!dice) return undefined
  if (/^d/.test(dice)) dice = `1${dice}`
  if (/^1d20/.test(dice) && / advantage /.test(n)) dice = dice.replace(/^1d20/, '2d20kh1')
  else if (/^1d20/.test(dice) && / disadvantage /.test(n)) dice = dice.replace(/^1d20/, '2d20kl1')
  return { text: choose(rng, ['Rolling!', 'Here goes…', 'The dice fly…', 'Let’s see…']), calls: [{ id: newId(), name: 'roll_dice', input: { dice, reason: 'Asked the Bot DM' } }] }
}

// ---------- names and quick tables ----------

function nameAnswer(n: string, rng: Rng): string | undefined {
  if (!/ (name|names|call (him|her|them|it)) /.test(n)) return undefined
  if (/ (tavern|inn|pub) /.test(n)) return `How about **${tavernName(rng)}**, or **${tavernName(rng)}**?`
  if (/ (town|village|city|place|hamlet) /.test(n)) return `How about **${placeName(rng)}**, or **${placeName(rng)}**?`
  const styles = Object.keys(NAME_STYLES) as NameStyle[]
  const words: Record<string, NameStyle> = { dragonborn: 'draconic', dragon: 'draconic', goliath: 'giant', giant: 'giant', tiefling: 'infernal', demon: 'infernal', devil: 'infernal' }
  const style = styles.find((s) => n.includes(` ${s}`)) ?? Object.entries(words).find(([w]) => n.includes(` ${w}`))?.[1] ?? choose(rng, styles)
  const label = NAME_STYLES[style].label.toLowerCase()
  return `${/^[aeiou]/.test(label) ? 'An' : 'A'} ${label} name: **${makeName(style, rng)}**. Or **${makeName(style, rng)}**, or **${makeName(style, rng)}**.`
}

function priceAnswer(n: string): string | undefined {
  if (!/ (cost|costs|price|how much) /.test(n)) return undefined
  const item = SHOP.find((s) => n.includes(norm(s.name.replace(/\(.*?\)/g, ''))))
  return item ? `${item.name}: about **${item.price}** in most markets.` : undefined
}

const HELP_TEXT = [
  'Here’s what I can do offline:',
  '- **Rules**: “how does grappling work?”, “what happens at 0 HP?”, “what’s cover?”',
  '- **Look-ups**: “what does Fireball do?”, “how much HP does an owlbear have?”, “what is Prone?”, “what is a Bag of Holding?”',
  '- **The party**: “who’s in the party?”, “what’s my AC?”, “how much gold does Ana have?”',
  '- **The story**: “where are we?”, “who is here?”, “what’s our quest?”, “what do we know about Marta?”',
  '- **The fight**: “whose turn is it?”, “how many enemies are left?”',
  '- **Dice**: “roll 2d6+3”, “roll a d20 with advantage”, “roll stats”',
  '- **Ideas**: “give me a dwarf name”, “any rumours?”, “what’s the weather?”, “what can we buy?”, “what do I hear?”',
  '- **Actions**: “I climb the wall”, “I try to persuade the guard” (I’ll ask for a check)',
  '- **Anything else** ending in “?” gets an answer from the oracle.',
].join('\n')

// ---------- the main entry ----------

/** An answer to a typed message, or undefined to let the bot try other things. */
export async function answer(ctx: AskCtx, raw: string): Promise<Answer | undefined> {
  const t = raw.trim()
  const n = norm(t)
  const { cid, rng } = ctx

  if (/^ (help|commands|what can you do|what can i ask|what do you know|how do (i|we) use (you|this)) /.test(n)) return { text: HELP_TEXT }
  if (/^ (hi|hello|hey|hiya|greetings|good (morning|evening|afternoon)|yo) /.test(n) && n.trim().split(' ').length <= 4) return { text: choose(rng, GREETINGS) }
  if (/^ (thanks|thank you|cheers|ta|nice|great|cool|awesome) /.test(n) && n.trim().split(' ').length <= 5) return { text: choose(rng, THANKS) }

  const dice = diceAnswer(t, n, rng)
  if (dice) return dice

  const question = isQuestion(t)
  const fight = question || / (status|order) /.test(n) ? combatAnswer(n) : undefined
  if (fight) return { text: fight }

  if (question || / (tell me|show me|look up|lookup|remind me|explain) /.test(n)) {
    // The table and the story.
    if (/ (who s|who is|whos|who are|list|show) (in )?(the )?party | (our|the) party | (party|everyone s) (status|health|hp) | how is everyone /.test(n)) return { text: partyText(cid) }
    const pc = pcNamed(cid, n) ?? (ctx.who && / (my|me|i|am i|do i|have i) /.test(n) ? matchName(party(cid), ctx.who) : undefined)
    if (pc && !/ (level up|levelling|leveling|next level) /.test(n) && / (hp|hit points|health|ac|armou?r|initiative|spell|gold|money|coins|inventory|gear|items|carrying|condition|status|level|passive|save|stats|sheet|how is|hows|bonus|modifier) /.test(n)) return { text: characterAnswer(pc, n) }
    if (/ where (are|am) (we|i) | where is this | what is this place | what place /.test(n)) {
      return { text: ctx.place ? `You’re at **${ctx.place.name}**. ${str(ctx.place.fields.description)}` : 'Wherever your story has taken you. Pick “Explore somewhere” for somewhere new.' }
    }
    if (/ who (is|s) (here|around|nearby|in the room|present) | anyone (here|around) | who can (we|i) (talk|speak) /.test(n)) {
      return ctx.people.length ? { text: `Here: ${ctx.people.map((p) => `**${p.name}**${str(p.fields.role) ? `, ${str(p.fields.role)}` : ''}`).join('; ')}.` } : { text: 'Nobody you can see. Try “Meet someone”.', action: undefined }
    }
    if (/ (quest|our goal|our mission|the goal|the mission|the story|what are we doing|why are we here|the plot|the job) /.test(n)) return { text: questText(cid) }
    if (/ (recap|so far|what happened|what have we done|previously) /.test(n)) return { text: recapText(cid) ?? 'You’ve only just begun!' }
    if (/ (what can|what should|what do) (we|i) do | what now | (our|my) options | what are (the|my|our) (choices|options) /.test(n)) return { text: 'Here are some options. Or tell me what you do, in your own words.' }

    // Things in the campaign, before the general SRD (campaign monsters can share SRD names).
    const own = campaignEntity(cid, n)
    if (own && (ASKS_LOOKUP.test(n) || / (who|where|know|about|remember) /.test(n))) return { text: entityText(own) }

    // The rules and the SRD. A rule beats a one-word SRD name ("light weapon" isn't the Light spell),
    // unless the message says it means the spell, monster or item.
    const rule = ASKS_RULES.test(n) || ASKS_LOOKUP.test(n) ? RULES.find((r) => r.re.test(n)) : undefined
    const found = ASKS_LOOKUP.test(n) || ASKS_RULES.test(n) ? await findInSrd(t) : undefined
    // A one-word monster ("guards", "wolf") only counts in a clear look-up: "how many guards are there?" is a story question.
    const unsureMonster = found?.kind === 'monster' && (!ASKS_LOOKUP.test(n) && !found.sure ? true : / (who|whos|how many) /.test(n) && !HINTS.monster.test(n))
    const srdOk = found && found.sure && !unsureMonster
    if (found && srdOk) {
      switch (found.kind) {
        case 'condition':
          return { text: `**${found.x.name}**\n${found.x.desc}` }
        case 'spell':
          return { text: spellText(found.x) }
        case 'monster':
          return { text: monsterText(found.x, t) }
        case 'item':
          return { text: itemText(found.x) }
      }
    }
    if (rule) return { text: `**${rule.title}**\n${rule.text}` }
    if (/ (my|am i|do i|have i) /.test(n) && / (hp|hit points|ac|armou?r class|initiative|gold|inventory|level|passive) /.test(n)) {
      const first = party(cid)[0]?.name.split(/\s+/)[0]
      return { text: first ? `Whose? Ask with a name, like “What’s ${first}’s AC?”, or pick who’s speaking before you type.` : 'There’s nobody in the party yet. Add characters on the Party page.' }
    }
    const price = priceAnswer(n)
    if (price) return { text: price }
    // Anything else that sounds like a rules question: quote the rulebook.
    if (RULESY.test(n) && !/ (here|this|that|there|in the|behind|inside|under the) /.test(n)) {
      const [top] = await searchRules(t, 1).catch(() => [])
      if (top && top.score >= RULE_MATCH) {
        return { text: `📖 From the rules, **${top.section.t}**${top.sub ? ` › ${top.sub}` : ''}:\n${excerpt(top.text, 550)}\n_(The full page is in Reference › Rules.)_` }
      }
    }
    if (/^ (what|whats) (is|are)? ?(a|an) \w+ $|^ (what|whats) (is|are) (a|an) [a-z ]+ $|^ (tell me about|describe|look up|lookup) /.test(n) && !/ (here|this|that|there|it|in|behind|inside|under) /.test(n)) {
      return { text: `I can’t find that in my rulebook (the free SRD 5.2). Check the spelling, or look in the Reference tab. If it’s part of your story, decide together what it is!` }
    }
  }

  // Quick ideas, asked or not.
  const name = nameAnswer(n, rng)
  if (name && (question || /^ names? | (give|need|suggest|random|generate|make up|come up|names? for) /.test(n))) return { text: name }
  if (/ (rumou?rs?|gossip|news|heard anything|word on the street) /.test(n)) return { text: '', action: { k: 'rumour' } }
  if (/ weather /.test(n)) return { text: '', action: { k: 'weather' } }
  if (/ (shop|market|buy|sell|merchant|store|for sale) /.test(n) && (question || / (visit|go to|find|look for|want to|we|i) /.test(n))) return { text: '', action: { k: 'shop' } }
  if (/ (make|set up|pitch) camp | (we|i) (camp|rest for the night) /.test(n)) return { text: '', action: { k: 'camp' } }
  if (question && / what (do|can) (i|we) (see|hear|smell|notice) /.test(n)) return { text: '', action: { k: 'senses' } }
  if (!question && /^ (i|we) (look|glance|peer|gaze) (around|about|round)|^ look (around|about|round) /.test(n)) return { text: '', action: { k: 'look' } }

  if (!question) {
    // "I climb the wall" → a check.
    const doing = ACTIONS.find((a) => a.re.test(n))
    if (doing && / (i|we|try|tries|attempt|let s|lets|going to|want to|will) /.test(n)) {
      const dc = choose(rng, [10, 12, 13, 15])
      const who = (ctx.who && matchName(party(cid), ctx.who)?.name) || 'everyone'
      return {
        text: `${who === 'everyone' ? 'Whoever is trying' : `**${who}**`}, make ${/^[AEIOU]/.test(doing.skill) ? 'an' : 'a'} ${doing.skill} check to ${doing.doing}.`,
        calls: [{ id: newId(), name: 'ask_check', input: { who, check: doing.skill, dc, reason: doing.doing, success_text: choose(rng, doing.ok), fail_text: choose(rng, doing.bad) } }],
      }
    }
    return undefined
  }
  return undefined
}


/** The oracle, for questions nothing else could answer. */
export function oracleAnswer(raw: string, rng: Rng): string {
  const n = norm(raw)
  if (/^ how (many|much|far|long|big|old) /.test(n)) {
    const r = rng(6)
    const amount = ['None at all, or almost none.', 'Fewer than you’d hope.', 'A handful.', 'About what you’d expect.', 'More than you’d like.', 'Far more than anyone expected!'][r - 1]
    return `🔮 The oracle says (${r} of 6): **${amount}**`
  }
  if (/^ (who|whos|what|whats|where|wheres|why|which|how|hows) /.test(n)) {
    return `🔮 The oracle offers two words: **${choose(rng, MEANING_VERBS)}** · **${choose(rng, MEANING_NOUNS)}**. What could that mean here? Decide together, and that’s the answer.`
  }
  const r = rng(6)
  return `🔮 The oracle answers (${r} of 6): **${choose(rng, ORACLE[r - 1])}**`
}

/** Monsters a typed attack names ("I attack the bandits", "we fight two wolves"), from the SRD. */
export async function namedFoes(raw: string): Promise<{ name: string; count: number }[]> {
  const n = norm(raw)
  if (!/ (attack|attacks|fight|charge|kill|ambush|shoot|stab|hit|strike) /.test(n)) return []
  const monsters = await loadSrd('monsters').catch(() => [])
  const hit = monsters
    .map((m) => ({ m, key: norm(m.name) }))
    .filter(({ key }) => key.trim().length >= 3 && named(n, key))
    .sort((a, b) => b.key.length - a.key.length)[0]
  if (!hit) return []
  const at = n.indexOf(hit.key.trimEnd())
  const before = n.slice(0, at).trim().split(' ').at(-1) ?? ''
  const numbers: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, both: 2, pair: 2, all: 3 }
  const plural = !n.includes(hit.key)
  const count = Number(before) || numbers[before] || (plural ? 3 : 1)
  return [{ name: hit.m.name, count: Math.min(count, 12) }]
}

/** A spell, monster, magic item or condition the question names, for the rules bot. */
export async function lookupEntry(raw: string): Promise<{ section: 'monsters' | 'spells' | 'items' | 'conditions'; id: string; name: string; text: string } | undefined> {
  const found = await findInSrd(raw)
  // A one-word name only counts when it's what the question is about ("what is a wolf?").
  if (!found?.sure) return undefined
  switch (found.kind) {
    case 'condition':
      return { section: 'conditions', id: found.x.id, name: found.x.name, text: found.x.desc }
    case 'spell':
      return { section: 'spells', id: found.x.id, name: found.x.name, text: spellText(found.x) }
    case 'monster':
      return { section: 'monsters', id: found.x.id, name: found.x.name, text: monsterText(found.x, raw) }
    case 'item':
      return { section: 'items', id: found.x.id, name: found.x.name, text: itemText(found.x) }
  }
}

/** The app's own short summary of a rule, if the question matches one. */
export function quickRule(raw: string): { title: string; text: string } | undefined {
  const n = norm(raw)
  const r = RULES.find((x) => x.re.test(n))
  return r && { title: r.title, text: r.text }
}
