import { useState } from 'react'
import { useStore } from '../data/store'
import { href } from '../router'

/** Pick a campaign and do something with it. Hides the picker when there's only one. */
export function SaveToCampaign({ label, onSave }: { label: string; onSave: (campaignId: string) => void }) {
  const { campaigns } = useStore()
  const sorted = [...campaigns].sort((a, b) => b.updatedAt - a.updatedAt)
  const [cid, setCid] = useState(sorted[0]?.id ?? '')

  if (sorted.length === 0) {
    return (
      <p className="hint">
        <a href={href({ name: 'campaignNew' })}>Create a campaign</a> to save things into it.
      </p>
    )
  }
  return (
    <div className="save-to">
      {sorted.length > 1 && (
        <select aria-label="Campaign" value={cid} onChange={(e) => setCid(e.target.value)}>
          {sorted.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}
      <button type="button" className="btn secondary" onClick={() => onSave(cid || sorted[0].id)}>
        {label}
        {sorted.length === 1 && ` to ${sorted[0].name}`}
      </button>
    </div>
  )
}
