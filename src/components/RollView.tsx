import type { RollResult } from '../tools/dice'
import { dismissToast, useToast } from '../tools/rolls'

/** "2d6 (3, 4) + 5", with dropped dice struck through. */
export function Breakdown({ r }: { r: RollResult }) {
  return (
    <span className="breakdown">
      {r.parts.map((p, i) => (
        <span key={i}>
          {i > 0 ? (p.sign < 0 ? ' − ' : ' + ') : p.sign < 0 ? '−' : ''}
          {p.rolls ? (
            <>
              {p.text} (
              {p.rolls.map((d, j) => (
                <span key={j}>
                  {j > 0 && ', '}
                  {d.kept ? d.value : <s>{d.value}</s>}
                </span>
              ))}
              )
            </>
          ) : (
            p.text
          )}
        </span>
      ))}
    </span>
  )
}

export function CritBadge({ r }: { r: RollResult }) {
  if (!r.crit) return null
  return <span className={`crit ${r.crit}`}>{r.crit === 'hit' ? 'Natural 20!' : 'Natural 1'}</span>
}

/** Pop-up showing the last roll made from a stat block, spell or combat screen. */
export function RollToast() {
  const r = useToast()
  if (!r) return null
  return (
    <button type="button" className="toast" onClick={dismissToast} aria-live="polite">
      <span className="toast-main">
        {r.label && <span className="toast-label">{r.label}</span>}
        <Breakdown r={r} />
        <CritBadge r={r} />
      </span>
      <span className="toast-total">{r.total}</span>
    </button>
  )
}
