import { type FormEvent, useEffect, useRef, useState } from 'react'
import { FieldInput } from '../components/FieldInput'
import { TopBar } from '../components/TopBar'
import { clearDraft, peekDraft } from '../data/draft'
import { KIND_DEFS } from '../data/schema'
import { saveEntity } from '../data/store'
import { STANDARD_ARRAY, assignScores, derivedFields, findBackground, findClass, findSpecies } from '../data/options'
import { secureRng } from '../tools/rng'
import type { Abilities, Entity, FieldValue, Kind } from '../data/types'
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
  // What was last filled in automatically, so it can be updated until the DM changes it by hand.
  const auto = useRef<Record<string, FieldValue>>(kind === 'character' ? derivedFields(fields) : {})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!campaign || (id && (!existing || existing.kind !== kind))) return <NotFound what={def.label.toLowerCase()} />

  function change(key: string, v: FieldValue) {
    const next = { ...fields, [key]: v }
    if (kind === 'character' && DRIVERS.has(key)) {
      if (key === 'species') {
        const lineages = findSpecies(v)?.lineages?.options ?? []
        if (typeof next.lineage === 'string' && next.lineage && !lineages.includes(next.lineage)) next.lineage = ''
      }
      const fresh = derivedFields(next)
      for (const [k, val] of Object.entries(fresh)) {
        if (isBlank(next[k]) || same(next[k], auto.current[k])) next[k] = val
      }
      auto.current = fresh
    }
    setFields(next)
  }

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
          {kind === 'character' && (
            <p className="hint">Pick a species, class and background and the boxes below fill in. You can change anything.</p>
          )}
          {def.fields.map((f) => (
            f.key === 'abilities' && kind === 'character' ? (
              <div key={f.key}>
                <ScoreHelper fields={fields} onScores={(a) => change('abilities', a)} />
                <FieldInput def={f} value={fields[f.key]} entities={entities} fields={fields} onChange={(v) => change(f.key, v)} />
              </div>
            ) : (
            <FieldInput
              key={f.key}
              def={f}
              value={fields[f.key]}
              entities={entities}
              selfId={id}
              fields={fields}
              onChange={(v) => change(f.key, v)}
            />
            )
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
  if (kind === 'map') return { width: 16, height: 16 }
  return {}
}

/** Boxes whose change can update the filled-in parts of a character. */
const DRIVERS = new Set(['species', 'lineage', 'class', 'background', 'level', 'abilities'])
const isBlank = (v: FieldValue | undefined) => v == null || v === '' || (Array.isArray(v) && v.length === 0)
const same = (a: FieldValue | undefined, b: FieldValue | undefined) => b !== undefined && JSON.stringify(a) === JSON.stringify(b)

function roll4d6(): number {
  const dice = [1, 2, 3, 4].map(() => secureRng(6)).sort((a, b) => a - b)
  return dice[1] + dice[2] + dice[3]
}

/** Quick ways to fill the six scores, arranged to suit the class. */
function ScoreHelper({ fields, onScores }: { fields: Record<string, FieldValue>; onScores: (a: Abilities) => void }) {
  const cls = findClass(fields.class)
  const bg = findBackground(fields.background)
  const [rolled, setRolled] = useState<number[] | null>(null)
  return (
    <div className="score-helper">
      <div className="btn-row">
        <button type="button" className="btn small secondary" onClick={() => (setRolled(null), onScores(assignScores(STANDARD_ARRAY, cls, bg)))}>
          Standard array
        </button>
        <button
          type="button"
          className="btn small secondary"
          onClick={() => {
            const r = Array.from({ length: 6 }, roll4d6)
            setRolled(r)
            onScores(assignScores(r, cls, bg))
          }}
        >
          🎲 Roll 4d6
        </button>
      </div>
      <p className="hint">
        {rolled ? `Rolled ${[...rolled].sort((a, b) => b - a).join(', ')}. ` : 'Standard array is 15, 14, 13, 12, 10, 8. '}
        {cls ? `Highest goes to ${cls.priority[0]} for a ${cls.name}` : 'Pick a class first to put the best score in the right place'}
        {bg ? `, plus +2/+1 from ${bg.name}.` : '.'}
      </p>
    </div>
  )
}
