import { useState } from 'react'
import { abilityMod, level, signed, spellcasting } from '../data/character'
import type { Entity } from '../data/types'
import { href } from '../router'
import { useSrd } from '../srd/srd'
import { changeSlot, rollD20 } from '../tools/party'
import { hasSlots, isPactMagic, slotMax, slotsUsed } from '../tools/slots'
import { type SpellAction, spellAction } from '../tools/spellActions'
import { findSpells } from '../tools/spells'
import { RollText } from './RollText'

const ORDER = ['Action', 'Bonus action', 'Reaction'] as const
const levelTag = (n: number) => (n === 0 ? 'cantrip' : `${n}${['st', 'nd', 'rd'][n - 1] ?? 'th'}`)

/** The spells in a character's Spells box, as things they can do: attack or save, and damage or healing, ready to roll. */
/** Spell slots by level as pips: tap an empty one to use a slot, a used one to get it back. */
export function SlotTracker({ e }: { e: Entity }) {
  if (!hasSlots(e)) return null
  const max = slotMax(e)
  const used = slotsUsed(e)
  return (
    <div className="slot-tracker">
      {max.map((n, i) =>
        n > 0 ? (
          <div key={i} className="slot-row">
            <span className="slot-level">{levelTag(i + 1)}</span>
            <span className="slot-pips">
              {Array.from({ length: n }, (_, j) => {
                const spent = j >= n - used[i]
                return (
                  <button
                    key={j}
                    type="button"
                    className={`slot-pip${spent ? ' spent' : ''}`}
                    aria-label={`${levelTag(i + 1)}-level slot ${j + 1}: ${spent ? 'used, tap to get it back' : 'ready, tap to use'}`}
                    onClick={() => void changeSlot(e.id, i + 1, spent ? -1 : 1)}
                  />
                )
              })}
            </span>
            <span className="muted slot-left">{n - used[i]} left</span>
          </div>
        ) : null,
      )}
      {isPactMagic(e) && <p className="hint">Pact Magic: these come back on a Short Rest too.</p>}
    </div>
  )
}

export function MagicActions({ e }: { e: Entity }) {
  const text = typeof e.fields.spells === 'string' ? e.fields.spells : ''
  const srd = useSrd(text.trim() ? 'spells' : null)
  const [castAt, setCastAt] = useState<Record<string, number>>({})
  if (!text.trim()) return null
  if (!srd.data) return <p className="muted">Loading spells…</p>
  const ids = [...new Set(findSpells(text, srd.data).flatMap((p) => ('id' in p ? [p.id] : [])))]
  const spells = ids.map((id) => srd.data!.find((s) => s.id === id)!).filter(Boolean)
  if (!spells.length) return <p className="muted">✨ Spells show here as actions once their names in the Spells box match SRD spells.</p>
  const sc = spellcasting(e)
  const caster = sc ? { level: level(e), dc: sc.dc, attack: sc.attack, mod: abilityMod(e, sc.ability) } : { level: level(e), dc: 0, attack: 0, mod: 0 }
  const tracked = hasSlots(e)
  const max = slotMax(e)
  const used = slotsUsed(e)
  const left = (l: number) => max[l - 1] - used[l - 1]
  /** Slot levels a spell can be cast with: its own and up, where the character has slots (or any, if not tracked). */
  const levelsFor = (lv: number) => Array.from({ length: 10 - lv }, (_, i) => lv + i).filter((l) => !tracked || max[l - 1] > 0)
  const acts = spells
    .map((s) => {
      const opts = s.level ? levelsFor(s.level) : []
      const at = castAt[s.id] ?? (tracked ? (opts.find((l) => left(l) > 0) ?? opts[0]) : s.level)
      return spellAction(s, caster, at ?? s.level)
    })
    .sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
  const slow = acts.filter((a) => a.time === 'Other')

  const row = (a: SpellAction) => {
    const bonus = sc && /^[+-]\d+$/.test(a.hit) ? Number(a.hit) : null
    return (
      <li key={a.id}>
        <span className="action-name">
          <a href={href({ name: 'refItem', section: 'spells', id: a.id })}>{a.name}</a> <small className="muted">{levelTag(a.level)}</small>
          {a.conc && (
            <small className="conc-tag" title="Concentration">
              {' '}
              C
            </small>
          )}
        </span>
        <span className="action-rolls">
          {bonus !== null ? (
            <button type="button" className="rollable" onClick={() => rollD20(e, bonus, `${a.name} (spell attack)`)}>
              {signed(bonus)} to hit
            </button>
          ) : (
            sc && a.hit && <span className="muted">{a.hit}</span>
          )}
          {a.damage && <RollText text={a.damage} label={a.name} />}
        </span>
        {a.notes && <span className="action-notes muted">{a.notes}</span>}
        {a.level > 0 && (a.higher || tracked) && (
          <span className="cast-row">
            {a.higher && levelsFor(a.level).length > 1 && (
              <select aria-label={`Cast ${a.name} at level`} value={a.slot} onChange={(ev) => setCastAt((m) => ({ ...m, [a.id]: Number(ev.target.value) }))}>
                {levelsFor(a.level).map((l) => (
                  <option key={l} value={l}>
                    at {levelTag(l)}
                    {tracked ? ` (${left(l)} left)` : ''}
                  </option>
                ))}
              </select>
            )}
            {tracked && (
              <button type="button" className="btn small secondary" disabled={left(a.slot) <= 0} onClick={() => void changeSlot(e.id, a.slot, 1)}>
                {left(a.slot) > 0 ? `Cast (uses a ${levelTag(a.slot)} slot)` : `No ${levelTag(a.slot)} slots left`}
              </button>
            )}
          </span>
        )}
        {a.level > 0 && a.higher && a.slot > a.level && <span className="action-notes muted">Higher level: {a.higher}</span>}
      </li>
    )
  }

  return (
    <div className="magic-actions">
      <h4>
        ✨ Magic
        {sc && (
          <span className="muted">
            {' '}
            · save DC {sc.dc} · attack {signed(sc.attack)}
          </span>
        )}
      </h4>
      {!sc && <p className="hint">Set a spellcasting ability on the sheet to see spell attacks and save DCs.</p>}
      <SlotTracker e={e} />
      {ORDER.map((t) => {
        const l = acts.filter((a) => a.time === t)
        return l.length ? (
          <div key={t}>
            {acts.some((a) => a.time !== t && a.time !== 'Other') && <h5>{t === 'Action' ? 'Actions' : `${t}s`}</h5>}
            <ul className="action-list">{l.map(row)}</ul>
          </div>
        ) : null
      })}
      {slow.length > 0 && (
        <p className="muted out-of-combat">
          Out of combat:{' '}
          {slow.map((a, i) => (
            <span key={a.id}>
              {i > 0 && ', '}
              <a href={href({ name: 'refItem', section: 'spells', id: a.id })}>{a.name}</a> ({a.cast})
            </span>
          ))}
        </p>
      )}
    </div>
  )
}
