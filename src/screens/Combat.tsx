import { useState } from 'react'
import { TopBar } from '../components/TopBar'
import * as C from '../tools/combat'
import { d20Expr } from '../tools/dice'
import { rollDice } from '../tools/rolls'
import { href } from '../router'
import { syncCharacters } from '../tools/party'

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

export function Combat() {
  const combat = store.use()
  const [openId, setOpenId] = useState<string | null>(null)
  const order = C.ordered(combat)
  const started = combat.activeId !== null
  const unrolled = combat.combatants.filter((x) => x.init === null).length
  const hasMonsters = combat.combatants.some((x) => !x.player)

  return (
    <>
      <TopBar
        title={started ? `Round ${combat.round}` : 'Combat'}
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
        ) : (
          <>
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
                        {(x.conditions.length > 0 || x.exhaustion > 0 || x.note) && (
                          <span className="chips small">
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
              </div>
            )}

            <section className="danger-zone">
              {(started || hasMonsters) && (
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => confirm('End this fight? Monsters are removed; players stay for next time.') && (apply(C.end), setOpenId(null))}
                >
                  End combat (keep players)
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

