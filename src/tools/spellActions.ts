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

/** Read a spell's rules text into its attack or save, and its damage or healing, for this caster. */
export function spellAction(s: SrdSpell, who: Caster): SpellAction {
  const { time, cast } = timeOf(s.time)
  const text = s.desc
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

  const notes: string[] = []
  const beams = /creates two beams at level 5, three beams at level 11, and four beams at level 17/i.test(text)
  if (beams && cantripTier(who.level) > 1) notes.push(`${cantripTier(who.level)} beams, each rolled separately`)
  const darts = /create (two|three|four) glowing darts/i.exec(text)
  if (darts) notes.push(`${{ two: 2, three: 3, four: 4 }[darts[1].toLowerCase() as 'two' | 'three' | 'four']} darts, each this damage`)
  if (s.range) notes.push(s.range)
  if (s.level > 0) notes.push(`${s.level}${['st', 'nd', 'rd'][s.level - 1] ?? 'th'}-level slot`)
  if (s.ritual) notes.push('ritual')
  if (time === 'Reaction') notes.push(cast.replace(/^Reaction,?\s*/i, '').replace(/^which you take /i, ''))
  return { id: s.id, name: s.name, level: s.level, time, cast, hit, damage, notes: notes.filter(Boolean).join('; '), conc: !!s.conc }
}
