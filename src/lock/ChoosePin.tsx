import { useState } from 'react'
import { PinPad } from './PinPad'

export const MIN_PIN = 4
export const MAX_PIN = 6

/** Enter a new PIN twice. Used on first launch and in Settings. */
export function ChoosePin({ title, onChosen, onCancel }: { title: string; onChosen: (pin: string) => void; onCancel?: () => void }) {
  const [first, setFirst] = useState<string | null>(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  const next = () => {
    if (first === null) {
      setFirst(pin)
      setPin('')
      setError('')
    } else if (pin === first) {
      onChosen(pin)
    } else {
      setFirst(null)
      setPin('')
      setError("PINs didn't match. Try again.")
    }
  }

  return (
    <main className="screen center">
      <h1>{title}</h1>
      <p className="muted">{first === null ? `Choose a ${MIN_PIN}–${MAX_PIN} digit PIN.` : 'Enter it again to confirm.'}</p>
      <PinPad value={pin} onChange={setPin} maxLength={MAX_PIN} />
      <p className="error" role="alert">{error}</p>
      <div className="row">
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="button" className="btn primary" disabled={pin.length < MIN_PIN} onClick={next}>
          {first === null ? 'Next' : 'Confirm'}
        </button>
      </div>
    </main>
  )
}
