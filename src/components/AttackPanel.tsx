import { useState } from 'react'
import { abilityMod, actions, level, signed, spellcasting } from '../data/character'
import { useStore } from '../data/store'
import type { Entity } from '../data/types'
import { type SrdMonster, findSrd, useLibrary, useSrd } from '../srd/srd'
import { type AttackOption, type AttackResult, fromActionsText, fromCharAction, fromSpell, fromStatBlock, resolve, suggestedMode } from '../tools/attack'
import * as C from '../tools/combat'
import { targetOf } from '../tools/combatTargets'
import type { D20Mode } from '../tools/dice'
import { changeSlot } from '../tools/party'
import { rollHistory } from '../tools/rolls'
import { hasSlots, slotMax, slotsUsed } from '../tools/slots'
import { spellAction } from '../tools/spellActions'
import { findSpells, levelLineLabel } from '../tools/spells'

type Apply = (fn: (c: C.Combat) => C.Combat) => void

const ordinal = (n: number) => levelLineLabel(n)
const GROUP_ORDER = ['Action', 'Bonus action', 'Reaction', 'Legendary action', 'Other']
const groupLabel = (g: string) => (g === 'Other' ? 'Other' : `${g}s`)

/** The lowest slot level a spell can use that still has a slot left (its own level if slots aren't tracked). */
function defaultSlot(e: Entity, spellLevel: number): number {
  if (spellLevel === 0 || !hasSlots(e)) return spellLevel
  const max = slotMax(e)
  const used = slotsUsed(e)
  const levels = Array.from({ length: 10 - spellLevel }, (_, i) => spellLevel + i).filter((l) => max[l - 1] > 0)
  return levels.find((l) => max[l - 1] - used[l - 1] > 0) ?? levels[0] ?? spellLevel
}

/** The actions and spells a combatant can aim at someone, with spells worked out at the chosen slot level. */
function useOptions(x: C.Combatant, entity: Entity | undefined, monster: SrdMonster | undefined, slots: Record<string, number>): AttackOption[] {
  const text = x.pc && entity && typeof entity.fields.spells === 'string' ? entity.fields.spells : ''
  const srd = useSrd(text.trim() ? 'spells' : null)
  const out: AttackOption[] = []
  if (x.pc && entity) {
    actions(entity).forEach((a, i) => {
      const o = fromCharAction(a, i)
      if (o) out.push(o)
    })
    const sc = spellcasting(entity)
    if (sc && srd.data) {
      const caster = { level: level(entity), dc: sc.dc, attack: sc.attack, mod: abilityMod(entity, sc.ability) }
      const ids = [...new Set(findSpells(text, srd.data).flatMap((p) => ('id' in p ? [p.id] : [])))]
      for (const id of ids) {
        const s = srd.data.find((y) => y.id === id)
        if (!s) continue
        const o = fromSpell(spellAction(s, caster, slots[id] ?? defaultSlot(entity, s.level)))
        if (o && o.group !== 'Other') out.push({ ...o, group: `✨ ${o.group}` })
      }
    }
  } else if (monster) {
    const blocks: [string, SrdMonster['actions']][] = [
      ['Action', monster.actions],
      ['Bonus action', monster.bonus],
      ['Reaction', monster.reactions],
      ['Legendary action', monster.legendary],
    ]
    for (const [group, list] of blocks)
      (list ?? []).forEach((b, i) => {
        const o = fromStatBlock(b.n, b.d, group, `${group}${i}`)
        if (o) out.push(o)
      })
  } else if (entity && typeof entity.fields.actions === 'string') {
    out.push(...fromActionsText(entity.fields.actions))
  }
  return out
}

const isOut = (x: C.Combatant) => C.isOut(x)
const VERB: Record<AttackOption['kind'], string> = { attack: '⚔️ Attack', save: '✨ Cast', damage: '✨ Cast', heal: '💚 Heal' }

interface Last {
  result: AttackResult
  before: C.Combat
  slot?: { id: string; level: number }
}

/** Pick an action and a target; the app rolls against AC (or the target's save), applies the damage, and spends the slot. */
export function AttackPanel({ x, apply, combat }: { x: C.Combatant; apply: Apply; combat: C.Combat }) {
  const { entities } = useStore()
  const lib = useLibrary('monsters')
  const entityOf = (y: C.Combatant) => entities.find((e) => e.id === (y.pc ?? y.monster)?.id)
  const monsterOf = (y: C.Combatant) => (y.srdId && lib.data ? findSrd(lib.data, y.srdId) : undefined)
  const entity = entityOf(x)
  const [slots, setSlots] = useState<Record<string, number>>({})
  const options = useOptions(x, entity, monsterOf(x), slots)
  const [key, setKey] = useState('')
  const option = options.find((o) => o.key === key) ?? options[0]
  const others = combat.combatants.filter((y) => y.id !== x.id && !y.dead)
  const foes = others.filter((y) => y.player !== x.player && !isOut(y))
  const [picked, setPicked] = useState<string[] | null>(null)
  const [modeOverride, setModeOverride] = useState<D20Mode | null>(null)
  const [last, setLast] = useState<Last | null>(null)

  if (!options.length) return null
  const multi = option.kind === 'save' || option.kind === 'heal'
  const defaultTargets = option.kind === 'heal' ? [x.id] : foes.slice(0, 1).map((y) => y.id)
  const chosen = (picked ?? defaultTargets).filter((id) => id === x.id || others.some((y) => y.id === id))
  const firstTarget = combat.combatants.find((y) => y.id === chosen[0])
  const suggestion = suggestedMode(x.conditions, firstTarget?.conditions ?? [])
  const mode = modeOverride ?? suggestion.mode

  // Spell slots
  const sp = option.spell
  const tracksSlots = !!(sp && sp.level > 0 && x.pc && entity && hasSlots(entity))
  const max = entity ? slotMax(entity) : []
  const used = entity ? slotsUsed(entity) : []
  const left = (l: number) => max[l - 1] - used[l - 1]
  const slotLevels = tracksSlots && sp ? Array.from({ length: 10 - sp.level }, (_, i) => sp.level + i).filter((l) => max[l - 1] > 0) : []
  const noSlot = tracksSlots && sp ? left(sp.slot) <= 0 : false

  const toggle = (id: string) => {
    setModeOverride(null)
    setPicked(multi ? (chosen.includes(id) ? chosen.filter((t) => t !== id) : [...chosen, id]) : [id])
  }

  async function go() {
    if (!option || !chosen.length) return
    const before = C.combatStore.get()
    const targets = chosen.map((id) => before.combatants.find((y) => y.id === id)).filter((y): y is C.Combatant => !!y)
    const result = resolve(
      option,
      targets.map((t) => targetOf(t, entityOf(t), monsterOf(t))),
      { mode, exhaustion: option.kind === 'attack' ? x.exhaustion : 0 },
    )
    const rolls = [...result.results.flatMap((r) => r.rolls), ...result.damageRolls]
    rollHistory.set([...rolls.reverse(), ...rollHistory.get()].slice(0, 40))
    let slot: Last['slot']
    if (tracksSlots && sp && entity) {
      await changeSlot(entity.id, sp.slot, 1)
      slot = { id: entity.id, level: sp.slot }
    }
    apply((c) => {
      let next = c
      for (const r of result.results) {
        if (r.outcome === 'healed') next = C.heal(next, r.targetId, r.amount)
        else if (r.amount > 0) next = C.damage(next, r.targetId, r.amount)
      }
      const me = next.combatants.find((y) => y.id === x.id)
      if (sp?.conc && me && !me.conditions.includes('Concentrating')) next = C.update(next, x.id, { conditions: [...me.conditions, 'Concentrating'] })
      return next
    })
    setLast({ result, before, slot })
  }

  function undo() {
    if (!last) return
    apply(() => last.before)
    if (last.slot) void changeSlot(last.slot.id, last.slot.level, -1)
    setLast(null)
  }

  function confirmHit(targetId: string, amount: number) {
    if (!last) return
    apply((c) => C.damage(c, targetId, amount))
    setLast({
      ...last,
      result: { ...last.result, results: last.result.results.map((r) => (r.targetId === targetId ? { ...r, outcome: 'hit', amount, ifHit: undefined } : r)) },
    })
  }

  const groups = GROUP_ORDER.flatMap((g) => [g, `✨ ${g}`]).filter((g) => options.some((o) => o.group === g))
  const describe = (o: AttackOption) =>
    [
      o.kind === 'attack' ? `${signed(o.bonus ?? 0)} to hit` : o.kind === 'save' ? `DC ${o.dc} ${o.ability?.slice(0, 3)}` : '',
      o.damage.map((d) => `${d.expr} ${d.type}`.trim()).join(' + '),
      o.count > 1 ? `×${o.count}` : '',
    ]
      .filter(Boolean)
      .join(', ')

  return (
    <div className="attack-panel">
      <h4>🎯 Attack or cast</h4>
      <label className="field-label" htmlFor={`atk-${x.id}`}>
        Action
      </label>
      <select
        id={`atk-${x.id}`}
        value={option.key}
        onChange={(ev) => {
          setKey(ev.target.value)
          setPicked(null)
          setModeOverride(null)
          setLast(null)
        }}
      >
        {groups.map((g) => (
          <optgroup key={g} label={g.startsWith('✨') ? `✨ Spells: ${groupLabel(g.slice(2)).toLowerCase()}` : groupLabel(g)}>
            {options
              .filter((o) => o.group === g)
              .map((o) => (
                <option key={o.key} value={o.key}>
                  {o.name} ({describe(o)})
                </option>
              ))}
          </optgroup>
        ))}
      </select>

      {tracksSlots && sp && slotLevels.length > 0 && (
        <>
          <label className="field-label" htmlFor={`slot-${x.id}`}>
            Spell slot
          </label>
          <select id={`slot-${x.id}`} value={sp.slot} onChange={(ev) => setSlots((s) => ({ ...s, [sp.id]: Number(ev.target.value) }))}>
            {slotLevels.map((l) => (
              <option key={l} value={l}>
                {ordinal(l)} level ({left(l)} of {max[l - 1]} left)
              </option>
            ))}
          </select>
        </>
      )}

      <span className="field-label">{multi ? 'Targets (tap all it hits)' : 'Target'}</span>
      <div className="target-chips" role="group" aria-label="Targets">
        {[...(option.kind === 'heal' ? [x] : []), ...others]
          .sort((a, b) => Number(a.player === x.player) - Number(b.player === x.player))
          .map((y) => (
            <button
              key={y.id}
              type="button"
              className={`target-chip${chosen.includes(y.id) ? ' on' : ''}${y.player !== x.player ? ' foe' : ''}${isOut(y) ? ' out' : ''}`}
              aria-pressed={chosen.includes(y.id)}
              onClick={() => toggle(y.id)}
            >
              {y.id === x.id ? 'Self' : y.name}
              <small>{y.ac !== null ? ` AC ${y.ac}` : ''}</small>
            </button>
          ))}
      </div>

      {option.kind === 'attack' && (
        <div className="mode-row" role="group" aria-label="Advantage">
          {(['normal', 'adv', 'dis'] as const).map((m) => (
            <button key={m} type="button" className={`seg${mode === m ? ' on' : ''}`} aria-pressed={mode === m} onClick={() => setModeOverride(m)}>
              {m === 'normal' ? 'Normal' : m === 'adv' ? 'Advantage' : 'Disadvantage'}
            </button>
          ))}
        </div>
      )}
      {option.kind === 'attack' && suggestion.why && !modeOverride && <p className="hint">{suggestion.why}</p>}

      <button type="button" className="btn full" disabled={!chosen.length || noSlot} onClick={() => void go()}>
        {noSlot && sp ? `No ${ordinal(sp.slot)}-level slots left` : `${VERB[option.kind]}${chosen.length ? '' : ': pick a target'}`}
      </button>
      {noSlot && <p className="hint">Pick another slot level, or take a long rest to get them back.</p>}

      {last && <AttackOutcome last={last} combat={combat} onUndo={undo} onHit={confirmHit} />}
    </div>
  )
}

function AttackOutcome({ last, combat, onUndo, onHit }: { last: Last; combat: C.Combat; onUndo: () => void; onHit: (id: string, amount: number) => void }) {
  const { option, results, damageRolls } = last.result
  const label: Record<string, string> = {
    hit: 'Hit!', crit: 'Critical hit!', miss: 'Miss', saved: 'Saved', failed: 'Failed the save', auto: 'Hit', healed: 'Healed', unknown: 'No AC: did it hit?',
  }
  return (
    <div className="attack-outcome" aria-live="polite">
      <p className="outcome-title">
        <strong>{option.name}</strong>
        {option.spell && option.spell.level > 0 ? <span className="muted"> · {ordinal(option.spell.slot)}-level slot used</span> : null}
      </p>
      <ul>
        {results.map((r) => {
          const y = combat.combatants.find((z) => z.id === r.targetId)
          const d20 = r.rolls.map((roll) => roll.total).join(', ')
          const vs = option.kind === 'attack' ? (y?.ac != null ? ` vs AC ${y.ac}` : '') : option.kind === 'save' ? ` vs DC ${option.dc}` : ''
          return (
            <li key={r.targetId} className={`outcome ${r.outcome}`}>
              <span className="who">{r.name}</span>
              {d20 && (
                <span className="muted">
                  {' '}
                  🎲 {d20}
                  {vs}
                </span>
              )}{' '}
              <strong className="verdict">{label[r.outcome]}</strong>
              {r.amount > 0 && (
                <span>
                  {' '}
                  {r.outcome === 'healed' ? `+${r.amount} HP` : `${r.amount} damage`}
                </span>
              )}
              {r.notes.length > 0 && <span className="muted"> ({r.notes.join('; ')})</span>}
              {y && y.hp !== null && (
                <span className="muted">
                  {' '}
                  → {y.hp}/{y.maxHp ?? '?'}
                  {C.isOut(y) ? ' 💀' : y.hp === 0 ? ' down' : ''}
                </span>
              )}
              {r.outcome === 'unknown' && r.ifHit !== undefined && (
                <button type="button" className="btn small" onClick={() => onHit(r.targetId, r.ifHit!)}>
                  It hit: {r.ifHit} damage
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {damageRolls.length > 0 && (
        <p className="hint">
          {option.kind === 'heal' ? 'Healing' : 'Damage'}: {damageRolls.map((d) => `${d.expr} = ${d.total}`).join('; ')}
        </p>
      )}
      <button type="button" className="btn small secondary" onClick={onUndo}>
        ↩ Undo
      </button>
    </div>
  )
}
