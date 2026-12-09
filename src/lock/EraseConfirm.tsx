import { useState } from 'react'
import { useLock } from './LockContext'

const WORD = 'ERASE'

export function EraseConfirm({ onCancel }: { onCancel: () => void }) {
  const { eraseEverything } = useLock()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <main className="screen center">
      <h1>Erase and reset?</h1>
      <p>
        This removes the PIN <strong>and erases all DM data on this phone</strong>: campaigns, notes and settings. It
        can't be undone. Restore from a backup afterwards if you have one.
      </p>
      <label className="field">
        Type <strong>{WORD}</strong> to confirm
        <input value={text} onChange={(e) => setText(e.target.value.toUpperCase())} autoCapitalize="characters" autoComplete="off" />
      </label>
      <div className="row">
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="btn danger"
          disabled={text !== WORD || busy}
          onClick={async () => {
            setBusy(true)
            await eraseEverything()
          }}
        >
          Erase everything
        </button>
      </div>
    </main>
  )
}
