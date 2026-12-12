import { useState } from 'react'
import { HpBar, HpControls } from '../components/HpControls'
import {
  ABILITY_NAMES,
  COIN_KINDS,
  actions,
  SKILLS,
  abilityMod,
  coins,
  conditions,
  exhaustion,
  initiativeBonus,
  inventory,
  isSaveProficient,
  level,
  longRestFields,
  passive,
  proficiencyBonus,
  saveBonus,
  scores,
  signed,
  skillBonus,
  skillTraining,
  spellcasting,
  totalGp,
} from '../data/character'
import { CHARACTER_CONDITIONS } from '../data/schema'
import { ACTION_TIMES, type Entity } from '../data/types'
import { RollText } from '../components/RollText'
import { MagicActions } from '../components/MagicActions'
import { ShortRest } from '../components/ShortRest'
import { hitDiceText } from '../tools/rest'
import { addToCombat } from '../tools/combatActions'
import { characterToCombatant, inCombat, rollD20, saveCharacter } from '../tools/party'
import { combatStore } from '../tools/combat'
import { href } from '../router'
import { useSrd } from '../srd/srd'
import { showSpellsFor } from '../tools/refFilters'
import { findSpells, spellClasses } from '../tools/spells'

/** The character's actions and attacks, with the to-hit and damage ready to roll. */
function ActionsCard({ e }: { e: Entity }) {
  const list = actions(e).filter((a) => a.name.trim())
  const hasSpells = str(e, 'spells') !== ''
  if (!list.length && !hasSpells) return null
  const groups = ACTION_TIMES.map((t) => [t, list.filter((a) => a.time === t)] as const).filter(([, l]) => l.length)
  return (
    <section className="card actions-card">
      <h3>Actions &amp; attacks</h3>
      {groups.map(([time, l]) => (
        <div key={time}>
          {groups.length > 1 && <h4>{time === 'Other' ? 'Other' : `${time}s`}</h4>}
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
      ))}
      <MagicActions e={e} />
    </section>
  )
}

/** The Spells box, with each spell linked to its page and a button for the class's whole spell list. */
function SpellsField({ e }: { e: Entity }) {
  const text = str(e, 'spells')
  const classes = spellClasses(str(e, 'class'))
  const srd = useSrd(text ? 'spells' : null)
  if (!text && !classes.length && !spellcasting(e)) return null
  const parts = findSpells(text, srd.data ?? [])
  return (
    <div className="view-field spells-field">
      <div className="field-label">Spells</div>
      {text && (
        <div className="view-value prose">
          {parts.map((p, i) =>
            'id' in p ? (
              <a key={i} href={href({ name: 'refItem', section: 'spells', id: p.id })}>
                {p.text}
              </a>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
        </div>
      )}
      <div className="btn-row spell-lists">
        {classes.length ? (
          classes.map((c) => (
            <a key={c} className="btn small secondary" href={href({ name: 'ref', section: 'spells' })} onClick={() => showSpellsFor(c, e.id)}>
              📚 {c} spells
            </a>
          ))
        ) : (
          <a className="btn small secondary" href={href({ name: 'ref', section: 'spells' })} onClick={() => showSpellsFor('', e.id)}>
            📚 Spell list
          </a>
        )}
      </div>
    </div>
  )
}

const str = (e: Entity, k: string) => (typeof e.fields[k] === 'string' ? (e.fields[k] as string).trim() : '')

function Bonus({ e, bonus, what, mark }: { e: Entity; bonus: number; what: string; mark?: string }) {
  return (
    <button type="button" className="rollable" onClick={() => rollD20(e, bonus, what)}>
      {mark}
      {signed(bonus)}
    </button>
  )
}

export function CharacterSheet({ e }: { e: Entity }) {
  const lvl = level(e)
  const pb = proficiencyBonus(lvl)
  const ab = scores(e)
  const casting = spellcasting(e)
  const conds = conditions(e)
  const exh = exhaustion(e)
  const inv = inventory(e).filter((x) => x.name.trim())
  const purse = coins(e)
  const fighting = inCombat(combatStore.use()).has(e.id)
  const [resting, setResting] = useState(false)
  const [restNote, setRestNote] = useState('')
  const set = (fields: Entity['fields']) => saveCharacter(e, { ...e.fields, ...fields }).catch(() => {})
  const keys = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const

  return (
    <article className="sheet">
      {(str(e, 'background') || str(e, 'alignment')) && (
        <p className="muted">{[str(e, 'background') && `${str(e, 'background')} background`, str(e, 'alignment')].filter(Boolean).join(' · ')}</p>
      )}

      <div className="sheet-core">
        <div>
          <span>AC</span>
          <strong>{typeof e.fields.ac === 'number' ? e.fields.ac : '—'}</strong>
        </div>
        <div>
          <span>Initiative</span>
          <strong>
            <Bonus e={e} bonus={initiativeBonus(e)} what="initiative" />
          </strong>
        </div>
        <div>
          <span>Speed</span>
          <strong>{str(e, 'speed') || '—'}</strong>
        </div>
        <div>
          <span>Prof.</span>
          <strong>{signed(pb)}</strong>
        </div>
      </div>

      <section className="card">
        <h3>Hit points</h3>
        <HpBar e={e} />
        {hitDiceText(e) && <p className="hint">{hitDiceText(e)}</p>}
        <HpControls e={e} />
        <div className="actions">
          <button type="button" className="btn secondary small" aria-expanded={resting} onClick={() => setResting(!resting)}>
            ☕ Short rest
          </button>
          <button type="button" className="btn secondary small" onClick={() => confirm(`Long rest for ${e.name}? HP, spell slots and Hit Dice back, and one level of Exhaustion removed.`) && set(longRestFields(e))}>
            🌙 Long rest
          </button>
          <button type="button" className="btn secondary small" disabled={fighting} onClick={() => addToCombat([characterToCombatant(e)])}>
            {fighting ? '⚔️ In the fight' : '⚔️ Add to combat'}
          </button>
        </div>
        {resting && (
          <ShortRest
            ids={[e.id]}
            onDone={(m) => {
              setResting(false)
              setRestNote(m)
            }}
          />
        )}
        {restNote && !resting && <p className="notice ok">{restNote}</p>}
      </section>

      <section className="card">
        <h3>Status</h3>
        <label className="field check">
          <input type="checkbox" checked={e.fields.inspiration === true} onChange={(ev) => set({ inspiration: ev.target.checked })} />
          <span>⭐ Heroic Inspiration</span>
        </label>
        <div className="condition-grid">
          {CHARACTER_CONDITIONS.map((c) => {
            const on = conds.includes(c)
            return (
              <button
                key={c}
                type="button"
                className={on ? 'cond on' : 'cond'}
                aria-pressed={on}
                onClick={() => set({ conditions: on ? conds.filter((x) => x !== c) : [...conds, c] })}
              >
                {c}
              </button>
            )
          })}
        </div>
        <div className="exhaustion">
          <span className="field-label">Exhaustion</span>
          <button type="button" className="icon-btn" aria-label="Less exhaustion" disabled={exh <= 0} onClick={() => set({ exhaustion: exh - 1 })}>
            −
          </button>
          <output>{exh}</output>
          <button type="button" className="icon-btn" aria-label="More exhaustion" disabled={exh >= 6} onClick={() => set({ exhaustion: exh + 1 })}>
            +
          </button>
          {exh > 0 && <span className="hint">−{exh * 2} to d20 tests, −{exh * 5} ft. speed</span>}
        </div>
      </section>

      <section className="card">
        <h3>Abilities &amp; saves</h3>
        <div className="sheet-abilities">
          {ABILITY_NAMES.map((a, i) => (
            <div key={a} className="sheet-ability">
              <span className="ab-left">
                <span className="ab-name">{a.slice(0, 3).toUpperCase()}</span>
                <span className="ab-score">{ab[keys[i]]}</span>
              </span>
              <span>
                Check <Bonus e={e} bonus={abilityMod(e, a)} what={`${a} check`} />
              </span>
              <span className={isSaveProficient(e, a) ? 'prof' : ''}>
                Save <Bonus e={e} bonus={saveBonus(e, a)} what={`${a} save`} mark={isSaveProficient(e, a) ? '● ' : ''} />
              </span>
            </div>
          ))}
        </div>
        {casting && (
          <p className="spell-line">
            Spellcasting ({casting.ability}): save DC <strong>{casting.dc}</strong>, attack{' '}
            <button type="button" className="rollable" onClick={() => rollD20(e, casting.attack, 'spell attack')}>
              {signed(casting.attack)}
            </button>
          </p>
        )}
      </section>

      <ActionsCard e={e} />

      <section className="card">
        <h3>Skills</h3>
        <ul className="skills">
          {SKILLS.map((s) => {
            const t = skillTraining(e, s.name)
            return (
              <li key={s.name} className={t ? 'prof' : ''}>
                <span>
                  {t === 2 ? '●● ' : t === 1 ? '● ' : ''}
                  {s.name} <small className="muted">{s.ability.slice(0, 3)}</small>
                </span>
                <Bonus e={e} bonus={skillBonus(e, s.name)} what={s.name} />
              </li>
            )
          })}
        </ul>
        <p className="hint">
          Passive Perception <strong>{passive(e, 'Perception')}</strong> · Insight <strong>{passive(e, 'Insight')}</strong> · Investigation{' '}
          <strong>{passive(e, 'Investigation')}</strong>
        </p>
      </section>

      <section className="card">
        <h3>Inventory</h3>
        {inv.length === 0 ? (
          <p className="muted">Nothing listed. Tap Edit to add items.</p>
        ) : (
          <ul className="inventory">
            {inventory(e).map((it, i) =>
              it.name.trim() ? (
                <li key={i}>
                  <span>
                    {it.name}
                    {it.note && <small className="muted"> — {it.note}</small>}
                  </span>
                  <span className="qty-stepper">
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`One less ${it.name}`}
                      disabled={it.qty <= 0}
                      onClick={() => set({ inventory: inventory(e).map((x, j) => (j === i ? { ...x, qty: x.qty - 1 } : x)) })}
                    >
                      −
                    </button>
                    <output>{it.qty}</output>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`One more ${it.name}`}
                      onClick={() => set({ inventory: inventory(e).map((x, j) => (j === i ? { ...x, qty: x.qty + 1 } : x)) })}
                    >
                      +
                    </button>
                  </span>
                </li>
              ) : null,
            )}
          </ul>
        )}
        <p className="coins-line">
          💰 {COIN_KINDS.filter((k) => purse[k]).map((k) => `${purse[k]} ${k}`).join(', ') || 'No coins'}
          {totalGp(purse) > 0 && <span className="muted"> (worth {Math.round(totalGp(purse) * 100) / 100} gp)</span>}
        </p>
      </section>

      {(
        [
          ['languages', 'Languages'],
          ['proficiencies', 'Armor, weapon & tool training'],
          ['features', 'Features & traits'],
          ['spells', 'Spells'],
          ['notes', 'Notes'],
        ] as const
      ).map(([k, label]) =>
        k === 'spells' ? (
          <SpellsField key={k} e={e} />
        ) : 
        str(e, k) ? (
          <div key={k} className="view-field">
            <div className="field-label">{label}</div>
            <div className="view-value prose">{str(e, k)}</div>
          </div>
        ) : null,
      )}
    </article>
  )
}
