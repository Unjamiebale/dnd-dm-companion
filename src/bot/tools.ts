import { allScenes, findScene, getAdventure } from '../adventures'
import {
  ABILITY_NAMES, COIN_KINDS, SKILLS, abilityMod, coins, conditions, damaged, exhaustion, healed, hpFields, hpOf,
  initiativeBonus, inventory, longRestFields, saveBonus, signed, skillBonus, withTemp,
} from '../data/character'
import { CHARACTER_CONDITIONS } from '../data/schema'
import { getState, updateAdventureRun } from '../data/store'
import type { Coins, Entity, MapToken } from '../data/types'
import { loadLibrary, loadSrd } from '../srd/srd'
import { entityToCombatant, srdToCombatant, srdToMonsterFields } from '../srd/convert'
import {
  type Combat, type NewCombatant, addCombatants, combatStore, damage, heal, ordered, rollInitiative, setTemp, start, step, update,
} from '../tools/combat'
import { type D20Mode, d20Expr } from '../tools/dice'
import { rollDice } from '../tools/rolls'
import { characterToCombatant, inCombat, saveCharacter, syncCharacters } from '../tools/party'
import { finishCombat, lastFight } from '../tools/combatActions'
import { hitDiceText, shortRestFields, spendHitDie } from '../tools/rest'
import { isPactMagic } from '../tools/slots'
import { walkSpeed } from '../tools/map'
import { activeMap, mapPicture, moveToken, saveMap, withCombatTokens } from '../tools/mapActions'
import { combatText, matchName, party, sceneText } from './context'
import { addMemory } from './store'
import type { Card, ToolCall } from './types'

/** A tool the AI can call; `input_schema` is JSON Schema. */
export interface ToolDef {
  name: string
  description: string
  input_schema: { type: 'object'; properties: Record<string, unknown>; required: string[]; additionalProperties: false }
}

const s = (description: string) => ({ type: 'string', description })
const n = (description: string) => ({ type: 'integer', description })
const obj = (properties: Record<string, unknown>, required: string[] = []): ToolDef['input_schema'] => ({
  type: 'object',
  properties,
  required,
  additionalProperties: false,
})

/** Kept in a fixed order: changing this list mid-conversation would break Claude's cache. */
export const TOOLS: ToolDef[] = [
  {
    name: 'ask_check',
    description:
      'Ask player characters to roll a d20 test: an ability check, skill check, saving throw or attack roll. The players roll on the phone and you get the results. ' +
      'The app adds each character’s bonus from their sheet for skills, abilities, saves and initiative; for attack rolls give the bonus.',
    input_schema: obj(
      {
        who: s('A character’s name, or "everyone" for the whole party.'),
        check: s('What to roll, e.g. "Stealth", "Wisdom (Perception)", "Dexterity saving throw", "Strength", "attack with longsword".'),
        dc: n('The DC or Armor Class to beat, if the result decides success. Leave it out for contests or secret DCs.'),
        bonus: n('Only for rolls the sheet can’t work out, such as an attack roll: the total bonus to add.'),
        mode: { type: 'string', enum: ['normal', 'advantage', 'disadvantage'], description: 'Advantage or Disadvantage, if any.' },
        reason: s('A few words on why, shown to the players.'),
      },
      ['who', 'check', 'reason'],
    ),
  },
  {
    name: 'roll_dice',
    description: 'Roll dice for monsters, NPCs, damage or anything random. Returns the result. Never invent a roll yourself.',
    input_schema: obj({ dice: s('Dice notation, e.g. "1d20+4", "2d6+3", "4d6kh3", "1d100".'), reason: s('What the roll is for.') }, ['dice', 'reason']),
  },
  {
    name: 'start_combat',
    description:
      'Start a fight: puts monsters (and the party) in the combat tracker, rolls initiative for everyone and begins round 1. Returns the initiative order. ' +
      'Monsters are found among the campaign’s own monsters first, then the SRD. If a fight is already going, the monsters join it.',
    input_schema: obj(
      {
        monsters: {
          type: 'array',
          description: 'The monsters joining.',
          items: obj({ name: s('Monster name, e.g. "Goblin Warrior", "Wolf", or a campaign monster’s name.'), count: n('How many.') }, ['name', 'count']),
        },
        include_party: { type: 'boolean', description: 'Add the party too (default true).' },
      },
      ['monsters'],
    ),
  },
  { name: 'combat_status', description: 'The combat tracker now: round, whose turn, initiative order, HP, AC and conditions.', input_schema: obj({}) },
  { name: 'next_turn', description: 'End the current turn and move to the next combatant in initiative order.', input_schema: obj({}) },
  { name: 'end_combat', description: 'End the fight. Monsters leave the tracker; characters keep their HP.', input_schema: obj({}) },
  {
    name: 'change_hp',
    description: 'Damage or heal a combatant or character, or give temporary hit points. Damage uses temporary HP first.',
    input_schema: obj(
      {
        target: s('The name as shown in the tracker or party, e.g. "Goblin Warrior 2" or "Kara".'),
        damage: n('Hit points of damage.'),
        heal: n('Hit points restored.'),
        temp: n('Temporary hit points to give (they don’t stack; the higher amount stays).'),
      },
      ['target'],
    ),
  },
  {
    name: 'set_condition',
    description: `Give or remove a condition: ${[...CHARACTER_CONDITIONS, 'Exhaustion'].join(', ')}. Exhaustion goes up or down one level each call.`,
    input_schema: obj(
      { target: s('Combatant or character name.'), condition: s('The condition.'), active: { type: 'boolean', description: 'true to give it, false to remove it.' } },
      ['target', 'condition', 'active'],
    ),
  },
  {
    name: 'change_inventory',
    description: 'Add items to a character’s inventory (positive change) or use them up or remove them (negative change).',
    input_schema: obj({ character: s('Character name.'), item: s('Item name, e.g. "Potion of Healing".'), change: n('How many to add (or remove, if negative).') }, [
      'character',
      'item',
      'change',
    ]),
  },
  {
    name: 'change_coins',
    description: 'Give a character coins (positive) or take them away (negative).',
    input_schema: obj(
      { character: s('Character name.'), coin: { type: 'string', enum: ['cp', 'sp', 'ep', 'gp', 'pp'] }, change: n('How many coins.') },
      ['character', 'coin', 'change'],
    ),
  },
  { name: 'long_rest', description: 'The whole party finishes a Long Rest: full HP, no temporary HP, one level of Exhaustion removed, spell slots and Hit Dice back.', input_schema: obj({}) },
  {
    name: 'short_rest',
    description:
      'The party (or one character) finishes a Short Rest. Each spends the Hit Dice you say (ask the players first), rolled automatically to heal; Warlocks get Pact Magic slots back.',
    input_schema: obj({
      character: s('Only this character; leave out for the whole party.'),
      hit_dice: n('Hit Dice each character spends (stops early at full HP). Default 0.'),
    }),
  },
  {
    name: 'lookup_rules',
    description: 'Look up an SRD stat block or rules text: a monster, spell, condition or magic item.',
    input_schema: obj({ kind: { type: 'string', enum: ['monster', 'spell', 'condition', 'magic_item'] }, name: s('Its name.') }, ['kind', 'name']),
  },
  {
    name: 'go_to_scene',
    description: 'In a premade adventure, move to another scene when the party goes there. Returns the scene’s full notes.',
    input_schema: obj({ scene_id: s('The scene id, e.g. "mill".') }, ['scene_id']),
  },
  {
    name: 'remember',
    description: 'Save a short note for yourself that you will need later (shown in every later table state).',
    input_schema: obj({ note: s('The note, one or two sentences.') }, ['note']),
  },
  {
    name: 'map_status',
    description:
      'Look at the battle map: every square drawn as a letter (walls, doors, secret doors, traps, difficult terrain), where each token stands, movement left, and the DM’s keyed areas. ' +
      'Use it before moving monsters around walls or when you need the layout.',
    input_schema: obj({}),
  },
  {
    name: 'move_token',
    description:
      'Move a creature’s token on the battle map, following the movement rules (walls block, difficult terrain costs double, it can’t go further than its movement left this turn). ' +
      'Give either a square (column and row, counted from 1 at the top left) or another token to move toward; moving toward stops in the nearest square next to it. ' +
      'Use it for monsters on their turn, and for player characters when a player says where they go. Returns where it ended up and the feet used.',
    input_schema: obj(
      {
        name: s('The token’s name, e.g. "Goblin Warrior 2" or a character’s name.'),
        column: n('Column to move to (1 = left edge).'),
        row: n('Row to move to (1 = top edge).'),
        toward: s('Instead of a square: the name of a token to move next to.'),
        dash: { type: 'boolean', description: 'The creature takes the Dash action: double movement this turn.' },
      },
      ['name'],
    ),
  },
]

export interface ToolOutcome {
  content: string
  error?: boolean
  card?: Card
}

const fail = (content: string): ToolOutcome => ({ content, error: true })
const info = (text: string, link?: 'combat' | 'party' | 'run'): ToolOutcome => ({ content: text, card: { kind: 'info', text, link } })
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : typeof v === 'string' && /^-?\d+$/.test(v.trim()) ? Number(v) : 0)
const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '')

// ---------- checks ----------

/** The bonus a character's sheet gives to a named check, or null if the sheet can't say. */
export function sheetBonus(e: Entity, check: string): { bonus: number; label: string } | null {
  const c = check.toLowerCase()
  const ability = ABILITY_NAMES.find((a) => c.includes(a.toLowerCase()) || new RegExp(`\\b${a.slice(0, 3).toLowerCase()}\\b`).test(c))
  if (/sav(e|ing)/.test(c) && ability) return { bonus: saveBonus(e, ability), label: `${ability} save` }
  const skill = SKILLS.find((k) => c.includes(k.name.toLowerCase()))
  if (skill) return { bonus: skillBonus(e, skill.name), label: skill.name }
  if (/initiative/.test(c)) return { bonus: initiativeBonus(e), label: 'Initiative' }
  if (ability) return { bonus: abilityMod(e, ability), label: ability }
  return null
}

export interface CheckTarget {
  name: string
  bonus: number
  label: string
  entity?: Entity
}

export const checkMode = (input: Record<string, unknown>): D20Mode =>
  input.mode === 'advantage' ? 'adv' : input.mode === 'disadvantage' ? 'dis' : 'normal'

/** Who rolls an ask_check, and with what bonus. */
export function checkTargets(cid: string, input: Record<string, unknown>): CheckTarget[] {
  const pcs = party(cid)
  const who = text(input.who)
  const check = text(input.check) || 'd20'
  const given = input.bonus === undefined || input.bonus === null ? null : num(input.bonus)
  const everyone = /^(everyone|all|party|the party|group|table)$/i.test(who) || !who
  const chosen = everyone ? pcs : [matchName(pcs, who)].filter((e): e is Entity => !!e)
  if (!chosen.length) return [{ name: who || 'Table', bonus: given ?? 0, label: check }]
  return chosen.map((e) => {
    const sheet = given === null ? sheetBonus(e, check) : null
    // Exhaustion lowers every d20 test by 2 per level.
    const exh = exhaustion(e) * 2
    return { name: e.name, entity: e, bonus: (sheet?.bonus ?? given ?? 0) - exh, label: sheet?.label ?? check }
  })
}

export interface CheckRoll {
  name: string
  /** The d20 that counted (after advantage or disadvantage). */
  d20: number
  total: number
}

/** Roll a check for one target on the phone. */
export function rollCheck(t: CheckTarget, mode: D20Mode, reason: string): CheckRoll {
  const r = rollDice(d20Expr(t.bonus, mode), { label: `${t.name}: ${t.label}${reason ? ` (${reason})` : ''}` })
  const kept = r.parts.find((p) => p.sides === 20)?.rolls?.find((x) => x.kept)?.value ?? r.total - t.bonus
  return { name: t.name, d20: kept, total: r.total }
}

/** The result of a finished ask_check, for the AI and for the screen. */
export function checkOutcome(input: Record<string, unknown>, targets: CheckTarget[], rolls: CheckRoll[]): ToolOutcome {
  const dc = input.dc === undefined || input.dc === null ? null : num(input.dc)
  const lines = rolls.map((r) => {
    const t = targets.find((x) => x.name === r.name)
    const nat = r.d20 === 20 ? ' (natural 20!)' : r.d20 === 1 ? ' (natural 1)' : ''
    const verdict = dc === null ? '' : r.total >= dc ? ' – success' : ' – failure'
    return `${r.name}: ${r.total} on ${t?.label ?? 'the roll'} (d20 ${r.d20} ${signed(t?.bonus ?? 0)})${nat}${verdict}`
  })
  const head = `${text(input.check)}${dc !== null ? ` against DC ${dc}` : ''}`
  return { content: `${head}\n${lines.join('\n')}`, card: { kind: 'check', lines } }
}

// ---------- finding things ----------

function findCombatant(c: Combat, name: string) {
  return matchName(c.combatants, name)
}

function findCharacter(cid: string, name: string): Entity | undefined {
  return matchName(party(cid), name)
}

async function findMonster(cid: string, name: string): Promise<NewCombatant | null> {
  const own = getState().entities.filter((e) => e.campaignId === cid && e.kind === 'monster')
  const mine = own.find((e) => e.name.toLowerCase() === name.trim().toLowerCase())
  if (mine) return entityToCombatant(mine, 'average')
  const srd = await loadSrd('monsters')
  const m = matchName(srd, name) ?? srd.find((x) => x.id === name.trim().toLowerCase().replace(/\s+/g, '-')) ?? matchName(await loadLibrary('monsters').catch(() => []), name)
  if (m) return srdToCombatant(m, 'average')
  const close = matchName(own, name)
  return close ? entityToCombatant(close, 'average') : null
}

// ---------- the tools ----------

/** Put everyone in the fight on the campaign's battle map, if it has one. */
async function placeOnMap(cid: string, c: Combat): Promise<string> {
  const m = activeMap(cid)
  if (!m) return ''
  const srd = await loadLibrary('monsters').catch(() => [])
  const own = getState().entities
  const speed = (x: { srdId?: string; monster?: { id: string } }) =>
    x.monster ? walkSpeed(own.find((e) => e.id === x.monster!.id)?.fields.speed) : walkSpeed(srd.find((y) => y.id === x.srdId)?.speed)
  const { grid, added } = withCombatTokens(m.grid, c, party(cid), speed)
  if (!added.length) return ''
  await saveMap(m.entity, grid)
  return `Placed on the battle map "${m.entity.name}": ${added.join(', ')}. Use map_status to see where.`
}

function findToken(tokens: MapToken[], name: string) {
  return matchName(tokens.map((t) => ({ ...t, name: t.label })), name)
}

async function moveOnMap(cid: string, input: Record<string, unknown>): Promise<ToolOutcome> {
  const m = activeMap(cid)
  if (!m) return fail('This campaign has no battle map. Describe positions in words instead.')
  const who = findToken(m.grid.tokens, text(input.name))
  if (!who) return fail(`No token called "${text(input.name)}" on the map. Tokens: ${m.grid.tokens.map((t) => t.label).join(', ') || 'none'}.`)
  const towardName = text(input.toward)
  let goal: { x: number; y: number } | { toward: MapToken }
  if (towardName) {
    const other = findToken(m.grid.tokens, towardName)
    if (!other) return fail(`No token called "${towardName}" on the map.`)
    goal = { toward: other }
  } else if (input.column !== undefined && input.row !== undefined) {
    goal = { x: num(input.column) - 1, y: num(input.row) - 1 }
  } else {
    return fail('Give a column and row, or a token to move toward.')
  }
  const r = moveToken(m.grid, combatStore.get(), who, goal, input.dash === true)
  if (typeof r === 'string') return fail(r)
  if (r.moved) await saveMap(m.entity, r.grid)
  return { content: r.text, card: { kind: 'info', text: `🧭 ${r.text}`, link: 'map', mapId: m.entity.id } }
}

async function startCombat(cid: string, input: Record<string, unknown>): Promise<ToolOutcome> {
  const wanted = Array.isArray(input.monsters) ? (input.monsters as Record<string, unknown>[]) : []
  const joining: NewCombatant[] = []
  const missing: string[] = []
  for (const w of wanted) {
    const name = text(w.name)
    const count = Math.min(20, Math.max(1, num(w.count) || 1))
    const m = name ? await findMonster(cid, name) : null
    if (!m) {
      missing.push(name || '(no name)')
      continue
    }
    for (let i = 0; i < count; i++) joining.push({ ...m })
  }
  let c = combatStore.get()
  if (input.include_party !== false) {
    const present = inCombat(c)
    joining.push(...party(cid).filter((e) => !present.has(e.id)).map(characterToCombatant))
  }
  if (!joining.length && !c.combatants.length) return fail(`No monsters found for: ${missing.join(', ')}. Try SRD names like "Goblin Warrior".`)
  c = rollInitiative(addCombatants(c, joining), 'missing')
  if (!c.activeId) c = start(c)
  combatStore.set(c)
  const first = c.combatants.find((x) => x.id === c.activeId)
  const note = missing.length ? `\nNot found, so not added: ${missing.join(', ')}.` : ''
  const placed = await placeOnMap(cid, c)
  return {
    content: `${combatText(c)}${note}${placed ? `\n${placed}` : ''}`,
    card: { kind: 'info', text: `⚔️ Combat! Initiative rolled. ${first ? `${first.name} goes first.` : ''}${note}`, link: 'combat' },
  }
}

async function changeHp(cid: string, input: Record<string, unknown>): Promise<ToolOutcome> {
  const target = text(input.target)
  const dmg = Math.max(0, num(input.damage))
  const hl = Math.max(0, num(input.heal))
  const tmp = Math.max(0, num(input.temp))
  if (!dmg && !hl && !tmp) return fail('Give damage, heal or temp.')
  let c = combatStore.get()
  const x = findCombatant(c, target)
  if (x) {
    if (dmg) c = damage(c, x.id, dmg)
    if (hl) c = heal(c, x.id, hl)
    if (tmp) c = setTemp(c, x.id, tmp)
    combatStore.set(c)
    await syncCharacters(c)
    const now = c.combatants.find((y) => y.id === x.id)!
    const down = now.hp !== null && now.hp <= 0 ? (now.player ? ' They drop to 0 HP: Unconscious, making Death Saving Throws.' : ' Defeated!') : ''
    return info(`${now.name}: ${describeChange(dmg, hl, tmp)} → HP ${now.hp ?? '?'}/${now.maxHp ?? '?'}${now.temp ? ` +${now.temp} temp` : ''}.${down}`)
  }
  const e = findCharacter(cid, target)
  if (!e) return fail(`No one called "${target}" in the combat tracker or the party.`)
  let h = hpOf(e)
  if (dmg) h = damaged(h, dmg)
  if (hl) h = healed(h, hl)
  if (tmp) h = withTemp(h, tmp)
  await saveCharacter(e, { ...e.fields, ...hpFields(h) })
  const down = h.hp !== null && h.hp <= 0 ? ' They drop to 0 HP: Unconscious, making Death Saving Throws.' : ''
  return info(`${e.name}: ${describeChange(dmg, hl, tmp)} → HP ${h.hp ?? '?'}/${h.max ?? '?'}${h.temp ? ` +${h.temp} temp` : ''}.${down}`)
}

function describeChange(dmg: number, hl: number, tmp: number) {
  return [dmg && `${dmg} damage`, hl && `healed ${hl}`, tmp && `${tmp} temporary HP`].filter(Boolean).join(', ')
}

async function setCondition(cid: string, input: Record<string, unknown>): Promise<ToolOutcome> {
  const target = text(input.target)
  const on = input.active !== false
  const raw = text(input.condition)
  const isExh = /exhaust/i.test(raw)
  const cond = isExh ? 'Exhaustion' : CHARACTER_CONDITIONS.find((k) => k.toLowerCase() === raw.toLowerCase())
  if (!cond) return fail(`Unknown condition "${raw}". Use one of: ${CHARACTER_CONDITIONS.join(', ')}, Exhaustion.`)
  const toggle = (list: string[]) => (on ? (list.includes(cond) ? list : [...list, cond]) : list.filter((k) => k !== cond))
  const step1 = (lvl: number) => Math.min(6, Math.max(0, lvl + (on ? 1 : -1)))
  const c = combatStore.get()
  const x = findCombatant(c, target)
  if (x) {
    const next = update(c, x.id, isExh ? { exhaustion: step1(x.exhaustion) } : { conditions: toggle(x.conditions) })
    combatStore.set(next)
    await syncCharacters(next)
    const now = next.combatants.find((y) => y.id === x.id)!
    return info(isExh ? `${now.name}: Exhaustion ${now.exhaustion}.` : `${now.name} ${on ? 'is now' : 'is no longer'} ${cond}.`)
  }
  const e = findCharacter(cid, target)
  if (!e) return fail(`No one called "${target}" in the combat tracker or the party.`)
  if (isExh) {
    const lvl = step1(exhaustion(e))
    await saveCharacter(e, { ...e.fields, exhaustion: lvl })
    return info(`${e.name}: Exhaustion ${lvl}.`)
  }
  await saveCharacter(e, { ...e.fields, conditions: toggle(conditions(e)) })
  return info(`${e.name} ${on ? 'is now' : 'is no longer'} ${cond}.`)
}

async function changeInventory(cid: string, input: Record<string, unknown>): Promise<ToolOutcome> {
  const e = findCharacter(cid, text(input.character))
  if (!e) return fail(`No character called "${text(input.character)}".`)
  const item = text(input.item)
  const change = num(input.change)
  if (!item || !change) return fail('Give an item and a change other than 0.')
  const list = inventory(e).map((i) => ({ ...i }))
  const have = list.find((i) => i.name.toLowerCase() === item.toLowerCase()) ?? matchName(list, item)
  if (change < 0 && (!have || have.qty < -change)) return fail(`${e.name} has ${have ? have.qty : 'no'} ${have?.name ?? item}.`)
  if (have) have.qty += change
  else list.push({ name: item, qty: change, note: '' })
  const next = list.filter((i) => i.qty > 0)
  await saveCharacter(e, { ...e.fields, inventory: next })
  const left = next.find((i) => i.name === (have?.name ?? item))?.qty ?? 0
  return info(`${e.name}: ${change > 0 ? `+${change}` : change} ${have?.name ?? item} (now ${left}).`, 'party')
}

async function changeCoins(cid: string, input: Record<string, unknown>): Promise<ToolOutcome> {
  const e = findCharacter(cid, text(input.character))
  if (!e) return fail(`No character called "${text(input.character)}".`)
  const coin = COIN_KINDS.find((k) => k === input.coin)
  const change = num(input.change)
  if (!coin || !change) return fail('Give a coin (cp, sp, ep, gp or pp) and a change other than 0.')
  const purse: Coins = coins(e)
  if (purse[coin] + change < 0) return fail(`${e.name} only has ${purse[coin]} ${coin}.`)
  purse[coin] += change
  await saveCharacter(e, { ...e.fields, coins: purse })
  return info(`${e.name}: ${change > 0 ? `+${change}` : change} ${coin} (now ${purse[coin]} ${coin}).`, 'party')
}

async function lookup(input: Record<string, unknown>): Promise<ToolOutcome> {
  const name = text(input.name)
  const cap = (t: string) => (t.length > 6000 ? `${t.slice(0, 6000)}…` : t)
  switch (input.kind) {
    case 'monster': {
      const m = matchName(await loadSrd('monsters'), name) ?? matchName(await loadLibrary('monsters'), name)
      if (!m) return fail(`No SRD monster called "${name}".`)
      const f = srdToMonsterFields(m)
      const lines = [`${m.name}: ${m.size} ${m.type}, AC ${m.ac}, HP ${m.hp} (${m.hd}), Speed ${m.speed}, CR ${f.cr}`, `STR ${m.ab.join(' / ')} (STR DEX CON INT WIS CHA)`]
      for (const k of ['senses', 'traits', 'actions'] as const) if (typeof f[k] === 'string' && f[k]) lines.push(f[k] as string)
      return { content: cap(lines.join('\n')) }
    }
    case 'spell': {
      const sp = matchName(await loadSrd('spells'), name) ?? matchName(await loadLibrary('spells'), name)
      if (!sp) return fail(`No SRD spell called "${name}".`)
      return { content: cap(`${sp.name} (level ${sp.level} ${sp.school}). Casting time ${sp.time}; range ${sp.range}; components ${sp.comp}; duration ${sp.dur}.\n${sp.desc}${sp.higher ? `\n${sp.higher}` : ''}`) }
    }
    case 'condition': {
      const k = matchName(await loadSrd('conditions'), name)
      return k ? { content: cap(`${k.name}: ${k.desc}`) } : fail(`No condition called "${name}".`)
    }
    case 'magic_item': {
      const it = matchName(await loadSrd('items'), name) ?? matchName(await loadLibrary('items'), name)
      return it ? { content: cap(`${it.name} (${it.kind}, ${it.rarity}${it.attune ? ', requires attunement' : ''}): ${it.desc}`) } : fail(`No SRD magic item called "${name}".`)
    }
    default:
      return fail('kind must be monster, spell, condition or magic_item.')
  }
}

async function goToScene(cid: string, input: Record<string, unknown>): Promise<ToolOutcome> {
  const { campaigns, entities } = getState()
  const run = campaigns.find((c) => c.id === cid)?.adventure
  const adv = getAdventure(run?.id)
  if (!adv || !run) return fail('This campaign isn’t a premade adventure, so it has no scenes.')
  const id = text(input.scene_id)
  const ref = findScene(adv, id) ?? allScenes(adv).find((x) => x.scene.title.toLowerCase() === id.toLowerCase())
  if (!ref) return fail(`No scene "${id}". Scenes: ${allScenes(adv).map((x) => x.scene.id).join(', ')}.`)
  const to = ref.scene.id
  await updateAdventureRun(cid, (r) => ({ ...r, scene: to, visited: r.visited.includes(to) ? r.visited : [...r.visited, to] }))
  const byId = new Map(entities.filter((e) => e.campaignId === cid).map((e) => [e.id, e]))
  return { content: sceneText(adv, { ...run, scene: to }, ref.scene, byId), card: { kind: 'info', text: `📍 ${ref.scene.title}`, link: 'run' } }
}

/** Run a tool. ask_check is never run here: the players roll it on screen. */
export async function runTool(cid: string, call: ToolCall): Promise<ToolOutcome> {
  const input = call.input ?? {}
  try {
    switch (call.name) {
      case 'roll_dice': {
        const r = rollDice(text(input.dice), { label: text(input.reason) || 'Bot DM' })
        const detail = r.parts.map((p) => (p.rolls ? `${p.text} [${p.rolls.map((x) => (x.kept ? x.value : `~${x.value}~`)).join(', ')}]` : p.text)).join(' ')
        return {
          content: `${r.expr} = ${r.total}${r.crit === 'hit' ? ' (natural 20)' : r.crit === 'miss' ? ' (natural 1)' : ''}`,
          card: { kind: 'roll', label: text(input.reason), expr: r.expr, total: r.total, detail },
        }
      }
      case 'start_combat':
        return await startCombat(cid, input)
      case 'combat_status':
        return { content: combatText(combatStore.get()) }
      case 'next_turn': {
        const c = combatStore.get()
        if (!c.activeId) return fail('No fight is under way.')
        const next = step(c, 1)
        combatStore.set(next)
        const who = next.combatants.find((x) => x.id === next.activeId)
        return info(`Round ${next.round}: ${who?.name ?? '?'}’s turn.`, 'combat')
      }
      case 'end_combat': {
        const c = combatStore.get()
        const rec = lastFight.get()
        if (c.activeId === null && !c.combatants.some((x) => !x.player) && rec && Date.now() - rec.at < 10 * 60_000) {
          return info(`The fight had already ended. ${rec.report}`)
        }
        const done = await finishCombat('bot')
        return info(done.report)
      }
      case 'change_hp':
        return await changeHp(cid, input)
      case 'set_condition':
        return await setCondition(cid, input)
      case 'change_inventory':
        return await changeInventory(cid, input)
      case 'change_coins':
        return await changeCoins(cid, input)
      case 'long_rest': {
        const pcs = party(cid)
        for (const e of pcs) await saveCharacter(e, longRestFields(e))
        return info(pcs.length ? `🛏️ Long rest: ${pcs.map((e) => e.name).join(', ')} are fully rested.` : 'No characters to rest.', 'party')
      }
      case 'short_rest': {
        const all = party(cid)
        const one = typeof input.character === 'string' && input.character.trim() ? matchName(all, input.character) : undefined
        if (typeof input.character === 'string' && input.character.trim() && !one) return { content: `No character called ${input.character}.`, error: true }
        const want = Math.max(0, Math.min(20, Math.trunc(Number(input.hit_dice) || 0)))
        const lines: string[] = []
        for (const start of one ? [one] : all) {
          let e = start
          const rolls: number[] = []
          for (let i = 0; i < want; i++) {
            const { hp, max } = hpOf(e)
            if (hp !== null && max !== null && hp >= max) break
            const r = spendHitDie(e)
            if (!r) break
            rolls.push(r.gained)
            e = { ...e, fields: r.fields }
          }
          await saveCharacter(start, shortRestFields(e))
          const { hp, max } = hpOf(e)
          lines.push(`${e.name}${rolls.length ? ` spent ${rolls.length} Hit ${rolls.length === 1 ? 'Die' : 'Dice'} (+${rolls.join(', +')} HP)` : ''}: ${hp ?? '?'}/${max ?? '?'} HP, ${hitDiceText(e) || 'no Hit Dice'}${isPactMagic(e) ? ', Pact Magic slots back' : ''}`)
        }
        return info(lines.length ? `☕ Short rest. ${lines.join('. ')}.` : 'No characters to rest.', 'party')
      }
      case 'lookup_rules':
        return await lookup(input)
      case 'go_to_scene':
        return await goToScene(cid, input)
      case 'map_status': {
        const m = activeMap(cid)
        if (!m) return { content: 'This campaign has no battle map.' }
        return { content: mapPicture(m.entity.name, m.grid, combatStore.get()) }
      }
      case 'move_token':
        return await moveOnMap(cid, input)
      case 'remember': {
        const note = text(input.note)
        if (!note) return fail('The note is empty.')
        addMemory(cid, note)
        return { content: 'Saved.', card: { kind: 'info', text: `📝 Noted: ${note}` } }
      }
      default:
        return fail(`There is no tool called ${call.name}.`)
    }
  } catch (err) {
    return fail(`That didn’t work: ${err instanceof Error ? err.message : String(err)}`)
  }
}

/** Whose turn it is, if a fight is on: shown above the chat box. */
export function activeTurn(): string | null {
  const c = combatStore.get()
  if (!c.activeId) return null
  const x = ordered(c).find((y) => y.id === c.activeId)
  return x ? `Round ${c.round} · ${x.name}’s turn` : null
}
