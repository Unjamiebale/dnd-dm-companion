import { appendEntries, newId } from '../bot/store'
import { getState, saveEntity } from '../data/store'
import type { Entity, MapToken } from '../data/types'
import { navigate } from '../router'
import { type Combat, type FightSummary, type NewCombatant, addCombatants, allFoesDown, combatStore, end, isOut, summary } from './combat'
import { d20Expr, roll } from './dice'
import { reviveGrid } from './map'
import { persisted } from './persisted'
import { syncCharacters } from './party'

/** Put combatants in the tracker and open it. Monsters joining a fight already under way roll initiative at once. */
export function addToCombat(list: NewCombatant[], opts: { open?: boolean } = { open: true }) {
  const current = combatStore.get()
  const started = current.activeId !== null
  const ready = list.map((x) => (started && !x.player && x.init == null ? { ...x, init: roll(d20Expr(x.initMod ?? 0)).total } : x))
  combatStore.set(addCombatants(current, ready))
  if (opts.open) navigate({ name: 'combat' })
}

/** How a fight ended: every foe went down, the DM pressed End, or the Bot DM ended it. */
export type FightEnd = 'won' | 'dm' | 'bot'

/** The last fight that finished, kept so it can be shown, and undone. */
export interface FightRecord {
  at: number
  how: FightEnd
  summary: FightSummary
  /** What the Bot DM was told. */
  report: string
  /** The tracker just before the fight was finished. */
  before: Combat
  /** Monster tokens taken off battle maps. */
  removed: { mapId: string; tokens: MapToken[] }[]
  /** The campaign whose Bot DM was told, if any. */
  cid: string | null
}

export const lastFight = persisted<FightRecord | null>('dmc.lastFight', null, (raw) =>
  raw && typeof raw === 'object' && 'before' in raw && 'summary' in raw ? (raw as FightRecord) : null,
)

/** The campaign a fight belongs to: the one most of its characters (or campaign monsters) come from. */
export function campaignOf(c: Combat): string | null {
  const count = new Map<string, number>()
  for (const x of c.combatants) {
    const id = x.pc?.campaignId ?? x.monster?.campaignId
    if (id) count.set(id, (count.get(id) ?? 0) + (x.pc ? 10 : 1))
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** A plain account of how the fight went, for the Bot DM and the screen. */
export function fightReport(c: Combat, how: FightEnd): string {
  const sum = summary(c)
  const counts = new Map<string, number>()
  for (const d of sum.defeated) {
    const name = d.name.replace(/ \d+$/, '')
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  const defeated = [...counts].map(([name, n]) => (n > 1 ? `${n} × ${name}` : name)).join(', ')
  const standing = c.combatants.filter((x) => !x.player && !isOut(x)).map((x) => x.name)
  const opening =
    how === 'won'
      ? `The fight is over: every foe is down after ${plural(sum.rounds, 'round')}.`
      : `The fight was ended by the ${how === 'bot' ? 'Bot DM' : 'DM'} after ${plural(sum.rounds, 'round')}.`
  const pcs = c.combatants
    .filter((x) => x.player)
    .map((x) => {
      const hp = x.hp !== null ? `${x.hp}/${x.maxHp ?? '?'} HP` : 'HP unknown'
      const state = x.dead ? 'dead' : x.hp === 0 ? (x.stable ? 'unconscious but stable' : 'unconscious and dying') : ''
      const conds = x.conditions.filter((k) => k !== 'Unconscious')
      return `${x.name} ${hp}${[state, ...conds].filter(Boolean).length ? ` (${[state, ...conds].filter(Boolean).join(', ').toLowerCase()})` : ''}`
    })
  return [
    opening,
    defeated ? `Defeated: ${defeated}.` : 'No foes were defeated.',
    standing.length ? `Still standing, and gone from the fight: ${standing.join(', ')}.` : '',
    sum.totalXp ? `XP: ${sum.totalXp} in total${sum.players.length ? `, ${sum.each} each for ${sum.players.join(', ')}` : ''}.` : '',
    pcs.length ? `The characters now: ${pcs.join('; ')}.` : '',
  ]
    .filter(Boolean)
    .join(' ')
}

/** Tell a campaign's Bot DM something that happened at the table; it hears it with the next message. */
function tellBot(cid: string | null, text: string) {
  if (cid) appendEntries(cid, { t: 'event', id: newId(), at: Date.now(), text })
}

async function saveMap(e: Entity, tokens: MapToken[]) {
  const grid = reviveGrid(e.fields.grid)
  if (!grid) return
  await saveEntity({ id: e.id, campaignId: e.campaignId, kind: 'map', name: e.name, fields: { ...e.fields, grid: { ...grid, tokens } } }).catch(() => {})
}

/**
 * End the fight: monsters leave the tracker (and their tokens leave every battle map), players stay with fresh
 * initiative, and the characters' sheets get their final HP and conditions. The campaign's Bot DM is told how it went
 * (unless it ended the fight itself), and the fight is kept so it can be undone.
 */
export async function finishCombat(how: FightEnd = 'dm'): Promise<FightRecord> {
  const before = combatStore.get()
  const gone = new Set(before.combatants.filter((x) => !x.player).map((x) => x.id))
  const next = end(before)
  combatStore.set(next)
  await syncCharacters(next).catch(() => {})
  const removed: FightRecord['removed'] = []
  if (gone.size) {
    for (const e of getState().entities.filter((x) => x.kind === 'map')) {
      const grid = reviveGrid(e.fields.grid)
      if (!grid) continue
      const off = grid.tokens.filter((t) => t.ref?.kind === 'combatant' && gone.has(t.ref.id))
      if (!off.length) continue
      removed.push({ mapId: e.id, tokens: off })
      await saveMap(e, grid.tokens.filter((t) => !off.includes(t)))
    }
  }
  const cid = campaignOf(before)
  const report = fightReport(before, how)
  if (how !== 'bot') tellBot(cid, report)
  const record: FightRecord = { at: Date.now(), how, summary: summary(before), report, before, removed, cid }
  lastFight.set(record)
  return record
}

/** Put the last finished fight back as it was, monsters, map tokens and all, and tell the Bot DM. */
export async function undoFinish(): Promise<void> {
  const rec = lastFight.get()
  if (!rec) return
  armed = false // it was finished with every foe down; don't finish it again straight away
  lastFight.set(null)
  combatStore.set(rec.before)
  await syncCharacters(rec.before).catch(() => {})
  for (const r of rec.removed) {
    const e = getState().entities.find((x) => x.id === r.mapId)
    const grid = e && reviveGrid(e.fields.grid)
    if (!e || !grid) continue
    const have = new Set(grid.tokens.map((t) => t.id))
    await saveMap(e, [...grid.tokens, ...r.tokens.filter((t) => !have.has(t.id))])
  }
  tellBot(rec.cid, `Correction: the fight is not over after all. It is back on, round ${rec.before.round}.`)
}

let armed = true
let stop: (() => void) | null = null

/**
 * Watch the tracker and finish the fight by itself the moment every foe is down, however that happened: a tap, an
 * attack, or the Bot DM. After an undo it waits until a foe is back up before it watches again.
 */
export function watchFights(): () => void {
  stop?.()
  armed = !allFoesDown(combatStore.get())
  let busy = false
  stop = combatStore.subscribe(() => {
    const c = combatStore.get()
    // A new fight under way: the old result has had its moment.
    if (c.activeId !== null && lastFight.get()) lastFight.set(null)
    if (!allFoesDown(c)) {
      armed = true
      return
    }
    if (!armed || busy || c.activeId === null) return
    busy = true
    armed = false
    // Let whatever changed the tracker finish first.
    setTimeout(() => {
      const now = combatStore.get()
      const go = now.activeId !== null && allFoesDown(now) ? finishCombat('won') : Promise.resolve()
      void go.finally(() => {
        busy = false
      })
    }, 0)
  })
  return () => {
    stop?.()
    stop = null
  }
}
