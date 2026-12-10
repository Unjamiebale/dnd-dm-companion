import { ABILITY_KEYS, type FieldDef, abilityMod, defaultAbilities } from '../data/schema'
import { COIN_KINDS, coinsOf } from '../data/character'
import type { Abilities, Entity, FieldValue, InventoryItem, MonsterGroup } from '../data/types'

interface Props {
  def: FieldDef
  value: FieldValue | undefined
  onChange: (v: FieldValue) => void
  /** Entities in this campaign, for link pickers. */
  entities: Entity[]
  selfId?: string
}

const COUNTS = Array.from({ length: 30 }, (_, i) => i + 1)
const byName = (a: Entity, b: Entity) => a.name.localeCompare(b.name)

export function FieldInput({ def, value, onChange, entities, selfId }: Props) {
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
          {label}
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
