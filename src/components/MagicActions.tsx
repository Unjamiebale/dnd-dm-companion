import { abilityMod, level, signed, spellcasting } from '../data/character'
import type { Entity } from '../data/types'
import { href } from '../router'
import { useSrd } from '../srd/srd'
import { rollD20 } from '../tools/party'
import { type SpellAction, spellAction } from '../tools/spellActions'
import { findSpells } from '../tools/spells'
import { RollText } from './RollText'

const ORDER = ['Action', 'Bonus action', 'Reaction'] as const
const levelTag = (n: number) => (n === 0 ? 'cantrip' : `${n}${['st', 'nd', 'rd'][n - 1] ?? 'th'}`)

/** The spells in a character's Spells box, as things they can do: attack or save, and damage or healing, ready to roll. */
export function MagicActions({ e }: { e: Entity }) {
  const text = typeof e.fields.spells === 'string' ? e.fields.spells : ''
  const srd = useSrd(text.trim() ? 'spells' : null)
  if (!text.trim()) return null
  if (!srd.data) return <p className="muted">Loading spells…</p>
  const ids = [...new Set(findSpells(text, srd.data).flatMap((p) => ('id' in p ? [p.id] : [])))]
  const spells = ids.map((id) => srd.data!.find((s) => s.id === id)!).filter(Boolean)
  if (!spells.length) return <p className="muted">✨ Spells show here as actions once their names in the Spells box match SRD spells.</p>
  const sc = spellcasting(e)
  const caster = sc ? { level: level(e), dc: sc.dc, attack: sc.attack, mod: abilityMod(e, sc.ability) } : { level: level(e), dc: 0, attack: 0, mod: 0 }
  const acts = spells.map((s) => spellAction(s, caster)).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name))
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
