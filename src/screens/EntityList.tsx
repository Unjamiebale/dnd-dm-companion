import { useState } from 'react'
import { TopBar } from '../components/TopBar'
import { KIND_DEFS } from '../data/schema'
import type { Kind } from '../data/types'
import { href } from '../router'
import { NotFound } from '../components/NotFound'
import { sortEntities, useCampaign } from './common'

export function EntityList({ cid, kind }: { cid: string; kind: Kind }) {
  const { campaign, entities, nameOf } = useCampaign(cid)
  const [query, setQuery] = useState('')
  if (!campaign) return <NotFound what="campaign" />

  const def = KIND_DEFS[kind]
  const all = entities.filter((e) => e.kind === kind)
  const q = query.trim().toLowerCase()
  const shown = sortEntities(q ? all.filter((e) => e.name.toLowerCase().includes(q)) : all)
  const newHref = href({ name: 'entityNew', cid, kind })

  return (
    <>
      <TopBar
        back={{ name: 'campaign', cid }}
        title={def.plural}
        action={
          <a className="link-btn" href={newHref}>
            + New
          </a>
        }
      />
      <main className="page">
        {all.length === 0 ? (
          <div className="empty">
            <p className="big-icon">{def.icon}</p>
            <p>No {def.plural.toLowerCase()} in {campaign.name} yet.</p>
            <a className="btn" href={newHref}>
              Add {/^[AEIOU]|^NPC/.test(def.label) ? 'an' : 'a'} {def.label === 'NPC' ? 'NPC' : def.label.toLowerCase()}
            </a>
          </div>
        ) : (
          <>
            {all.length > 6 && (
              <input
                type="search"
                className="search"
                placeholder={`Search ${def.plural.toLowerCase()}…`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
            {shown.length === 0 && <p className="empty">Nothing named “{query.trim()}”.</p>}
            <ul className="list">
              {shown.map((e) => {
                const sub = def.subtitle(e, nameOf)
                return (
                  <li key={e.id}>
                    <a className="row" href={href({ name: 'entity', cid, kind, id: e.id })}>
                      <span className="row-main">
                        <span className="row-title">{e.name}</span>
                        {sub && <span className="row-sub">{sub}</span>}
                      </span>
                      <span className="chev">›</span>
                    </a>
                  </li>
                )
              })}
            </ul>
          </>
        )}
      </main>
    </>
  )
}
