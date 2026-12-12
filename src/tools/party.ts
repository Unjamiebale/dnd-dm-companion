import { conditions, exhaustion, hpOf, initiativeBonus } from '../data/character'
import { d20Expr } from './dice'
import { rollDice } from './rolls'
import { getState, saveEntity } from '../data/store'
import type { Entity } from '../data/types'
import { type Combat, CONDITIONS, type NewCombatant, combatStore, update } from './combat'
import { addToCombat } from './combatActions'
import { slotFields } from './slots'

export const partyOf = (cid: string, entities: Entity[]) =>
  entities.filter((e) => e.campaignId === cid && e.kind === 'character').sort((a, b) => a.name.localeCompare(b.name))

export function characterToCombatant(e: Entity): NewCombatant {
  const { hp, max, temp } = hpOf(e)
  return {
    name: e.name,
    player: true,
    initMod: initiativeBonus(e),
    hp,
    maxHp: max,
    temp,
    ac: typeof e.fields.ac === 'number' ? e.fields.ac : null,
    conditions: conditions(e).filter((c) => CONDITIONS.includes(c)),
    exhaustion: exhaustion(e),
    pc: { campaignId: e.campaignId, id: e.id },
  }
}

/** Characters already in the fight. */
export function inCombat(c: Combat): Set<string> {
  return new Set(c.combatants.flatMap((x) => (x.pc ? [x.pc.id] : [])))
}

/** Add every character of a campaign who isn't in the fight yet. Returns how many joined. */
export function addParty(cid: string, opts: { open?: boolean } = { open: true }): number {
  const present = inCombat(combatStore.get())
  const joining = partyOf(cid, getState().entities).filter((e) => !present.has(e.id))
  if (joining.length) addToCombat(joining.map(characterToCombatant), opts)
  return joining.length
}

const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))

/**
 * The changes the tracker has made to characters: new fields for each one whose
 * HP, temporary HP, conditions or Exhaustion differ from its sheet.
 */
export function characterChanges(c: Combat, entities: Entity[]): { entity: Entity; fields: Entity['fields'] }[] {
  const byId = new Map(entities.map((e) => [e.id, e]))
  const out: { entity: Entity; fields: Entity['fields'] }[] = []
  for (const x of c.combatants) {
    const e = x.pc && byId.get(x.pc.id)
    if (!e || e.kind !== 'character') continue
    const now = hpOf(e)
    if (now.hp === x.hp && now.temp === x.temp && same(conditions(e), x.conditions) && exhaustion(e) === x.exhaustion) continue
    out.push({ entity: e, fields: { ...e.fields, hp: x.hp, tempHp: x.temp, conditions: x.conditions, exhaustion: x.exhaustion } })
  }
  return out
}

/** Save the tracker's changes back to the character sheets. */
export async function syncCharacters(c: Combat): Promise<void> {
  for (const { entity, fields } of characterChanges(c, getState().entities)) {
    await saveEntity({ id: entity.id, campaignId: entity.campaignId, kind: entity.kind, name: entity.name, fields })
  }
}

/**
 * Save a character's new fields, and if they are in the fight, update the
 * tracker to match (so the sheet, party page and tracker agree).
 */
export async function saveCharacter(e: Entity, fields: Entity['fields']): Promise<void> {
  const saved = await saveEntity({ id: e.id, campaignId: e.campaignId, kind: e.kind, name: e.name, fields })
  const c = combatStore.get()
  const x = c.combatants.find((y) => y.pc?.id === e.id)
  if (!x) return
  const { hp, temp } = hpOf(saved)
  combatStore.set(
    update(c, x.id, { hp, temp, conditions: conditions(saved).filter((k) => CONDITIONS.includes(k)), exhaustion: exhaustion(saved) }),
  )
}

/** Roll a d20 test for a character; Exhaustion lowers it by 2 per level. */
export function rollD20(e: Entity, bonus: number, what: string, opts: { toast?: boolean } = {}) {
  const exh = exhaustion(e)
  return rollDice(d20Expr(bonus - exh * 2), { label: `${e.name}: ${what}${exh ? ` (Exhaustion ${exh})` : ''}`, showToast: opts.toast ?? true })
}

/** Spend (+1) or get back (-1) a spell slot of a level, saving only that to the sheet. */
export async function changeSlot(id: string, lvl: number, change: 1 | -1): Promise<void> {
  const e = getState().entities.find((x) => x.id === id)
  if (!e) return
  await saveEntity({ id: e.id, campaignId: e.campaignId, kind: e.kind, name: e.name, fields: slotFields(e, lvl, change) })
}
