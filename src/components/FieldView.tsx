import type { ReactNode } from 'react'
import { formatDate } from '../format'
import { ABILITY_KEYS, type FieldDef, abilityMod } from '../data/schema'
import { COIN_KINDS, coinsOf } from '../data/character'
import type { Abilities, CharAction, Entity, FieldValue, InventoryItem, MonsterGroup } from '../data/types'
import { href } from '../router'
import { SpeakButton } from './Speech'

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
      body =
        typeof value === 'string' && value.trim() ? (
          <div className="prose-row">
            <div className="prose">{value}</div>
            <SpeakButton text={value} />
          </div>
        ) : null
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
    case 'picks': {
      const chosen = Array.isArray(value) ? (value as string[]) : []
      body = chosen.length ? chosen.join(', ') : null
      break
    }
    case 'inventory': {
      const items = Array.isArray(value) ? (value as InventoryItem[]).filter((x) => x.name.trim()) : []
      body = items.length ? (
        <ul className="links">
          {items.map((it, i) => (
            <li key={i}>
              {it.qty !== 1 && `${it.qty} × `}
              {it.name}
              {it.note && <span className="muted"> — {it.note}</span>}
            </li>
          ))}
        </ul>
      ) : null
      break
    }
    case 'actions': {
      const list = Array.isArray(value) ? (value as CharAction[]).filter((x) => x.name.trim()) : []
      body = list.length ? (
        <ul className="links">
          {list.map((a, i) => (
            <li key={i}>
              <strong>{a.name}</strong>
              {a.time !== 'Action' && <span className="muted"> ({a.time.toLowerCase()})</span>}
              {[a.hit, a.damage].filter(Boolean).length > 0 && `: ${[a.hit && (/^[+-]\d+$/.test(a.hit) ? `${a.hit} to hit` : a.hit), a.damage].filter(Boolean).join(', ')}`}
              {a.notes && <span className="muted"> — {a.notes}</span>}
            </li>
          ))}
        </ul>
      ) : null
      break
    }
    case 'coins': {
      const c = coinsOf(value)
      const parts = COIN_KINDS.filter((k) => c[k]).map((k) => `${c[k]} ${k}`)
      body = parts.length ? parts.join(', ') : null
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
    case 'grid':
    case 'slots':
      body = null
      break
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
