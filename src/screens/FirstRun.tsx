import { useEffect, useState } from 'react'
import { biometricAvailable } from '../lock/biometric'
import { ChoosePin } from '../lock/ChoosePin'
import { useLock } from '../lock/LockContext'

export function FirstRun({ onStart, onFinish }: { onStart: () => void; onFinish: () => void }) {
  const { config, setupPin, enableBiometric } = useLock()
  const [canBio, setCanBio] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    biometricAvailable().then(setCanBio)
  }, [])

  if (!config) {
    return (
      <ChoosePin
        title="Set your DM PIN"
        onChosen={async (pin) => {
          onStart()
          await setupPin(pin)
        }}
      />
    )
  }

  if (!canBio) {
    return (
      <main className="screen center">
        <h1>You're set</h1>
        <p>DM screens now need your PIN. The player view stays open for everyone at the table.</p>
        <button type="button" className="btn primary wide" onClick={onFinish}>
          Continue
        </button>
      </main>
    )
  }

  return (
    <main className="screen center">
      <p className="lock-icon" aria-hidden>☝️</p>
      <h1>Use Touch ID?</h1>
      <p>Unlock DM screens with your fingerprint instead of typing the PIN. The PIN still works too.</p>
      <p className="error" role="alert">{error}</p>
      <button
        type="button"
        className="btn primary wide"
        onClick={async () => {
          try {
            await enableBiometric()
            onFinish()
          } catch {
            setError("Touch ID wasn't set up. You can turn it on later in Settings.")
          }
        }}
      >
        Turn on Touch ID
      </button>
      <button type="button" className="btn wide" onClick={onFinish}>
        Not now
      </button>
    </main>
  )
}
