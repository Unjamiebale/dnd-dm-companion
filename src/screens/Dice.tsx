import { type FormEvent, useState } from 'react'
import { Breakdown, CritBadge } from '../components/RollView'
import { TopBar } from '../components/TopBar'
import { type D20Mode, DiceError, type RollResult } from '../tools/dice'
import { persisted } from '../tools/persisted'
import { rollDice, rollHistory } from '../tools/rolls'

const DICE = [4, 6, 8, 10, 12, 20, 100]
const settings = persisted('dmc.diceSettings', { count: 1, mod: 0, mode: 'normal' as D20Mode })

function expression(sides: number, count: number, mod: number, mode: D20Mode): string {
  let dice = `${count}d${sides}`
  // Advantage/disadvantage only applies to a single d20.
  if (sides === 20 && count === 1 && mode !== 'normal') dice = mode === 'adv' ? '2d20kh1' : '2d20kl1'
  return mod === 0 ? dice : `${dice}${mod > 0 ? '+' : '-'}${Math.abs(mod)}`
}

function Stepper({ label, value, min, max, onChange, format = String }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  return (
    <div className="stepper">
      <span className="field-label">{label}</span>
      <div className="stepper-row">
        <button type="button" className="icon-btn" aria-label={`Less ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          −
        </button>
        <output>{format(value)}</output>
        <button type="button" className="icon-btn" aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
      </div>
    </div>
  )
}

export function Dice() {
  const s = settings.use()
  const history = rollHistory.use()
  const [custom, setCustom] = useState('')
  const [error, setError] = useState<string | null>(null)
  const last: RollResult | undefined = history[0]

  function doRoll(expr: string, label?: string) {
    setError(null)
    try {
      rollDice(expr, { label })
      return true
    } catch (err) {
      if (err instanceof DiceError) setError(err.message)
      else throw err
      return false
    }
  }

  function onCustom(e: FormEvent) {
    e.preventDefault()
    if (doRoll(custom)) setCustom('')
  }

  const set = (patch: Partial<typeof s>) => settings.set({ ...s, ...patch })

  return (
    <>
      <TopBar title="Dice" />
      <main className="page">
        <section className={`dice-result ${last?.crit ?? ''}`} aria-live="polite">
          {last ? (
            <>
              <div className="dice-total">{last.total}</div>
              <div className="muted">
                {last.label && <strong>{last.label} · </strong>}
                <Breakdown r={last} />
              </div>
              <CritBadge r={last} />
            </>
          ) : (
            <div className="muted">Tap a die to roll.</div>
          )}
        </section>

        <div className="dice-grid">
          {DICE.map((d) => (
            <button key={d} type="button" className="die" onClick={() => doRoll(expression(d, s.count, s.mod, s.mode))}>
              d{d}
            </button>
          ))}
        </div>

        <div className="dice-options">
          <Stepper label="Dice" value={s.count} min={1} max={20} onChange={(count) => set({ count })} />
          <Stepper label="Modifier" value={s.mod} min={-10} max={20} onChange={(mod) => set({ mod })} format={(v) => (v > 0 ? `+${v}` : String(v))} />
        </div>
        <div className="segmented" role="group" aria-label="d20 advantage">
          {(['dis', 'normal', 'adv'] as const).map((m) => (
            <button key={m} type="button" className={s.mode === m ? 'on' : ''} aria-pressed={s.mode === m} onClick={() => set({ mode: m })}>
              {m === 'adv' ? 'Advantage' : m === 'dis' ? 'Disadvantage' : 'Normal'}
            </button>
          ))}
        </div>
        <p className="hint center">Advantage and disadvantage apply to a single d20.</p>

        <form className="custom-roll" onSubmit={onCustom}>
          <input
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="Any roll, e.g. 2d6+3 or 4d6kh3"
            aria-label="Custom roll"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button className="btn" type="submit" disabled={!custom.trim()}>
            Roll
          </button>
        </form>
        {error && <p className="notice error">{error}</p>}

        {history.length > 1 && (
          <>
            <div className="section-head">
              <h2>History</h2>
              <button type="button" className="link-btn" onClick={() => rollHistory.set([])}>
                Clear
              </button>
            </div>
            <ul className="history">
              {history.slice(1).map((r, i) => (
                <li key={`${r.at}-${i}`}>
                  <button type="button" onClick={() => doRoll(r.expr, r.label)} title="Roll again">
                    <span className="history-total">{r.total}</span>
                    <span className="history-detail">
                      {r.label && <strong>{r.label} · </strong>}
                      <Breakdown r={r} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  )
}
