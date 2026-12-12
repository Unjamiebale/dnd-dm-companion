import { getState, saveEntity } from '../data/store'
import { navigate } from '../router'
import { type NewCombatant, addCombatants, combatStore, end } from './combat'
import { d20Expr, roll } from './dice'
import { reviveGrid } from './map'
import { syncCharacters } from './party'

/** Put combatants in the tracker and open it. Monsters joining a fight already under way roll initiative at once. */
export function addToCombat(list: NewCombatant[], opts: { open?: boolean } = { open: true }) {
  const current = combatStore.get()
  const started = current.activeId !== null
  const ready = list.map((x) => (started && !x.player && x.init == null ? { ...x, init: roll(d20Expr(x.initMod ?? 0)).total } : x))
  combatStore.set(addCombatants(current, ready))
  if (opts.open) navigate({ name: 'combat' })
}

/**
 * End the fight: monsters leave the tracker (and their tokens leave every battle map), players stay with fresh
 * initiative, and the characters' sheets get their final HP and conditions.
 */
export async function finishCombat(): Promise<void> {
  const c = combatStore.get()
  const gone = new Set(c.combatants.filter((x) => !x.player).map((x) => x.id))
  const next = end(c)
  combatStore.set(next)
  await syncCharacters(next).catch(() => {})
  if (!gone.size) return
  for (const e of getState().entities.filter((x) => x.kind === 'map')) {
    const grid = reviveGrid(e.fields.grid)
    if (!grid || !grid.tokens.some((t) => t.ref?.kind === 'combatant' && gone.has(t.ref.id))) continue
    const tokens = grid.tokens.filter((t) => !(t.ref?.kind === 'combatant' && gone.has(t.ref.id)))
    await saveEntity({ id: e.id, campaignId: e.campaignId, kind: 'map', name: e.name, fields: { ...e.fields, grid: { ...grid, tokens } } }).catch(() => {})
  }
}
