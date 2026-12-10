import type { ReactNode } from 'react'
import { formatDate } from '../format'
import { ABILITY_KEYS, type FieldDef, abilityMod } from '../data/schema'
import type { Abilities, Entity, FieldValue, MonsterGroup } from '../data/types'
import { href } from '../router'

function EntityLink({ e }: { e: Entity }) {
  return <a href={href({ name: 'entity', cid: e.campaignId, kind: e.kind, id: e.id })}>{e.name}</a>
}

/** Read-only display of one field. Returns null when there is nothing to show. */
export function FieldView({ def, value, byId }: { def: FieldDef; value: FieldValue | undefined; byId: Map<string, Entity> }) {
  let body: ReactNode = null
  switch (def.type) {
    case 'check':
      body = value === true ? 'Yes' : null
      break
    case 'number':
      body = typeof value === 'number' ? String(value) : null
      break
    case 'textarea':
      body = typeof value === 'string' && value.trim() ? <div className="prose">{value}</div> : null
      break
    case 'date':
      body = typeof value === 'string' && value ? formatDate(value) : null
      break
    case 'ref': {
      const target = typeof value === 'string' ? byId.get(value) : undefined
      body = target ? <EntityLink e={target} /> : null
      break
    }
    case 'refs': {
      const targets = (Array.isArray(value) ? (value as string[]) : []).map((id) => byId.get(id)).filter((e) => !!e)
      body = targets.length ? (
        <ul className="links">
          {targets.map((t) => (
            <li key={t.id}>
              <EntityLink e={t} />
            </li>
          ))}
        </ul>
      ) : null
      break
    }
    case 'monsters': {
      const groups = (Array.isArray(value) ? (value as MonsterGroup[]) : []).filter((g) => byId.has(g.monsterId))
      body = groups.length ? (
        <ul className="links">
          {groups.map((g, i) => (
            <li key={i}>
              {g.count} × <EntityLink e={byId.get(g.monsterId)!} />
            </li>
          ))}
        </ul>
      ) : null
      break
    }
    case 'abilities': {
      const a = value && typeof value === 'object' && !Array.isArray(value) ? (value as Abilities) : null
      body = a ? (
        <div className="abilities">
          {ABILITY_KEYS.map((k) => (
            <div key={k} className="ability">
              <span>{k.toUpperCase()}</span>
              <strong>{a[k]}</strong>
              <small>{abilityMod(a[k])}</small>
            </div>
          ))}
        </div>
      ) : null
      break
    }
    default:
      body = typeof value === 'string' && value.trim() ? value : null
  }
  if (body === null) return null
  return (
    <div className="view-field">
      <div className="field-label">{def.label}</div>
      <div className="view-value">{body}</div>
    </div>
  )
}
