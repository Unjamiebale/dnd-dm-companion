import { navigate } from '../router'
import { type NewCombatant, addCombatants, combatStore } from './combat'
import { d20Expr, roll } from './dice'

/** Put combatants in the tracker and open it. Monsters joining a fight already under way roll initiative at once. */
export function addToCombat(list: NewCombatant[], opts: { open?: boolean } = { open: true }) {
  const current = combatStore.get()
  const started = current.activeId !== null
  const ready = list.map((x) => (started && !x.player && x.init == null ? { ...x, init: roll(d20Expr(x.initMod ?? 0)).total } : x))
  combatStore.set(addCombatants(current, ready))
  if (opts.open) navigate({ name: 'combat' })
}
