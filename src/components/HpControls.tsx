import { useState } from 'react'
import { damaged, healed, hpFields, hpOf, withTemp } from '../data/character'
import type { Entity } from '../data/types'
import { saveCharacter } from '../tools/party'

/** HP bar for a character: green, amber when bloodied, red at 0. */
export function HpBar({ e }: { e: Entity }) {
  const { hp, max, temp } = hpOf(e)
  if (hp === null) return <span className="muted">HP not set</span>
  const pct = max ? Math.max(0, Math.min(100, (hp / max) * 100)) : 100
  const state = hp <= 0 ? 'down' : max && hp <= max / 2 ? 'bloodied' : 'ok'
  return (
    <span className={`hp-bar ${state}`}>
      <span className="hp-fill" style={{ width: `${pct}%` }} />
      <span className="hp-text">
        {hp <= 0 ? '💀 ' : ''}
        {hp}
        {max !== null && ` / ${max}`}
        {temp > 0 && ` (+${temp} temp)`}
      </span>
    </span>
  )
}

/** Amount box with Damage / Heal / Temp, saved straight to the character. */
export function HpControls({ e }: { e: Entity }) {
  const [amount, setAmount] = useState('')
  const [error, setError] = useState<string | null>(null)
  const n = Math.max(0, Math.trunc(Number(amount)) || 0)
  const h = hpOf(e)
  const act = (fn: typeof damaged) => {
    if (!n) return
    saveCharacter(e, { ...e.fields, ...hpFields(fn(hpOf(e), n)) }).then(
      () => setError(null),
      (err: unknown) => setError(err instanceof Error ? err.message : String(err)),
    )
    setAmount('')
  }
  return (
    <>
      <div className="hp-adjust">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Amount"
          aria-label={`HP amount for ${e.name}`}
          value={amount}
          onChange={(ev) => setAmount(ev.target.value)}
        />
        <button type="button" className="btn danger" disabled={!n || h.hp === null} onClick={() => act(damaged)}>
          Damage
        </button>
        <button type="button" className="btn heal" disabled={!n || h.hp === null} onClick={() => act(healed)}>
          Heal
        </button>
        <button type="button" className="btn secondary" disabled={!n} onClick={() => act(withTemp)}>
          Temp
        </button>
      </div>
      {error && <p className="notice error">Couldn't save: {error}</p>}
    </>
  )
}
