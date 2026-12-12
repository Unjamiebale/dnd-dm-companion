import type { ActionTime } from '../data/types'
import type { SrdSpell } from '../srd/srd'

/** A spell from a character's Spells box, worked out as something they can do in a fight. */
export interface SpellAction {
  id: string
  name: string
  level: number
  time: ActionTime
  /** The casting time as written, for spells that take longer than a reaction. */
  cast: string
  /** "+5" for a spell attack, "DC 13 Dex" for a save, or "". */
  hit: string
  /** e.g. "2d10 Fire", "2d8+3 healing", or "". */
  damage: string
  notes: string
  conc: boolean
  /** The slot level it's worked out for (its own level unless cast higher). */
  slot: number
  /** Darts, beams or rays: how many times the damage (or the attack) happens. */
  count: number
  /** What casting it with a higher slot does, from the spell text; "" if nothing. */
  higher: string
  /** Whether the spell asks for "half as much damage" on a successful save. */
  half: boolean
}

export interface Caster {
  /** Character level, for cantrips that grow stronger. */
  level: number
  dc: number
  attack: number
  /** Spellcasting ability modifier. */
  mod: number
}

const TYPES = 'Acid|Bludgeoning|Cold|Fire|Force|Lightning|Necrotic|Piercing|Poison|Psychic|Radiant|Slashing|Thunder'
const SAVE = /(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw/
const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`)

/** Cantrips get more dice at character levels 5, 11 and 17. */
const cantripTier = (level: number) => (level >= 17 ? 4 : level >= 11 ? 3 : level >= 5 ? 2 : 1)

function timeOf(time: string): { time: ActionTime; cast: string } {
  const t = time.trim()
  if (/^Bonus Action/i.test(t)) return { time: 'Bonus action', cast: 'Bonus action' }
  if (/^Reaction/i.test(t)) return { time: 'Reaction', cast: t }
  if (/^Action/i.test(t)) return { time: 'Action', cast: 'Action' }
  return { time: 'Other', cast: t }
}

/** The "Using a Higher-Level Spell Slot" text of a spell, or "". */
export function higherText(s: SrdSpell): string {
  if (s.level === 0) return ''
  if (s.higher?.trim()) return s.higher.trim()
  const m = /Using a Higher-Level Spell Slot\.\s*([\s\S]*)$/.exec(s.desc)
  return m ? m[1].trim() : ''
}

const ordinal = (n: number) => `${n}${['st', 'nd', 'rd'][n - 1] ?? 'th'}`

/** Read a spell's rules text into its attack or save, and its damage or healing, for this caster, cast with a slot of `slot` level. */
export function spellAction(s: SrdSpell, who: Caster, slot = s.level): SpellAction {
  const at = s.level === 0 ? 0 : Math.max(s.level, Math.min(9, slot))
  const above = at - s.level
  const higher = higherText(s)
  const { time, cast } = timeOf(s.time)
  const text = s.desc.replace(/Using a Higher-Level Spell Slot\.[\s\S]*$/, '')
  const save = SAVE.exec(text)
  const hit = /spell attack/i.test(text) ? signed(who.attack) : save ? `DC ${who.dc} ${save[1].slice(0, 3)}` : ''

  let damage = ''
  const plusMod = (after: number) => /^[^.]{0,40}plus your spellcasting ability modifier/i.test(text.slice(after))
  const scale = (dice: string) => {
    if (s.level !== 0 || !/Cantrip Upgrade\.\s*The damage increases/i.test(text)) return dice
    const [n, d] = dice.split('d')
    return `${Number(n) * cantripTier(who.level)}d${d}`
  }
  const typed = new RegExp(`(\\d+d\\d+)(\\s*\\+\\s*\\d+)?\\s+(${TYPES}) damage`).exec(text)
  const typedEqual = new RegExp(`(${TYPES}) damage equal to (\\d+d\\d+)`).exec(text)
  const healing = /Hit Points equal to (\d+d\d+)/.exec(text)
  if (typed && (!healing || typed.index < healing.index)) {
    damage = `${scale(typed[1])}${typed[2] ? typed[2].replace(/\s/g, '') : ''} ${typed[3]}`
  } else if (typedEqual) {
    const add = plusMod(typedEqual.index + typedEqual[0].length) ? signed(who.mod) : ''
    damage = `${scale(typedEqual[2])}${add} ${typedEqual[1]}`
  } else if (healing) {
    const add = plusMod(healing.index + healing[0].length) ? signed(who.mod) : ''
    damage = `${healing[1]}${add} healing`
  }

  // Casting with a higher slot: more dice of damage or healing.
  const more = /increases? by (\d+)d(\d+)[^.]*? for (?:each|every) (?:spell )?slot level above/i.exec(higher)
  if (above > 0 && more && damage) {
    const extra = Number(more[1]) * above
    const first = /^(\d+)d(\d+)/.exec(damage)
    damage = first && first[2] === more[2] ? damage.replace(/^\d+d/, `${Number(first[1]) + extra}d`) : damage.replace(/^(\S+)/, `$1+${extra}d${more[2]}`)
  }

  let count = 1
  const notes: string[] = []
  const beams = /creates two beams at level 5, three beams at level 11, and four beams at level 17/i.test(text)
  if (beams) count = cantripTier(who.level)
  if (beams && count > 1) notes.push(`${count} beams, each its own attack`)
  const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4 }
  const darts = /create (two|three|four) glowing darts/i.exec(text)
  const rays = /(?:create|hurl) (two|three|four) (?:fiery )?rays/i.exec(text)
  const extraEach = /(?:creates?|hurl) one (?:more|additional) (?:dart|ray) for each (?:spell )?slot level above/i.test(higher) ? above : 0
  if (darts) {
    count = words[darts[1].toLowerCase()] + extraEach
    notes.push(`${count} darts, each this damage`)
  } else if (rays) {
    count = words[rays[1].toLowerCase()] + extraEach
    notes.push(`${count} rays, each its own attack`)
  }
  if (s.range) notes.push(s.range)
  if (s.level > 0) notes.push(`${ordinal(at)}-level slot`)
  if (s.ritual) notes.push('ritual')
  if (time === 'Reaction') notes.push(cast.replace(/^Reaction,?\s*/i, '').replace(/^which you take /i, ''))
  const half = /half as much damage|Success: Half damage/i.test(text)
  return { id: s.id, name: s.name, level: s.level, time, cast, hit, damage, notes: notes.filter(Boolean).join('; '), conc: !!s.conc, slot: at, count, higher, half }
}
