import { useState } from 'react'
import { TopBar } from '../components/TopBar'
import { KIND_DEFS } from '../data/schema'
import { KINDS } from '../data/types'
import { href } from '../router'
import { NotFound } from '../components/NotFound'
import { findScene, getAdventure } from '../adventures'
import { sortEntities, useCampaign } from './common'
import { getLog } from '../bot/store'

export function CampaignHome({ cid }: { cid: string }) {
  const { campaign, entities, nameOf } = useCampaign(cid)
  const [query, setQuery] = useState('')
  if (!campaign) return <NotFound what="campaign" />

  const q = query.trim().toLowerCase()
  const results = q ? sortEntities(entities.filter((e) => e.name.toLowerCase().includes(q))).slice(0, 30) : []
  const nextSession = sortEntities(entities.filter((e) => e.kind === 'session' && e.fields.status !== 'Played'))[0]
  const pinned = sortEntities(entities.filter((e) => e.kind === 'note' && e.fields.pinned === true))
  const entityHref = (e: (typeof entities)[number]) => href({ name: 'entity', cid, kind: e.kind, id: e.id })
  const run = campaign.adventure
  const adv = getAdventure(run?.id)
  const current = adv && run ? findScene(adv, run.scene) : undefined
  const hasStory = getLog(cid).entries.length > 0

  return (
    <>
      <TopBar
        back={{ name: 'home' }}
        title={campaign.name}
        action={
          <a className="link-btn" href={href({ name: 'campaignEdit', cid })}>
            Edit
          </a>
        }
      />
      <main className="page">
        {campaign.description && <p className="lead prose">{campaign.description}</p>}

        <input
          type="search"
          className="search"
          placeholder="Search this campaign…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        {q ? (
          results.length === 0 ? (
            <p className="empty">Nothing named “{query.trim()}”.</p>
          ) : (
            <ul className="list">
              {results.map((e) => (
                <li key={e.id}>
                  <a className="row" href={entityHref(e)}>
                    <span className="row-icon">{KIND_DEFS[e.kind].icon}</span>
                    <span className="row-main">
                      <span className="row-title">{e.name}</span>
                      <span className="row-sub">{KIND_DEFS[e.kind].label}</span>
                    </span>
                    <span className="chev">›</span>
                  </a>
                </li>
              ))}
            </ul>
          )
        ) : (
          <>
            {adv && (
              <a className="card link-card continue-card" href={href({ name: 'run', cid })}>
                <span className="eyebrow">{run?.visited.length ? 'Continue the adventure' : 'Begin the adventure'}</span>
                <span className="row-title">▸ {current?.scene.title ?? adv.title}</span>
                {current && <span className="row-sub">{current.chapter.title}</span>}
              </a>
            )}
            <a className="card link-card bot-card-link" href={href({ name: 'bot', cid })}>
              <span className="eyebrow">Bot DM</span>
              <span className="row-title">🤖 {hasStory ? 'Carry on the story' : 'Let the bot run the game'}</span>
              <span className="row-sub">Plays the DM for you: describes, asks for checks, runs fights</span>
            </a>
            {nextSession && (
              <a className="card link-card" href={entityHref(nextSession)}>
                <span className="eyebrow">Next session</span>
                <span className="row-title">{nextSession.name}</span>
                <span className="row-sub">{KIND_DEFS.session.subtitle(nextSession, nameOf)}</span>
              </a>
            )}

            <ul className="tiles">
              {KINDS.map((kind) => {
                const def = KIND_DEFS[kind]
                const count = entities.filter((e) => e.kind === kind).length
                return (
                  <li key={kind}>
                    <a className="tile" href={href({ name: 'list', cid, kind })}>
                      <span className="tile-icon">{def.icon}</span>
                      <span className="tile-label">{def.plural}</span>
                      <span className="tile-count">{count}</span>
                    </a>
                  </li>
                )
              })}
            </ul>

            {pinned.length > 0 && (
              <>
                <h2 className="section-title">📌 Pinned notes</h2>
                {pinned.map((n) => (
                  <a key={n.id} className="card link-card" href={entityHref(n)}>
                    <span className="row-title">{n.name}</span>
                    {typeof n.fields.body === 'string' && n.fields.body && (
                      <span className="prose clamp">{n.fields.body}</span>
                    )}
                  </a>
                ))}
              </>
            )}
          </>
        )}
      </main>
    </>
  )
}
