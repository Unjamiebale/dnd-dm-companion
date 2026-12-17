import { useEffect, useState } from 'react'
import { NotFound } from '../components/NotFound'
import { RulesText } from '../components/RulesText'
import { SpeakButton } from '../components/Speech'
import { TopBar } from '../components/TopBar'
import { allScenes, findScene, getAdventure, runKey } from '../adventures'
import { adventureMap, mapName } from '../adventures/maps'
import type { Adventure } from '../adventures/types'
import { saveEntity, updateAdventureRun } from '../data/store'
import type { AdventureRun, Entity, Kind, MonsterGroup } from '../data/types'
import { href, navigate } from '../router'
import { entityToCombatant } from '../srd/convert'
import { addToCombat } from '../tools/combatActions'
import { errorText, useCampaign } from './common'

/** The adventure behind a campaign, or a reason it can't be run. */
function useRun(cid: string) {
  const c = useCampaign(cid)
  const run = c.campaign?.adventure
  const adv = getAdventure(run?.id)
  return { ...c, run, adv }
}

function Missing({ cid, started }: { cid: string; started: boolean }) {
  return (
    <>
      <TopBar back={{ name: 'campaign', cid }} title="Adventure" />
      <main className="page">
        <p className="empty">
          {started
            ? 'This campaign was made from an adventure this version of the app doesn’t have.'
            : 'This campaign wasn’t started from a premade adventure.'}
        </p>
        <a className="btn" href={href({ name: 'adventures' })}>
          See premade adventures
        </a>
      </main>
    </>
  )
}

export function Runner({ cid, scene: sceneId }: { cid: string; scene?: string }) {
  const { campaign, byId, entities, run, adv } = useRun(cid)
  const ref = adv && run ? (findScene(adv, sceneId ?? run.scene) ?? allScenes(adv)[0]) : undefined
  const id = ref?.scene.id

  // Remember where the DM is, so the campaign page can offer "Continue".
  useEffect(() => {
    if (!id || !run || (run.scene === id && run.visited.includes(id))) return
    updateAdventureRun(cid, (r) => ({ ...r, scene: id, visited: r.visited.includes(id) ? r.visited : [...r.visited, id] })).catch(() => {})
  }, [cid, id, run])

  if (!campaign) return <NotFound what="campaign" />
  if (!adv || !run || !ref) return <Missing cid={cid} started={!!run} />

  const { scene, chapter, index } = ref
  const total = allScenes(adv).length
  const entity = (kind: Kind, key: string | undefined) => (key ? byId.get(run.keys[runKey(kind, key)] ?? '') : undefined)
  const link = (e: Entity) => href({ name: 'entity', cid, kind: e.kind, id: e.id })
  const npcs = (scene.npcs ?? []).map((k) => entity('npc', k)).filter((e): e is Entity => !!e)
  const items = (scene.items ?? []).map((k) => entity('item', k)).filter((e): e is Entity => !!e)
  const place = entity('location', scene.location)

  return (
    <>
      <TopBar
        back={{ name: 'campaign', cid }}
        title={`Scene ${index + 1} of ${total}`}
        action={
          <a className="link-btn" href={href({ name: 'outline', cid })}>
            Outline
          </a>
        }
      />
      <main className="page runner">
        <p className="eyebrow">{chapter.title}</p>
        <h2 className="entity-name">{scene.title}</h2>
        {place && (
          <p className="muted">
            📍 <a href={link(place)}>{place.name}</a>
          </p>
        )}

        <FullMap cid={cid} adv={adv} run={run} entities={entities} byId={byId} />

        {scene.read && scene.read.length > 0 && (
          <section className="read-aloud">
            <h3>
              Read aloud <SpeakButton text={scene.read.join('\n\n')} />
            </h3>
            {scene.read.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </section>
        )}

        <section className="scene-notes">
          <RulesText text={scene.notes} label={scene.title} />
        </section>

        {scene.checks && scene.checks.length > 0 && (
          <section className="card">
            <h3>Checks</h3>
            <ul className="checks">
              {scene.checks.map((c, i) => (
                <li key={i}>
                  <span className="dc">DC {c.dc}</span>
                  <span>
                    <strong>{c.skill}.</strong> {c.text}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {npcs.length > 0 && (
          <section>
            <h3 className="section-title">People here</h3>
            <p className="chips">
              {npcs.map((n) => (
                <a key={n.id} className="chip link" href={link(n)}>
                  🧑 {n.name}
                </a>
              ))}
            </p>
          </section>
        )}

        {scene.encounter && <SceneEncounter cid={cid} encounter={entity('encounter', scene.encounter)} byId={byId} />}

        {(scene.treasure || items.length > 0) && (
          <section className="card">
            <h3>Treasure &amp; items</h3>
            {scene.treasure && <p>{scene.treasure}</p>}
            {items.length > 0 && (
              <p className="chips">
                {items.map((it) => (
                  <a key={it.id} className="chip link" href={link(it)}>
                    💎 {it.name}
                  </a>
                ))}
              </p>
            )}
          </section>
        )}

        <SceneNotes key={scene.id} cid={cid} run={run} sceneId={scene.id} />

        <section className="scene-next">
          {scene.next.length === 0 ? (
            <p className="notice ok">🏁 This is the end of the adventure. Well played!</p>
          ) : (
            <>
              <h3 className="section-title">What next?</h3>
              {scene.next.map((n) => {
                const to = findScene(adv, n.to)
                return (
                  <button key={n.to} type="button" className="btn full next-btn" onClick={() => navigate({ name: 'run', cid, scene: n.to })}>
                    <span>→ {n.label}</span>
                    {to && run.visited.includes(n.to) && <span className="muted"> ✓</span>}
                  </button>
                )
              })}
            </>
          )}
        </section>
      </main>
    </>
  )
}

/** A link to the adventure's full map, or a button to add it to a campaign started before the maps existed. */
function FullMap({ cid, adv, run, entities, byId }: { cid: string; adv: Adventure; run: AdventureRun; entities: Entity[]; byId: Map<string, Entity> }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const name = mapName(adv)
  const have = entities.find((e) => e.kind === 'map' && e.name === name)
  if (have)
    return (
      <p className="muted">
        🧭 <a href={href({ name: 'entity', cid, kind: 'map', id: have.id })}>Full map</a>
      </p>
    )
  const id = (kind: Kind, key: string) => run.keys[runKey(kind, key)] ?? ''
  const map = adventureMap(adv, (key) => byId.get(id('monster', key))?.name ?? adv.monsters.find((m) => m.key === key)?.name ?? key)
  if (!map) return null
  const add = async () => {
    setBusy(true)
    try {
      const e = await saveEntity({
        campaignId: cid,
        kind: 'map',
        name,
        fields: { width: map.width, height: map.height, location: id('location', map.location), grid: map.grid, notes: map.notes },
      })
      navigate({ name: 'entity', cid, kind: 'map', id: e.id })
    } catch (err) {
      setError(errorText(err))
      setBusy(false)
    }
  }
  return (
    <>
      <button type="button" className="btn secondary small" disabled={busy} onClick={add}>
        🧭 Add the full map of this adventure
      </button>
      {error && <p className="notice error">{error}</p>}
    </>
  )
}

function SceneEncounter({ cid, encounter, byId }: { cid: string; encounter?: Entity; byId: Map<string, Entity> }) {
  if (!encounter) return null
  const groups = Array.isArray(encounter.fields.monsters) ? (encounter.fields.monsters as MonsterGroup[]) : []
  const list = groups.flatMap((g) => {
    const m = byId.get(g.monsterId)
    return m ? [{ m, count: g.count }] : []
  })
  const all = list.flatMap(({ m, count }) => Array.from({ length: count }, () => m))
  const text = (k: string) => (typeof encounter.fields[k] === 'string' ? (encounter.fields[k] as string) : '')
  return (
    <section className="card encounter-card">
      <h3>
        ⚔️ <a href={href({ name: 'entity', cid, kind: 'encounter', id: encounter.id })}>{encounter.name}</a>
        {text('difficulty') && <span className="muted"> · {text('difficulty')}</span>}
      </h3>
      <p>
        {list.map(({ m, count }, i) => (
          <span key={m.id}>
            {i > 0 && ', '}
            {count} × <a href={href({ name: 'entity', cid, kind: 'monster', id: m.id })}>{m.name}</a>
          </span>
        ))}
      </p>
      {text('setup') && <RulesText text={text('setup')} />}
      {text('tactics') && (
        <>
          <h4>Tactics</h4>
          <RulesText text={text('tactics')} />
        </>
      )}
      {all.length > 0 && (
        <button type="button" className="btn full" onClick={() => addToCombat(all.map((m) => entityToCombatant(m, 'average')))}>
          ⚔️ Run this encounter ({all.length} monster{all.length === 1 ? '' : 's'})
        </button>
      )}
    </section>
  )
}

function SceneNotes({ cid, run, sceneId }: { cid: string; run: AdventureRun; sceneId: string }) {
  const saved = run.notes[sceneId] ?? ''
  const [text, setText] = useState(saved)
  const [error, setError] = useState<string | null>(null)
  const save = () => {
    if (text === saved) return
    updateAdventureRun(cid, (r) => ({ ...r, notes: { ...r.notes, [sceneId]: text } })).then(
      () => setError(null),
      (err: unknown) => setError(`Couldn't save the note: ${errorText(err)}`),
    )
  }
  return (
    <section>
      <h3 className="section-title">Your notes for this scene</h3>
      <textarea
        className="scene-notes-input"
        rows={3}
        placeholder="What happened, who the party met, what they promised…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={save}
      />
      {error && <p className="notice error">{error}</p>}
    </section>
  )
}

export function Outline({ cid }: { cid: string }) {
  const { campaign, run, adv } = useRun(cid)
  if (!campaign) return <NotFound what="campaign" />
  if (!adv || !run) return <Missing cid={cid} started={!!run} />
  return (
    <>
      <TopBar back={{ name: 'run', cid }} title="Outline" />
      <main className="page">
        <h2 className="entity-name">{adv.title}</h2>
        <OutlineList adv={adv} run={run} cid={cid} />
      </main>
    </>
  )
}

function OutlineList({ adv, run, cid }: { adv: Adventure; run: AdventureRun; cid: string }) {
  return (
    <>
      {adv.chapters.map((ch) => (
        <section key={ch.title}>
          <h3 className="section-title">{ch.title}</h3>
          <ul className="list">
            {ch.scenes.map((s) => {
              const current = run.scene === s.id
              const seen = run.visited.includes(s.id)
              return (
                <li key={s.id}>
                  <a className={current ? 'row current' : 'row'} href={href({ name: 'run', cid, scene: s.id })}>
                    <span className="row-icon">{current ? '▸' : seen ? '✓' : '·'}</span>
                    <span className="row-main">
                      <span className="row-title">{s.title}</span>
                      {run.notes[s.id] && <span className="row-sub">📝 {run.notes[s.id]}</span>}
                    </span>
                    <span className="chev">›</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}
