import type { Abilities, Entity } from '../data/types'
import { average, roll } from '../tools/dice'
import { type NewCombatant, abilityModOf } from '../tools/combat'
import { type SrdBlock, type SrdItem, type SrdMonster, crLabel } from './srd'

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function blockText(blocks: SrdBlock[] | undefined): string {
  return (blocks ?? [])
    .map((b) => {
      const spells = (b.spells ?? []).map((g) => `${g.label}: ${g.list.map((s) => s.name).join(', ')}`)
      return [`${b.n}. ${b.d}`, ...spells].join('\n')
    })
    .join('\n\n')
}

/** Fields for a campaign monster copied from an SRD stat block (so the DM can tweak it). */
export function srdToMonsterFields(m: SrdMonster): Entity['fields'] {
  const [str, dex, con, int, wis, cha] = m.ab
  const abilities: Abilities = { str, dex, con, int, wis, cha }
  const senses = [
    m.saves && `Saving throws: ${m.saves}`,
    m.skills && `Skills: ${m.skills}`,
    m.vuln && `Vulnerabilities: ${m.vuln}`,
    m.res && `Resistances: ${m.res}`,
    m.imm && `Immunities: ${m.imm}`,
    `Senses: ${m.senses}`,
    `Languages: ${m.lang}`,
  ]
  const actions = [
    blockText(m.actions),
    m.bonus && `BONUS ACTIONS\n${blockText(m.bonus)}`,
    m.reactions && `REACTIONS\n${blockText(m.reactions)}`,
    m.legendary && `LEGENDARY ACTIONS\n${blockText(m.legendary)}`,
  ]
  return {
    size: m.size,
    type: cap(m.type),
    cr: crLabel(m.cr),
    ac: m.ac,
    hp: m.hp,
    hitDice: m.hd,
    speed: m.speed,
    abilities,
    senses: senses.filter(Boolean).join('\n'),
    traits: blockText(m.traits),
    actions: actions.filter(Boolean).join('\n\n'),
    notes: `Copied from the SRD 5.2 stat block for ${m.name}.`,
  }
}

export type HpMode = 'average' | 'rolled'

function rolledHp(hitDice: string, fallback: number): number {
  try {
    return Math.max(1, roll(hitDice).total)
  } catch {
    return fallback
  }
}

export function srdToCombatant(m: SrdMonster, hpMode: HpMode): NewCombatant {
  const hp = hpMode === 'rolled' ? rolledHp(m.hd, m.hp) : m.hp
  return { name: m.name, initMod: abilityModOf(m.ab[1]), hp, maxHp: hp, ac: m.ac, srdId: m.id, xp: m.xp }
}

/** XP for each challenge rating (SRD 5.2). */
const CR_XP: Record<string, number> = {
  '0': 10, '1/8': 25, '1/4': 50, '1/2': 100, '1': 200, '2': 450, '3': 700, '4': 1100, '5': 1800, '6': 2300, '7': 2900, '8': 3900,
  '9': 5000, '10': 5900, '11': 7200, '12': 8400, '13': 10000, '14': 11500, '15': 13000, '16': 15000, '17': 18000, '18': 20000,
  '19': 22000, '20': 25000, '21': 33000, '22': 41000, '23': 50000, '24': 62000, '25': 75000, '26': 90000, '27': 105000,
  '28': 120000, '29': 135000, '30': 155000,
}

/** XP for a challenge rating written like "1/4", "3" or "CR 5 (1,800 XP)"; 0 if it can't be read. */
export function xpForCr(cr: unknown): number {
  const t = String(cr ?? '').trim()
  const listed = /([\d,]+)\s*XP/i.exec(t)
  if (listed) return Number(listed[1].replace(/,/g, ''))
  const m = /(\d+\/\d+|\d+)/.exec(t.replace(/½/, '1/2').replace(/¼/, '1/4').replace(/⅛/, '1/8'))
  return m ? (CR_XP[m[1]] ?? 0) : 0
}

/** A monster from a campaign: uses whatever stats the DM filled in. */
export function entityToCombatant(e: Entity, hpMode: HpMode): NewCombatant {
  const f = e.fields
  const abilities = f.abilities && typeof f.abilities === 'object' && !Array.isArray(f.abilities) ? (f.abilities as Abilities) : null
  const hitDice = typeof f.hitDice === 'string' ? f.hitDice : ''
  const listed = typeof f.hp === 'number' ? f.hp : null
  let hp = listed
  if (hpMode === 'rolled' && hitDice) hp = rolledHp(hitDice, listed ?? 1)
  else if (hp === null && hitDice) hp = average(hitDice)
  return {
    name: e.name,
    initMod: abilities ? abilityModOf(abilities.dex) : 0,
    hp,
    maxHp: hp,
    ac: typeof f.ac === 'number' ? f.ac : null,
    monster: { campaignId: e.campaignId, id: e.id },
    xp: xpForCr(f.cr),
  }
}

/** Fields for a campaign item copied from an SRD magic item. */
export function itemFields(i: SrdItem): Entity['fields'] {
  const rarities = ['Common', 'Uncommon', 'Rare', 'Very rare', 'Legendary', 'Artifact']
  const rarity = rarities.find((r) => i.rarity.toLowerCase() === r.toLowerCase()) ?? ''
  return { type: i.kind, rarity, attunement: !!i.attune, description: i.desc + (rarity ? '' : `\n\nRarity: ${i.rarity}`) }
}
