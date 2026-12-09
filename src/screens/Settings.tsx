import { useEffect, useState } from 'react'
import { biometricAvailable } from '../lock/biometric'
import { ChoosePin } from '../lock/ChoosePin'
import { EraseConfirm } from '../lock/EraseConfirm'
import { useLock } from '../lock/LockContext'

const AUTO_LOCK = [
  { m: 1, label: '1 minute' },
  { m: 5, label: '5 minutes' },
  { m: 15, label: '15 minutes' },
  { m: 30, label: '30 minutes' },
  { m: 0, label: 'Never (only when the app is closed)' },
]

export function Settings({ onBack }: { onBack: () => void }) {
  const { config, changePin, enableBiometric, disableBiometric, setAutoLock } = useLock()
  const [mode, setMode] = useState<'main' | 'pin' | 'erase'>('main')
  const [canBio, setCanBio] = useState(false)
  const [note, setNote] = useState('')

  useEffect(() => {
    biometricAvailable().then(setCanBio)
  }, [])

  if (!config) return null
  if (mode === 'erase') return <EraseConfirm onCancel={() => setMode('main')} />
  if (mode === 'pin')
    return (
      <ChoosePin
        title="New PIN"
        onCancel={() => setMode('main')}
        onChosen={async (pin) => {
          await changePin(pin)
          setNote('PIN changed.')
          setMode('main')
        }}
      />
    )

  return (
    <main className="screen">
      <header className="bar">
        <button type="button" className="link" onClick={onBack}>
          ‹ Back
        </button>
        <h1>Settings</h1>
        <span />
      </header>

      {note && <p className="note">{note}</p>}

      <section className="panel">
        <h2>DM lock</h2>
        <button type="button" className="btn wide" onClick={() => setMode('pin')}>
          Change PIN
        </button>

        {canBio && (
          <button
            type="button"
            className="btn wide"
            onClick={async () => {
              if (config.credentialId) {
                disableBiometric()
                setNote('Touch ID turned off.')
              } else {
                try {
                  await enableBiometric()
                  setNote('Touch ID turned on.')
                } catch {
                  setNote("Touch ID wasn't set up.")
                }
              }
            }}
          >
            {config.credentialId ? 'Turn off Touch ID' : 'Turn on Touch ID'}
          </button>
        )}

        <label className="field">
          Lock automatically after
          <select value={config.autoLockMinutes} onChange={(e) => setAutoLock(Number(e.target.value))}>
            {AUTO_LOCK.map((o) => (
              <option key={o.m} value={o.m}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <p className="muted small">The DM screens also lock whenever you leave or close the app.</p>
      </section>

      <section className="panel">
        <h2>Danger zone</h2>
        <button type="button" className="btn danger wide" onClick={() => setMode('erase')}>
          Erase all data and reset
        </button>
      </section>
    </main>
  )
}
