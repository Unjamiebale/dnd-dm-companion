import { actions, saveBonus, signed, spellcasting } from '../data/character'
import { useStore } from '../data/store'
import type { Abilities, Entity } from '../data/types'
import { href } from '../router'
import { type SrdMonster, findSrd, useLibrary } from '../srd/srd'
import * as C from '../tools/combat'
import { d20Expr } from '../tools/dice'
import { rollD20 } from '../tools/party'
import { rollDice } from '../tools/rolls'
import { RollText } from './RollText'

type Apply = (fn: (c: C.Combat) => C.Combat) => void

/** The campaign entry behind a combatant: the character, or the campaign monster. */
function useEntity(x: C.Combatant): Entity | undefined {
  const { entities } = useStore()
  const ref = x.pc ?? x.monster
  return ref ? entities.find((e) => e.id === ref.id) : undefined
}

/** The reference stat block behind a combatant added from the SRD or the library. */
function useMonster(x: C.Combatant): SrdMonster | undefined {
  const lib = useLibrary(x.srdId ? 'monsters' : null)
  return x.srdId && lib.data ? findSrd(lib.data, x.srdId) : undefined
}

const conMod = (score: unknown) => (typeof score === 'number' ? C.abilityModOf(score) : 0)

/** A d20 test for a combatant, with their Exhaustion taken off. */
function rollFor(x: C.Combatant, bonus: number, what: string) {
  const exh = x.exhaustion
  return rollDice(d20Expr(bonus - exh * 2), { label: `${x.name}: ${what}${exh ? ` (Exhaustion ${exh})` : ''}`, showToast: true })
}

/** Everything a combatant can do on their turn, ready to roll. */
export function CombatantActions({ x }: { x: C.Combatant }) {
  const e = useEntity(x)
  const m = useMonster(x)

  if (x.pc) {
    if (!e) return null
    const list = actions(e).filter((a) => a.name.trim())
    const sc = spellcasting(e)
    const edit = href({ name: 'entityEdit', cid: e.campaignId, kind: 'character', id: e.id })
    return (
      <div className="combat-actions">
        {list.length ? (
          ['Action', 'Bonus action', 'Reaction', 'Other'].map((time) => {
            const l = list.filter((a) => a.time === time)
            if (!l.length) return null
            return (
              <div key={time}>
                <h4>{time === 'Other' ? 'Other' : `${time}s`}</h4>
                <ul className="action-list">
                  {l.map((a, i) => {
                    const bonus = /^[+-]?\d+$/.test(a.hit.trim()) ? Number(a.hit) : null
                    return (
                      <li key={i}>
                        <span className="action-name">{a.name}</span>
                        <span className="action-rolls">
                          {bonus !== null ? (
                            <button type="button" className="rollable" onClick={() => rollD20(e, bonus, `${a.name} attack`)}>
                              {signed(bonus)} to hit
                            </button>
                          ) : (
                            a.hit && <span className="muted">{a.hit}</span>
                          )}
                          {a.damage && <RollText text={a.damage} label={a.name} />}
                        </span>
                        {a.notes && (
                          <span className="action-notes muted">
                            <RollText text={a.notes} label={a.name} />
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })
        ) : (
          <p className="muted">
            No actions on {e.name}’s sheet yet. <a href={edit}>Add their attacks</a>
          </p>
        )}
        {sc && (
          <p className="spell-line">
            Spells: save DC <strong>{sc.dc}</strong>, attack{' '}
            <button type="button" className="rollable" onClick={() => rollD20(e, sc.attack, 'spell attack')}>
              {signed(sc.attack)}
            </button>
          </p>
        )}
      </div>
    )
  }

  if (m) {
    const blocks: [string, typeof m.actions][] = [
      ['Actions', m.actions],
      ['Bonus actions', m.bonus],
      ['Reactions', m.reactions],
      ['Legendary actions', m.legendary],
    ]
    return (
      <div className="combat-actions">
        {blocks.map(([title, list]) =>
          list?.length ? (
            <div key={title}>
              <h4>{title}</h4>
              {list.map((b, i) => (
                <p key={i} className="monster-action">
                  <strong>{b.n}.</strong> <RollText text={b.d} label={`${x.name}: ${b.n}`} />
                </p>
              ))}
            </div>
          ) : null,
        )}
      </div>
    )
  }

  if (e && typeof e.fields.actions === 'string' && e.fields.actions.trim()) {
    return (
      <div className="combat-actions">
        <h4>Actions</h4>
        <p className="monster-action prose">
          <RollText text={e.fields.actions} label={x.name} />
        </p>
      </div>
    )
  }
  return null
}

/** A character at 0 HP: death saving throws, rolled by the rules. */
export function DeathSaves({ x, apply }: { x: C.Combatant; apply: Apply }) {
  if (!x.player || x.hp !== 0) return null
  const s = x.deathSaves ?? { ok: 0, fail: 0 }
  const marks = (n: number, cls: string) =>
    Array.from({ length: 3 }, (_, i) => (
      <span key={i} className={i < n ? `pip ${cls} on` : `pip ${cls}`} aria-hidden="true" />
    ))
  return (
    <div className={`death-saves${x.dead ? ' dead' : ''}`}>
      <div className="death-row">
        <span className="field-label">Death saves</span>
        <span className="pips" aria-label={`${s.ok} successes`}>
          ✓ {marks(s.ok, 'ok')}
        </span>
        <span className="pips" aria-label={`${s.fail} failures`}>
          ✗ {marks(s.fail, 'fail')}
        </span>
      </div>
      {x.dead ? (
        <p className="notice error">💀 {x.name} has died.</p>
      ) : x.stable ? (
        <p className="notice ok">{x.name} is stable: unconscious, but no longer rolling. Any healing wakes them.</p>
      ) : (
        <button
          type="button"
          className="btn small"
          onClick={() => {
            const r = rollFor(x, 0, 'death save')
            const natural = r.crit === 'hit' ? 20 : r.crit === 'miss' ? 1 : 0
            apply((c) => C.deathSave(c, x.id, r.total, natural))
          }}
        >
          🎲 Roll death save
        </button>
      )}
      {!x.dead && <p className="hint">10 or more succeeds; a 20 brings them back with 1 HP; a 1 is two failures. Damage while down is a failure.</p>}
    </div>
  )
}

/** Took damage while concentrating: roll the Constitution save, or dismiss it. */
export function ConcentrationCheck({ x, apply }: { x: C.Combatant; apply: Apply }) {
  const e = useEntity(x)
  const m = useMonster(x)
  if (!x.concentrationDc) return null
  const dc = x.concentrationDc
  let bonus = 0
  if (x.pc && e) bonus = saveBonus(e, 'Constitution')
  else if (m) {
    const listed = /Con\s*([+−-]\s*\d+)/i.exec(m.saves ?? '')
    bonus = listed ? Number(listed[1].replace('−', '-').replace(/\s/g, '')) : C.abilityModOf(m.ab[2])
  } else if (e) bonus = conMod((e.fields.abilities as Abilities | undefined)?.con)
  const clear = () => apply((c) => C.update(c, x.id, { concentrationDc: null }))
  return (
    <div className="concentration">
      <span>
        🧠 Concentration: Constitution save <strong>DC {dc}</strong>
      </span>
      <span className="btn-row">
        <button
          type="button"
          className="btn small"
          onClick={() => {
            const r = rollFor(x, bonus, `Concentration save (DC ${dc})`)
            const kept = r.total >= dc
            apply((c) => {
              const y = c.combatants.find((z) => z.id === x.id)
              return C.update(c, x.id, { concentrationDc: null, ...(kept || !y ? {} : { conditions: y.conditions.filter((k) => k !== 'Concentrating') }) })
            })
          }}
        >
          🎲 Roll {signed(bonus)}
        </button>
        <button type="button" className="btn small secondary" onClick={clear}>
          Dismiss
        </button>
      </span>
    </div>
  )
}
