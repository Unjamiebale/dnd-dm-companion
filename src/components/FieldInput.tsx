import { type ReactNode, useState } from 'react'
import { ABILITY_KEYS, type FieldDef, abilityMod, defaultAbilities } from '../data/schema'
import { COIN_KINDS, coinsOf } from '../data/character'
import { optionInfo } from '../data/options'
import { MicButton } from './Speech'
import { appendText } from '../tools/speech'
import { ACTION_TIMES, type Abilities, type ActionTime, type CharAction, type Entity, type FieldValue, type InventoryItem, type MonsterGroup } from '../data/types'
import { WEAPONS, weaponAction } from '../data/weapons'

interface Props {
  def: FieldDef
  value: FieldValue | undefined
  onChange: (v: FieldValue) => void
  /** Entities in this campaign, for link pickers. */
  entities: Entity[]
  selfId?: string
  /** The whole entry being edited, for options that depend on other boxes. */
  fields?: Record<string, FieldValue>
}

const COUNTS = Array.from({ length: 30 }, (_, i) => i + 1)
const byName = (a: Entity, b: Entity) => a.name.localeCompare(b.name)

export function FieldInput({ def, value, onChange, entities, selfId, fields = {} }: Props) {
  const id = `f-${def.key}`
  const label = (
    <label className="field-label" htmlFor={id}>
      {def.label}
    </label>
  )

  switch (def.type) {
    case 'text':
    case 'date':
      return (
        <div className="field">
          {label}
          <input
            id={id}
            type={def.type}
            value={typeof value === 'string' ? value : ''}
            placeholder={def.hint}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )
    case 'textarea':
      return (
        <div className="field">
          <div className="label-row">
            {label}
            <MicButton onText={(w) => onChange(appendText(typeof value === 'string' ? value : '', w))} />
          </div>
          <textarea
            id={id}
            rows={4}
            value={typeof value === 'string' ? value : ''}
            placeholder={def.hint}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )
    case 'number':
      return (
        <div className="field">
          {label}
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={def.min}
            value={typeof value === 'number' ? value : ''}
            onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
          />
        </div>
      )
    case 'select':
      return (
        <div className="field">
          {label}
          <select id={id} value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)}>
            <option value="">—</option>
            {def.options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      )
    case 'choice': {
      const options = typeof def.options === 'function' ? def.options(fields) : def.options
      const v = typeof value === 'string' ? value : ''
      if (options.length === 0 && !v) return null
      return <ChoiceInput id={id} label={label} fieldKey={def.key} options={options} value={v} hint={def.hint} onChange={onChange} />
    }
    case 'grid':
    case 'slots':
      return null
    case 'tags':
      return <TagsInput id={id} label={def.label} options={def.options} value={typeof value === 'string' ? value : ''} onChange={onChange} />
    case 'check':
      return (
        <label className="field check">
          <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
          <span>{def.label}</span>
        </label>
      )
    case 'ref': {
      const options = entities.filter((e) => e.kind === def.to && e.id !== selfId).sort(byName)
      return (
        <div className="field">
          {label}
          <select id={id} value={typeof value === 'string' ? value : ''} onChange={(e) => onChange(e.target.value)}>
            <option value="">— None —</option>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          {options.length === 0 && <p className="hint">Nothing to link yet.</p>}
        </div>
      )
    }
    case 'refs': {
      const chosen = Array.isArray(value) ? (value as string[]) : []
      const options = entities.filter((e) => e.kind === def.to && e.id !== selfId)
      const names = new Map(options.map((o) => [o.id, o.name]))
      const available = options.filter((o) => !chosen.includes(o.id)).sort(byName)
      return (
        <div className="field">
          {label}
          {chosen.filter((c) => names.has(c)).length > 0 && (
            <ul className="chips">
              {chosen
                .filter((c) => names.has(c))
                .map((c) => (
                  <li key={c} className="chip">
                    {names.get(c)}
                    <button
                      type="button"
                      aria-label={`Remove ${names.get(c)}`}
                      onClick={() => onChange(chosen.filter((x) => x !== c))}
                    >
                      ×
                    </button>
                  </li>
                ))}
            </ul>
          )}
          {available.length > 0 ? (
            <select id={id} value="" onChange={(e) => e.target.value && onChange([...chosen, e.target.value])}>
              <option value="">+ Add…</option>
              {available.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
          ) : (
            options.length === 0 && <p className="hint">Nothing to link yet.</p>
          )}
        </div>
      )
    }
    case 'monsters': {
      const groups = Array.isArray(value) ? (value as MonsterGroup[]) : []
      const monsters = entities.filter((e) => e.kind === 'monster').sort(byName)
      const known = new Set(monsters.map((m) => m.id))
      const update = (i: number, g: Partial<MonsterGroup>) =>
        onChange(groups.map((x, j) => (j === i ? { ...x, ...g } : x)))
      return (
        <div className="field">
          {label}
          {groups.map((g, i) =>
            known.has(g.monsterId) ? (
              <div className="monster-row" key={i}>
                <select className="count" aria-label="How many" value={g.count} onChange={(e) => update(i, { count: Number(e.target.value) })}>
                  {COUNTS.map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
                <span>×</span>
                <select value={g.monsterId} onChange={(e) => update(i, { monsterId: e.target.value })}>
                  {monsters.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                <button type="button" className="icon-btn" aria-label="Remove" onClick={() => onChange(groups.filter((_, j) => j !== i))}>
                  ×
                </button>
              </div>
            ) : null,
          )}
          {monsters.length > 0 ? (
            <select id={id} value="" onChange={(e) => e.target.value && onChange([...groups, { monsterId: e.target.value, count: 1 }])}>
              <option value="">+ Add monster…</option>
              {monsters.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="hint">Add monsters to this campaign first, then pick them here.</p>
          )}
        </div>
      )
    }
    case 'picks': {
      const chosen = Array.isArray(value) ? (value as string[]) : []
      return (
        <fieldset className="field">
          <legend className="field-label">{def.label}</legend>
          <div className="chip-picker">
            {def.options.map((o) => {
              const on = chosen.includes(o)
              return (
                <button
                  key={o}
                  type="button"
                  className={on ? 'cond on' : 'cond'}
                  aria-pressed={on}
                  onClick={() => onChange(on ? chosen.filter((x) => x !== o) : [...chosen, o])}
                >
                  {o}
                </button>
              )
            })}
          </div>
        </fieldset>
      )
    }
    case 'inventory': {
      const items = Array.isArray(value) ? (value as InventoryItem[]) : []
      const update = (i: number, patch: Partial<InventoryItem>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
      return (
        <fieldset className="field">
          <legend className="field-label">{def.label}</legend>
          {items.map((it, i) => (
            <div className="inventory-row" key={i}>
              <input
                className="qty"
                type="number"
                inputMode="numeric"
                min={0}
                aria-label="Quantity"
                value={it.qty}
                onChange={(e) => update(i, { qty: Math.max(0, Math.trunc(Number(e.target.value)) || 0) })}
              />
              <input aria-label="Item" placeholder="Item" value={it.name} onChange={(e) => update(i, { name: e.target.value })} />
              <button type="button" className="icon-btn" aria-label={`Remove ${it.name || 'item'}`} onClick={() => onChange(items.filter((_, j) => j !== i))}>
                ×
              </button>
              <input
                className="inv-note"
                aria-label="Note"
                placeholder="Note (optional)"
                value={it.note}
                onChange={(e) => update(i, { note: e.target.value })}
              />
            </div>
          ))}
          <button type="button" className="btn secondary small" onClick={() => onChange([...items, { name: '', qty: 1, note: '' }])}>
            + Add item
          </button>
        </fieldset>
      )
    }
    case 'actions': {
      const list = Array.isArray(value) ? (value as CharAction[]) : []
      const update = (i: number, patch: Partial<CharAction>) => onChange(list.map((x, j) => (j === i ? { ...x, ...patch } : x)))
      return (
        <fieldset className="field">
          <legend className="field-label">{def.label}</legend>
          {list.map((a, i) => (
            <div className="action-row" key={i}>
              <input aria-label="Action name" placeholder="Name, e.g. Longsword" value={a.name} onChange={(e) => update(i, { name: e.target.value })} />
              <select aria-label={`${a.name || 'Action'}: when`} value={a.time} onChange={(e) => update(i, { time: e.target.value as ActionTime })}>
                {ACTION_TIMES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <button type="button" className="icon-btn" aria-label={`Remove ${a.name || 'action'}`} onClick={() => onChange(list.filter((_, j) => j !== i))}>
                ×
              </button>
              <input className="hit" aria-label={`${a.name || 'Action'}: to hit or DC`} placeholder="+5 or DC 13 Dex" value={a.hit} onChange={(e) => update(i, { hit: e.target.value })} />
              <input className="dmg" aria-label={`${a.name || 'Action'}: damage`} placeholder="1d8+3 slashing" value={a.damage} onChange={(e) => update(i, { damage: e.target.value })} />
              <input className="act-note" aria-label={`${a.name || 'Action'}: notes`} placeholder="Notes: range, uses, effects (optional)" value={a.notes} onChange={(e) => update(i, { notes: e.target.value })} />
            </div>
          ))}
          <div className="btn-row">
            <button type="button" className="btn secondary small" onClick={() => onChange([...list, { name: '', time: 'Action', hit: '', damage: '', notes: '' }])}>
              + Add action
            </button>
            <select
              className="weapon-pick"
              aria-label="Add a weapon attack"
              value=""
              onChange={(e) => {
                const w = WEAPONS.find((x) => x.name === e.target.value)
                if (w) onChange([...list, weaponAction(w, fields)])
              }}
            >
              <option value="">⚔️ Add a weapon…</option>
              {WEAPONS.map((x) => (
                <option key={x.name}>{x.name}</option>
              ))}
            </select>
          </div>
          <p className="hint">Weapons fill in the to-hit and damage from this character’s scores and level (assuming proficiency); change anything you like.</p>
        </fieldset>
      )
    }
    case 'coins': {
      const c = coinsOf(value)
      return (
        <fieldset className="field">
          <legend className="field-label">{def.label}</legend>
          <div className="coins">
            {COIN_KINDS.map((k) => (
              <label key={k} className="mini-field">
                <span>{k.toUpperCase()}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={c[k]}
                  onChange={(e) => onChange({ ...c, [k]: Math.max(0, Math.trunc(Number(e.target.value)) || 0) })}
                />
              </label>
            ))}
          </div>
        </fieldset>
      )
    }
    case 'abilities': {
      const scores: Abilities = value && typeof value === 'object' && !Array.isArray(value) ? (value as Abilities) : defaultAbilities()
      return (
        <fieldset className="field">
          <legend className="field-label">{def.label}</legend>
          <div className="abilities">
            {ABILITY_KEYS.map((k) => (
              <label key={k} className="ability">
                <span>{k.toUpperCase()}</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={30}
                  value={scores[k]}
                  onChange={(e) => onChange({ ...scores, [k]: Number(e.target.value) || 0 })}
                />
                <small>{abilityMod(scores[k])}</small>
              </label>
            ))}
          </div>
        </fieldset>
      )
    }
  }
}

const OTHER = '\u0000other'

/** A list to pick from, with "Other…" to type something not on it. */
function ChoiceInput(props: {
  id: string
  label: ReactNode
  fieldKey: string
  options: readonly string[]
  value: string
  hint?: string
  onChange: (v: FieldValue) => void
}) {
  const { id, label, fieldKey, options, value, hint, onChange } = props
  const listed = options.find((o) => o.toLowerCase() === value.trim().toLowerCase())
  const [typing, setTyping] = useState(!!value && !listed)
  const other = typing || (!!value && !listed)
  const info = listed ? optionInfo(fieldKey, listed) : null
  return (
    <div className="field">
      {label}
      <select
        id={id}
        value={other ? OTHER : (listed ?? '')}
        onChange={(e) => {
          if (e.target.value === OTHER) {
            setTyping(true)
            onChange('')
          } else {
            setTyping(false)
            onChange(e.target.value)
          }
        }}
      >
        <option value="">— Choose —</option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
        <option value={OTHER}>Other (type your own)…</option>
      </select>
      {other && (
        <input
          className="other-input"
          aria-label={`Your own ${fieldKey}`}
          value={value}
          placeholder={hint ?? 'Type it here'}
          autoFocus={typing && !value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {info && <p className="hint option-info">{info}</p>}
    </div>
  )
}

const splitTags = (v: string) =>
  v
    .split(/[,;]/)
    .map((t) => t.trim())
    .filter(Boolean)

/** Tap options to add or remove them; extras can be typed in. Stored as "A, B, C". */
function TagsInput(props: { id: string; label: string; options: readonly string[]; value: string; onChange: (v: FieldValue) => void }) {
  const { id, label, options, value, onChange } = props
  const [extra, setExtra] = useState('')
  const tags = splitTags(value)
  const has = (o: string) => tags.some((t) => t.toLowerCase() === o.toLowerCase())
  const set = (list: string[]) => onChange(list.join(', '))
  const custom = tags.filter((t) => !options.some((o) => o.toLowerCase() === t.toLowerCase()))
  const addExtra = () => {
    const more = splitTags(extra).filter((t) => !has(t))
    if (more.length) set([...tags, ...more])
    setExtra('')
  }
  return (
    <fieldset className="field">
      <legend className="field-label">{label}</legend>
      <div className="chip-picker">
        {[...options, ...custom].map((o) => {
          const on = has(o)
          return (
            <button
              key={o}
              type="button"
              className={on ? 'cond on' : 'cond'}
              aria-pressed={on}
              onClick={() => set(on ? tags.filter((t) => t.toLowerCase() !== o.toLowerCase()) : [...tags, o])}
            >
              {o}
            </button>
          )
        })}
      </div>
      <div className="tag-add">
        <input
          id={id}
          aria-label={`Add another to ${label}`}
          placeholder="Add another…"
          value={extra}
          onChange={(e) => setExtra(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addExtra()
            }
          }}
        />
        <button type="button" className="btn small secondary" disabled={!extra.trim()} onClick={addExtra}>
          Add
        </button>
      </div>
    </fieldset>
  )
}
