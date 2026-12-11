import { useState } from 'react'
import { FieldView } from '../components/FieldView'
import { TopBar } from '../components/TopBar'
import { KIND_DEFS, hasValue, refsInField } from '../data/schema'
import { removeEntity } from '../data/store'
import { entityToCombatant } from '../srd/convert'
import { addToCombat } from '../tools/combatActions'
import type { Entity, Kind, MonsterGroup } from '../data/types'
import { href, navigate } from '../router'
import { NotFound } from '../components/NotFound'
import { CharacterSheet } from './CharacterSheet'
import { MapBoard } from './MapBoard'
import { errorText, sortEntities, useCampaign } from './common'

export function EntityDetail({ cid, kind, id }: { cid: string; kind: Kind; id: string }) {
  const { campaign, entities, byId, nameOf } = useCampaign(cid)
  const [error, setError] = useState<string | null>(null)
  const entity = byId.get(id)
  if (!campaign || !entity || entity.kind !== kind) return <NotFound what={KIND_DEFS[kind].label.toLowerCase()} />

  const def = KIND_DEFS[kind]
  const shown = def.fields.filter((f) => hasValue(f, entity.fields[f.key]))
  const sub = def.subtitle(entity, nameOf)
  const groups = kind === 'encounter' && Array.isArray(entity.fields.monsters) ? (entity.fields.monsters as MonsterGroup[]) : []
  const encounterMonsters = groups.flatMap((g) => {
    const m = byId.get(g.monsterId)
    return m ? Array.from({ length: g.count }, () => m) : []
  })

  // Everything in the campaign that links to this entry, grouped by kind.
  const backlinks = new Map<Kind, Entity[]>()
  for (const other of entities) {
    if (other.id === id) continue
    const links = KIND_DEFS[other.kind].fields.some((f) => refsInField(f, other.fields[f.key]).includes(id))
    if (links) backlinks.set(other.kind, [...(backlinks.get(other.kind) ?? []), other])
  }

  async function onDelete() {
    if (!entity) return
    const n = [...backlinks.values()].reduce((sum, list) => sum + list.length, 0)
    const extra = n ? `\n\nIt will also be unlinked from ${n} other entr${n === 1 ? 'y' : 'ies'}.` : ''
    if (!confirm(`Delete “${entity.name}”?${extra}`)) return
    try {
      await removeEntity(entity.id)
      navigate({ name: 'list', cid, kind }, { replace: true })
    } catch (err) {
      setError(`Could not delete: ${errorText(err)}`)
    }
  }

  return (
    <>
      <TopBar
        back={{ name: 'list', cid, kind }}
        title={def.label}
        action={
          <a className="link-btn" href={href({ name: 'entityEdit', cid, kind, id })}>
            Edit
          </a>
        }
      />
      <main className="page">
        <h2 className="entity-name">
          {def.icon} {entity.name}
        </h2>
        {sub && <p className="muted">{sub}</p>}

        {kind === 'monster' && (
          <button type="button" className="btn secondary full" onClick={() => addToCombat([entityToCombatant(entity, 'average')])}>
            ⚔️ Add to combat
          </button>
        )}
        {kind === 'encounter' && encounterMonsters.length > 0 && (
          <button type="button" className="btn full" onClick={() => addToCombat(encounterMonsters.map((m) => entityToCombatant(m, 'average')))}>
            ⚔️ Run this encounter ({encounterMonsters.length} monster{encounterMonsters.length === 1 ? '' : 's'})
          </button>
        )}

        {kind === 'map' && <MapBoard key={entity.id} entity={entity} entities={entities} />}

        {kind === 'character' ? (
          <CharacterSheet e={entity} />
        ) : kind === 'map' ? (
          shown.filter((f) => f.key !== 'width' && f.key !== 'height').map((f) => <FieldView key={f.key} def={f} value={entity.fields[f.key]} byId={byId} />)
        ) : shown.length === 0 ? (
          <p className="empty">
            Nothing filled in yet. <a href={href({ name: 'entityEdit', cid, kind, id })}>Add details</a>
          </p>
        ) : (
          shown.map((f) => <FieldView key={f.key} def={f} value={entity.fields[f.key]} byId={byId} />)
        )}

        {backlinks.size > 0 && (
          <section className="backlinks">
            <h3>Linked from</h3>
            {[...backlinks.entries()].map(([k, list]) => (
              <div key={k} className="view-field">
                <div className="field-label">{KIND_DEFS[k].plural}</div>
                <ul className="links">
                  {sortEntities(list).map((e) => (
                    <li key={e.id}>
                      <a href={href({ name: 'entity', cid, kind: e.kind, id: e.id })}>{e.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {error && <p className="notice error">{error}</p>}
        <section className="danger-zone">
          <button className="btn danger" type="button" onClick={onDelete}>
            Delete {def.label === 'NPC' ? 'NPC' : def.label.toLowerCase()}
          </button>
        </section>
      </main>
    </>
  )
}
