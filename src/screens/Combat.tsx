import { useState } from 'react'
import { TopBar } from '../components/TopBar'
import * as C from '../tools/combat'
import { d20Expr } from '../tools/dice'
import { rollDice } from '../tools/rolls'
import { href } from '../router'
import { syncCharacters } from '../tools/party'
import { finishCombat } from '../tools/combatActions'
import { CombatantActions, ConcentrationCheck, DeathSaves } from '../components/CombatantActions'
import { AttackPanel } from '../components/AttackPanel'

const store = C.combatStore
/** Change the fight, and keep player characters' sheets in step with it. */
const apply = (fn: (c: C.Combat) => C.Combat) => {
  store.set(fn(store.get()))
  syncCharacters(store.get()).catch(() => {})
}

function hpText(x: C.Combatant) {
  if (x.hp === null) return '—'
  return `${x.hp}${x.maxHp !== null ? `/${x.maxHp}` : ''}${x.temp ? ` +${x.temp}` : ''}`
}

function statLink(x: C.Combatant): string | null {
  if (x.pc) return href({ name: 'entity', cid: x.pc.campaignId, kind: 'character', id: x.pc.id })
  if (x.srdId) return href({ name: 'refItem', section: 'monsters', id: x.srdId })
  if (x.monster) return href({ name: 'entity', cid: x.monster.campaignId, kind: 'monster', id: x.monster.id })
  return null
}

function NumberField({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="mini-field">
      <span>{label}</span>
      <input
        type="number"
        inputMode="numeric"
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : Math.trunc(Number(e.target.value)))}
      />
    </label>
  )
}

function Details({ x }: { x: C.Combatant }) {
  const [amount, setAmount] = useState('')
  const n = Math.max(0, Math.trunc(Number(amount)) || 0)
  const set = (patch: Partial<C.Combatant>) => apply((c) => C.update(c, x.id, patch))
  const hpAction = (fn: typeof C.damage) => {
    if (!n) return
    apply((c) => fn(c, x.id, n))
    setAmount('')
  }
  const link = statLink(x)

  return (
    <div className="combatant-details">
      <div className="hp-adjust">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Amount"
          aria-label={`HP amount for ${x.name}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <button type="button" className="btn danger" disabled={!n} onClick={() => hpAction(C.damage)}>
          Damage
        </button>
        <button type="button" className="btn heal" disabled={!n || x.hp === null} onClick={() => hpAction(C.heal)}>
          Heal
        </button>
        <button type="button" className="btn secondary" disabled={!n} onClick={() => hpAction(C.setTemp)}>
          Temp
        </button>
      </div>

      <ConcentrationCheck x={x} apply={apply} />
      <DeathSaves x={x} apply={apply} />
      <CombatantActions x={x} />

      <div className="mini-fields">
        <NumberField label="HP" value={x.hp} onChange={(hp) => set({ hp })} />
        <NumberField label="Max HP" value={x.maxHp} onChange={(maxHp) => set({ maxHp })} />
        <NumberField label="AC" value={x.ac} onChange={(ac) => set({ ac })} />
        <NumberField label="Init" value={x.init} onChange={(init) => set({ init })} />
      </div>

      <div className="field-label">Conditions</div>
      <div className="condition-grid">
        {C.CONDITIONS.map((name) => {
          const on = x.conditions.includes(name)
          return (
            <button
              key={name}
              type="button"
              className={on ? 'cond on' : 'cond'}
              aria-pressed={on}
              onClick={() => set({ conditions: on ? x.conditions.filter((y) => y !== name) : [...x.conditions, name] })}
            >
              {name}
            </button>
          )
        })}
      </div>
      <div className="exhaustion">
        <span className="field-label">Exhaustion</span>
        <button type="button" className="icon-btn" aria-label="Less exhaustion" disabled={x.exhaustion <= 0} onClick={() => set({ exhaustion: x.exhaustion - 1 })}>
          −
        </button>
        <output>{x.exhaustion}</output>
        <button type="button" className="icon-btn" aria-label="More exhaustion" disabled={x.exhaustion >= 6} onClick={() => set({ exhaustion: x.exhaustion + 1 })}>
          +
        </button>
        {x.exhaustion > 0 && <span className="hint">−{x.exhaustion * 2} to d20 tests</span>}
      </div>

      <label className="mini-field wide">
        <span>Note</span>
        <input value={x.note} onChange={(e) => set({ note: e.target.value })} placeholder="e.g. hiding behind the cart" />
      </label>

      <div className="detail-actions">
        <button type="button" className="btn secondary small" onClick={() => rollDice(d20Expr(x.initMod), { label: `${x.name}: initiative`, showToast: true })}>
          🎲 d20{x.initMod ? (x.initMod > 0 ? `+${x.initMod}` : x.initMod) : ''}
        </button>
        {link && (
          <a className="btn secondary small" href={link}>
            {x.pc ? 'Character sheet' : 'Stat block'}
          </a>
        )}
        <button
          type="button"
          className="btn danger small"
          onClick={() => confirm(`Remove ${x.name} from the fight?`) && apply((c) => C.remove(c, x.id))}
        >
          Remove
        </button>
      </div>
    </div>
  )
}

/** Whoever's turn it is, with what they can do. */
function TurnCard({ x, combat, onOpen }: { x: C.Combatant; combat: C.Combat; onOpen: () => void }) {
  return (
    <section className="card turn-card" aria-label={`${x.name}'s turn`}>
      <div className="turn-head">
        <h2>
          🎯 {x.name}
          <span className="muted">’s turn</span>
        </h2>
        <span className="stats">
          <span className="hp">{hpText(x)}</span>
          {x.ac !== null && <span className="ac">AC {x.ac}</span>}
        </span>
      </div>
      {(x.conditions.length > 0 || x.exhaustion > 0) && (
        <span className="chips small">
          {x.conditions.map((c) => (
            <span key={c} className="chip">
              {c}
            </span>
          ))}
          {x.exhaustion > 0 && <span className="chip">Exhaustion {x.exhaustion}</span>}
        </span>
      )}
      <ConcentrationCheck x={x} apply={apply} />
      <DeathSaves x={x} apply={apply} />
      {!(x.player && x.hp === 0) && <AttackPanel x={x} apply={apply} combat={combat} />}
      <details className="all-actions">
        <summary>📜 All actions{x.pc ? ' and spells' : ''}</summary>
        <CombatantActions x={x} />
      </details>
      <button type="button" className="link-btn" onClick={onOpen}>
        HP, conditions and more ›
      </button>
    </section>
  )
}

/** The fight's result before it ends: what was beaten and the XP it was worth. */
function Summary({ combat, onBack }: { combat: C.Combat; onBack: () => void }) {
  const sum = C.summary(combat)
  const counts = new Map<string, { n: number; xp: number }>()
  for (const d of sum.defeated) {
    const name = d.name.replace(/ \d+$/, '')
    const was = counts.get(name) ?? { n: 0, xp: 0 }
    counts.set(name, { n: was.n + 1, xp: was.xp + d.xp })
  }
  const standing = combat.combatants.filter((x) => !x.player && !(x.hp !== null && x.hp <= 0))
  const fallen = combat.combatants.filter((x) => x.player && (x.dead || x.hp === 0))
  return (
    <section className="card fight-summary">
      <h2>🏁 End of the fight</h2>
      <p>
        {sum.rounds > 0 ? `${sum.rounds} round${sum.rounds === 1 ? '' : 's'}. ` : ''}
        {sum.defeated.length ? `${sum.defeated.length} foe${sum.defeated.length === 1 ? '' : 's'} defeated.` : 'No foes defeated.'}
      </p>
      {counts.size > 0 && (
        <ul className="links">
          {[...counts].map(([name, v]) => (
            <li key={name}>
              {v.n > 1 ? `${v.n} × ` : ''}
              {name}
              {v.xp > 0 && <span className="muted"> · {v.xp.toLocaleString()} XP</span>}
            </li>
          ))}
        </ul>
      )}
      {sum.totalXp > 0 && (
        <p className="xp-line">
          <strong>{sum.totalXp.toLocaleString()} XP</strong>
          {sum.players.length > 0 && (
            <>
              {' '}
              · <strong>{sum.each.toLocaleString()} XP each</strong> for {sum.players.length} player{sum.players.length === 1 ? '' : 's'}
            </>
          )}
        </p>
      )}
      {standing.length > 0 && <p className="muted">Still standing (they leave the tracker too): {standing.map((x) => x.name).join(', ')}.</p>}
      {fallen.length > 0 && (
        <p className="notice error">
          {fallen.map((x) => `${x.name} ${x.dead ? 'died' : 'is at 0 HP and stays Unconscious until healed'}`).join('; ')}.
        </p>
      )}
      <p className="hint">Monsters leave the tracker and the battle map. Players stay, with their HP saved to their sheets.</p>
      <div className="actions">
        <button type="button" className="btn" onClick={() => void finishCombat().then(onBack)}>
          Finish the fight
        </button>
        <button type="button" className="btn secondary" onClick={onBack}>
          Back to the fight
        </button>
      </div>
      <a className="btn secondary small full" href={href({ name: 'gen', section: 'loot' })}>
        💰 Roll loot
      </a>
    </section>
  )
}

export function Combat() {
  const combat = store.use()
  const [openId, setOpenId] = useState<string | null>(null)
  const [ending, setEnding] = useState(false)
  const order = C.ordered(combat)
  const active = combat.combatants.find((x) => x.id === combat.activeId)
  const started = combat.activeId !== null
  const won = started && C.allFoesDown(combat)
  const unrolled = combat.combatants.filter((x) => x.init === null).length
  const hasMonsters = combat.combatants.some((x) => !x.player)

  return (
    <>
      <TopBar
        title={ending ? 'Fight over' : started ? `Round ${combat.round}` : 'Combat'}
        action={
          <a className="link-btn" href={href({ name: 'combatAdd' })}>
            + Add
          </a>
        }
      />
      <main className="page combat">
        {order.length === 0 ? (
          <div className="empty">
            <p className="big-icon">⚔️</p>
            <p>No one in the fight yet. Add players, SRD monsters, or a whole encounter from a campaign.</p>
            <a className="btn" href={href({ name: 'combatAdd' })}>
              Add combatants
            </a>
          </div>
        ) : ending ? (
          <Summary combat={combat} onBack={() => (setEnding(false), setOpenId(null))} />
        ) : (
          <>
            {won && (
              <div className="victory">
                <span>🏆 Every foe is down!</span>
                <button type="button" className="btn small" onClick={() => setEnding(true)}>
                  End the fight
                </button>
              </div>
            )}
            {started && active && <TurnCard key={active.id} x={active} combat={combat} onOpen={() => setOpenId(active.id)} />}
            {!started && (
              <div className="combat-setup">
                {hasMonsters && (
                  <button type="button" className="btn secondary" onClick={() => apply((c) => C.rollInitiative(c, 'monsters'))}>
                    🎲 Roll monster initiative
                  </button>
                )}
                {unrolled > 0 && <p className="hint">{unrolled} still need initiative: tap them to type it in.</p>}
                <button type="button" className="btn" onClick={() => apply(C.start)}>
                  Start combat
                </button>
              </div>
            )}

            <ol className="combatants">
              {order.map((x) => {
                const active = x.id === combat.activeId
                const open = x.id === openId
                const state = C.hpState(x)
                return (
                  <li key={x.id} className={`combatant ${state}${active ? ' active' : ''}${x.player ? ' player' : ''}`}>
                    <button type="button" className="combatant-row" aria-expanded={open} onClick={() => setOpenId(open ? null : x.id)}>
                      <span className="init">{x.init ?? '–'}</span>
                      <span className="combatant-main">
                        <span className="combatant-name">
                          {active && <span className="turn-marker" aria-label="Current turn">▸ </span>}
                          {x.name}
                        </span>
                        {(x.conditions.length > 0 || x.exhaustion > 0 || x.note || x.hp === 0 || x.concentrationDc) && (
                          <span className="chips small">
                            {x.player && x.hp === 0 && (
                              <span className={`chip ${x.dead ? 'dead' : x.stable ? 'stable' : 'dying'}`}>
                                {x.dead ? '💀 Dead' : x.stable ? 'Stable' : `Dying ✓${x.deathSaves?.ok ?? 0} ✗${x.deathSaves?.fail ?? 0}`}
                              </span>
                            )}
                            {x.concentrationDc ? <span className="chip conc">🧠 Con save DC {x.concentrationDc}</span> : null}
                            {x.conditions.map((c) => (
                              <span key={c} className="chip">
                                {c}
                              </span>
                            ))}
                            {x.exhaustion > 0 && <span className="chip">Exhaustion {x.exhaustion}</span>}
                            {x.note && <span className="note">{x.note}</span>}
                          </span>
                        )}
                      </span>
                      <span className="stats">
                        <span className="hp" aria-label="Hit points">
                          {state === 'down' ? '💀 ' : ''}
                          {hpText(x)}
                        </span>
                        {x.ac !== null && <span className="ac">AC {x.ac}</span>}
                      </span>
                    </button>
                    {open && <Details x={x} />}
                  </li>
                )
              })}
            </ol>

            {started && (
              <div className="turn-bar">
                <button type="button" className="btn secondary" disabled={combat.round <= 1 && order[0]?.id === combat.activeId} onClick={() => apply((c) => C.step(c, -1))}>
                  ‹ Back
                </button>
                <button type="button" className="btn" onClick={() => apply((c) => C.step(c, 1))}>
                  Next turn ›
                </button>
                <button type="button" className="btn secondary" onClick={() => setEnding(true)}>
                  🏁 End
                </button>
              </div>
            )}

            <section className="danger-zone">
              {(started || hasMonsters) && (
                <button type="button" className="btn secondary" onClick={() => setEnding(true)}>
                  🏁 End the fight (see XP)
                </button>
              )}
              <button
                type="button"
                className="btn danger"
                onClick={() => confirm('Remove everyone from the tracker?') && (store.set(C.EMPTY_COMBAT), setOpenId(null))}
              >
                Clear everyone
              </button>
            </section>
          </>
        )}
      </main>
    </>
  )
}

