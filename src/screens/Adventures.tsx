import { useState } from 'react'
import { NotFound } from '../components/NotFound'
import { RulesText } from '../components/RulesText'
import { TopBar } from '../components/TopBar'
import { ADVENTURES, allScenes, getAdventure } from '../adventures'
import { startAdventure } from '../adventures/start'
import { useStore } from '../data/store'
import { href, navigate } from '../router'
import { errorText } from './common'

export function Adventures() {
  return (
    <>
      <TopBar back={{ name: 'home' }} title="Premade adventures" />
      <main className="page">
        <p className="muted">
          Ready-to-run original adventures. Starting one makes a new campaign with its people, places, monsters and
          encounters, and a scene-by-scene guide to run it.
        </p>
        <ul className="list">
          {ADVENTURES.map((a) => (
            <li key={a.id}>
              <a className="row" href={href({ name: 'adventure', aid: a.id })}>
                <span className="row-icon">📖</span>
                <span className="row-main">
                  <span className="row-title">{a.title}</span>
                  <span className="row-sub">
                    Levels {a.levels} · {a.players} players · {a.length}
                  </span>
                </span>
                <span className="chev">›</span>
              </a>
            </li>
          ))}
        </ul>
      </main>
    </>
  )
}

export function AdventureDetail({ aid }: { aid: string }) {
  const adv = getAdventure(aid)
  const { campaigns } = useStore()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (!adv) return <NotFound what="adventure" />

  const started = campaigns.filter((c) => c.adventure?.id === adv.id)

  async function onStart() {
    if (!adv) return
    setBusy(true)
    setError(null)
    try {
      const c = await startAdventure(adv)
      navigate({ name: 'run', cid: c.id })
    } catch (err) {
      setError(`Couldn't start the adventure: ${errorText(err)}`)
      setBusy(false)
    }
  }

  return (
    <>
      <TopBar back={{ name: 'adventures' }} title="Adventure" />
      <main className="page">
        <h2 className="entity-name">{adv.title}</h2>
        <p className="lead">{adv.tagline}</p>
        <p className="chips">
          <span className="chip">Levels {adv.levels}</span>
          <span className="chip">{adv.players} players</span>
          <span className="chip">{adv.length}</span>
        </p>

        <section className="read-aloud">
          <h3>For the players</h3>
          <RulesText text={adv.pitch} />
        </section>

        {started.map((c) => (
          <a key={c.id} className="card link-card" href={href({ name: 'run', cid: c.id })}>
            <span className="eyebrow">Already started</span>
            <span className="row-title">▸ Continue “{c.name}”</span>
          </a>
        ))}
        <button type="button" className={started.length ? 'btn secondary full' : 'btn full'} disabled={busy} onClick={onStart}>
          {busy ? 'Setting up…' : started.length ? 'Start again as a new campaign' : '▸ Start this adventure'}
        </button>
        {error && <p className="notice error">{error}</p>}

        <details className="card fold">
          <summary>What’s really going on (DM only)</summary>
          <RulesText text={adv.background} />
        </details>
        <details className="card fold">
          <summary>How to run it</summary>
          <RulesText text={adv.running} />
        </details>
        <details className="card fold">
          <summary>Scenes ({allScenes(adv).length})</summary>
          {adv.chapters.map((ch) => (
            <div key={ch.title}>
              <h3>{ch.title}</h3>
              <ol className="plain-list">
                {ch.scenes.map((s) => (
                  <li key={s.id}>{s.title}</li>
                ))}
              </ol>
            </div>
          ))}
        </details>
        <p className="hint">
          Includes {adv.npcs.length} NPCs, {adv.locations.length} locations, {adv.encounters.length} encounters and{' '}
          {adv.items.length} items. Everything is copied into the campaign, so you can change any of it.
        </p>
      </main>
    </>
  )
}
