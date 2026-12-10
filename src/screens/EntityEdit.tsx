import { type FormEvent, useEffect, useState } from 'react'
import { FieldInput } from '../components/FieldInput'
import { TopBar } from '../components/TopBar'
import { clearDraft, peekDraft } from '../data/draft'
import { KIND_DEFS } from '../data/schema'
import { saveEntity } from '../data/store'
import type { Entity, FieldValue, Kind } from '../data/types'
import { type Route, navigate } from '../router'
import { NotFound } from '../components/NotFound'
import { errorText, useCampaign } from './common'

export function EntityEdit({ cid, kind, id }: { cid: string; kind: Kind; id?: string }) {
  const { campaign, entities, byId } = useCampaign(cid)
  const existing = id ? byId.get(id) : undefined
  const def = KIND_DEFS[kind]
  // A tool (SRD monster, name generator…) may have handed over a pre-filled entry.
  const [draft] = useState(() => (id ? null : peekDraft(kind)))
  useEffect(clearDraft, [])
  const [name, setName] = useState(existing?.name ?? draft?.name ?? '')
  const [fields, setFields] = useState<Record<string, FieldValue>>(() => existing?.fields ?? { ...newFields(kind, entities), ...draft?.fields })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!campaign || (id && (!existing || existing.kind !== kind))) return <NotFound what={def.label.toLowerCase()} />

  const back: Route = id ? { name: 'entity', cid, kind, id } : { name: 'list', cid, kind }

  async function onSave(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const saved = await saveEntity({ id, campaignId: cid, kind, name, fields })
      navigate({ name: 'entity', cid, kind, id: saved.id }, { replace: true })
    } catch (err) {
      setError(`Could not save: ${errorText(err)}`)
      setBusy(false)
    }
  }

  return (
    <>
      <TopBar back={back} title={id ? `Edit ${def.label}` : `New ${def.label}`} />
      <main className="page">
        <form onSubmit={onSave}>
          <div className="field">
            <label className="field-label" htmlFor="f-name">
              {def.nameLabel}
            </label>
            <input id="f-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus={!id} required />
          </div>
          {def.fields.map((f) => (
            <FieldInput
              key={f.key}
              def={f}
              value={fields[f.key]}
              entities={entities}
              selfId={id}
              onChange={(v) => setFields((prev) => ({ ...prev, [f.key]: v }))}
            />
          ))}
          {error && <p className="notice error">{error}</p>}
          <div className="actions sticky">
            <button className="btn" type="submit" disabled={busy}>
              Save
            </button>
            <button className="btn secondary" type="button" onClick={() => navigate(back)} disabled={busy}>
              Cancel
            </button>
          </div>
        </form>
      </main>
    </>
  )
}

/** Sensible starting values for a brand-new entry. */
function newFields(kind: Kind, entities: Entity[]): Record<string, FieldValue> {
  if (kind === 'session') {
    const numbers = entities.filter((e) => e.kind === 'session').map((e) => e.fields.number)
    const highest = Math.max(0, ...numbers.filter((n): n is number => typeof n === 'number'))
    return { number: highest + 1, status: 'Planned', date: '' }
  }
  if (kind === 'character') {
    return { level: 1, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 } }
  }
  return {}
}
