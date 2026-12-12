import { ABILITY_NAMES, type AbilityName, saveBonus } from '../data/character'
import type { Abilities, Entity } from '../data/types'
import type { SrdMonster } from '../srd/srd'
import { type Target, damageTypes } from './attack'
import { type Combatant, abilityModOf } from './combat'

const KEYS: (keyof Abilities)[] = ['str', 'dex', 'con', 'int', 'wis', 'cha']

/** Saving throw bonus for a combatant: from the character sheet, the stat block's saves, or the ability score. */
export function saveBonusFor(x: Combatant, ability: AbilityName, entity?: Entity, monster?: SrdMonster): number {
  const i = ABILITY_NAMES.indexOf(ability)
  let bonus = 0
  if (x.pc && entity) bonus = saveBonus(entity, ability)
  else if (monster) {
    const listed = new RegExp(`${ability.slice(0, 3)}\\s*([+−-]\\s*\\d+)`, 'i').exec(monster.saves ?? '')
    bonus = listed ? Number(listed[1].replace('−', '-').replace(/\s/g, '')) : abilityModOf(monster.ab[i])
  } else if (entity) {
    const score = (entity.fields.abilities as Abilities | undefined)?.[KEYS[i]]
    bonus = typeof score === 'number' ? abilityModOf(score) : 0
  }
  return bonus - 2 * x.exhaustion
}

/** "Damage Resistances: Fire, Cold" and the like, from a campaign monster's typed-in text. */
function typedList(text: string, word: 'Resistances?' | 'Immunities' | 'Vulnerabilit(?:y|ies)'): string[] {
  const m = new RegExp(`(?:Damage\\s+)?${word}\\s*:?\\s*([^\\n.]+)`, 'i').exec(text)
  return m ? damageTypes(m[1]) : []
}

/** Everything an attack needs to know about who it's aimed at. */
export function targetOf(x: Combatant, entity?: Entity, monster?: SrdMonster): Target {
  const text = entity && !x.pc ? [entity.fields.senses, entity.fields.traits].filter((v) => typeof v === 'string').join('\n') : ''
  return {
    id: x.id,
    name: x.name,
    ac: x.ac,
    save: (a) => saveBonusFor(x, a, entity, monster),
    res: monster ? damageTypes(monster.res) : typedList(text, 'Resistances?'),
    imm: monster ? damageTypes(monster.imm) : typedList(text, 'Immunities'),
    vuln: monster ? damageTypes(monster.vuln) : typedList(text, 'Vulnerabilit(?:y|ies)'),
  }
}
