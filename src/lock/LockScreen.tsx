import { useEffect, useState } from 'react'
import { EraseConfirm } from './EraseConfirm'
import { useLock } from './LockContext'
import { PinPad } from './PinPad'

export function LockScreen({ onCancel }: { onCancel: () => void }) {
  const { config, unlockWithPin, unlockWithBiometric } = useLock()
  const [pin, setPin] = useState('')
  const [message, setMessage] = useState('')
  const [shake, setShake] = useState(false)
  const [busy, setBusy] = useState(false)
  const [forgot, setForgot] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  const lockoutUntil = config?.lockoutUntil ?? 0
  const waiting = lockoutUntil > now

  useEffect(() => {
    if (!waiting) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [waiting])

  if (!config) return null

  const enter = async (value: string) => {
    setPin(value)
    if (value.length !== config.pinLength) return
    setBusy(true)
    const r = await unlockWithPin(value)
    setBusy(false)
    if (r.ok) return
    setPin('')
    setShake(true)
    setTimeout(() => setShake(false), 400)
    setNow(Date.now())
    setMessage(r.triesLeft > 0 ? `Wrong PIN. ${r.triesLeft} ${r.triesLeft === 1 ? 'try' : 'tries'} left.` : 'Too many wrong PINs.')
  }
  if (forgot) return <EraseConfirm onCancel={() => setForgot(false)} />

  const secs = Math.ceil((lockoutUntil - now) / 1000)

  return (
    <main className="screen center">
      <p className="lock-icon" aria-hidden>🔒</p>
      <h1>DM only</h1>
      <p className="muted">Enter your PIN to open DM screens.</p>
      <PinPad value={pin} onChange={enter} maxLength={config.pinLength} shake={shake} disabled={busy || waiting} />
      <p className="error" role="alert">
        {waiting ? `Wait ${secs}s before trying again.` : message}
      </p>
      {config.credentialId && (
        <button
          type="button"
          className="btn primary wide"
          onClick={async () => {
            if (!(await unlockWithBiometric())) setMessage("Touch ID didn't work. Use your PIN.")
          }}
        >
          Unlock with Touch ID
        </button>
      )}
      <div className="row">
        <button type="button" className="btn" onClick={onCancel}>
          Back to player view
        </button>
        <button type="button" className="link" onClick={() => setForgot(true)}>
          Forgot PIN?
        </button>
      </div>
    </main>
  )
}
