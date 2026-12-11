import { type FormEvent, useMemo, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { useStore } from '../data/store'
import type { Entity, MonsterGroup } from '../data/types'
import { href } from '../router'
import { type HpMode, entityToCombatant, srdToCombatant } from '../srd/convert'
import { type SrdMonster, crLabel, useLibrary } from '../srd/srd'
import { addToCombat } from '../tools/combatActions'
import { type NewCombatant, combatStore } from '../tools/combat'
import { summary } from '../data/character'
import { addParty, characterToCombatant, inCombat, partyOf } from '../tools/party'

type Source = 'custom' | 'srd' | 'campaign'

const COUNTS = Array.from({ length: 12 }, (_, i) => i + 1)

function HpModePicker({ value, onChange }: { value: HpMode; onChange: (m: HpMode) => void }) {
  return (
    <div className="segmented small" role="group" aria-label="Hit points">
      {(['average', 'rolled'] as const).map((m) => (
        <button key={m} type="button" className={value === m ? 'on' : ''} aria-pressed={value === m} onClick={() => onChange(m)}>
          {m === 'average' ? 'Average HP' : 'Roll HP'}
        </button>
      ))}
    </div>
  )
}

function Custom({ onAdded }: { onAdded: (msg: string) => void }) {
  const [name, setName] = useState('')
  const [player, setPlayer] = useState(true)
  const [init, setInit] = useState('')
  const [hp, setHp] = useState('')
  const [ac, setAc] = useState('')
  const [initMod, setInitMod] = useState('')
  const num = (v: string) => (v.trim() === '' ? null : Math.trunc(Number(v)))

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    const h = num(hp)
    addToCombat([{ name: name.trim(), player, init: num(init), initMod: num(initMod) ?? 0, hp: h, maxHp: h, ac: num(ac) }], { open: false })
    onAdded(`Added ${name.trim()}.`)
    setName('')
    setInit('')
    setHp('')
    setAc('')
    setInitMod('')
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label className="field-label" htmlFor="cb-name">
          Name
        </label>
        <input id="cb-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Player or creature name" required />
      </div>
      <label className="field check">
        <input type="checkbox" checked={player} onChange={(e) => setPlayer(e.target.checked)} />
        <span>Player character (stays after combat ends)</span>
      </label>
      <div className="mini-fields">
        <label className="mini-field">
          <span>Initiative</span>
          <input type="number" inputMode="numeric" value={init} onChange={(e) => setInit(e.target.value)} placeholder="roll" />
        </label>
        <label className="mini-field">
          <span>Init bonus</span>
          <input type="number" inputMode="numeric" value={initMod} onChange={(e) => setInitMod(e.target.value)} placeholder="0" />
        </label>
        <label className="mini-field">
          <span>HP</span>
          <input type="number" inputMode="numeric" value={hp} onChange={(e) => setHp(e.target.value)} />
        </label>
        <label className="mini-field">
          <span>AC</span>
          <input type="number" inputMode="numeric" value={ac} onChange={(e) => setAc(e.target.value)} />
        </label>
      </div>
      <button className="btn full" type="submit" disabled={!name.trim()}>
        Add to fight
      </button>
    </form>
  )
}

/** Each campaign's player characters, to add as a group or one by one. */
function PartyPicker({ onAdded }: { onAdded: (msg: string) => void }) {
  const { campaigns, entities } = useStore()
  const combat = combatStore.use()
  const present = inCombat(combat)
  const parties = [...campaigns]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((c) => ({ c, party: partyOf(c.id, entities) }))
    .filter((p) => p.party.length > 0)
  if (!parties.length) return null
  return (
    <>
      {parties.map(({ c, party }) => {
        const missing = party.filter((e) => !present.has(e.id))
        return (
          <section key={c.id} className="card">
            <h3>🛡️ {c.name}</h3>
            <ul className="list">
              {party.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    className="row"
                    disabled={present.has(e.id)}
                    onClick={() => {
                      addToCombat([characterToCombatant(e)], { open: false })
                      onAdded(`Added ${e.name}.`)
                    }}
                  >
                    <span className="row-main">
                      <span className="row-title">{e.name}</span>
                      <span className="row-sub">{present.has(e.id) ? 'In the fight' : summary(e)}</span>
                    </span>
                    <span className="chev">{present.has(e.id) ? '✓' : '+'}</span>
                  </button>
                </li>
              ))}
            </ul>
            {missing.length > 1 && (
              <button
                type="button"
                className="btn full"
                onClick={() => {
                  const n = addParty(c.id, { open: false })
                  onAdded(`Added ${n} characters.`)
                }}
              >
                Add all {missing.length}
              </button>
            )}
          </section>
        )
      })}
      <h2 className="section-title">Someone else</h2>
    </>
  )
}

function SrdPicker({ onAdded }: { onAdded: (msg: string) => void }) {
  const { data, error } = useLibrary('monsters')
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<SrdMonster | null>(null)
  const [count, setCount] = useState(1)
  const [hpMode, setHpMode] = useState<HpMode>('average')

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q && data ? data.filter((m) => m.name.toLowerCase().includes(q)).slice(0, 40) : []
  }, [data, query])

  if (error) return <p className="notice error">Couldn't load the monsters: {error}</p>
  if (!data) return <p className="muted">Loading monsters…</p>

  if (chosen) {
    return (
      <div className="card">
        <h2>{chosen.name}</h2>
        <p className="muted">
          CR {crLabel(chosen.cr)} · AC {chosen.ac} · HP {chosen.hp}{chosen.hd && ` (${chosen.hd})`}
        </p>
        <div className="field">
          <label className="field-label" htmlFor="srd-count">
            How many
          </label>
          <select id="srd-count" value={count} onChange={(e) => setCount(Number(e.target.value))}>
            {COUNTS.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </div>
        <HpModePicker value={hpMode} onChange={setHpMode} />
        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              addToCombat(Array.from({ length: count }, () => srdToCombatant(chosen, hpMode)), { open: false })
              onAdded(`Added ${count} × ${chosen.name}.`)
              setChosen(null)
              setCount(1)
            }}
          >
            Add {count}
          </button>
          <button type="button" className="btn secondary" onClick={() => setChosen(null)}>
            Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      <input type="search" className="search" placeholder="Search SRD monsters…" value={query} onChange={(e) => setQuery(e.target.value)} autoFocus />
      <ul className="list">
        {results.map((m) => (
          <li key={m.id}>
            <button type="button" className="row" onClick={() => setChosen(m)}>
              <span className="row-main">
                <span className="row-title">{m.name}</span>
                <span className="row-sub">
                  CR {crLabel(m.cr)} · AC {m.ac} · HP {m.hp}
                </span>
              </span>
              <span className="chev">+</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Combatants for a whole encounter: its monsters, each repeated by count. */
function encounterCombatants(enc: Entity, byId: Map<string, Entity>, hpMode: HpMode): NewCombatant[] {
  const groups = Array.isArray(enc.fields.monsters) ? (enc.fields.monsters as MonsterGroup[]) : []
  return groups.flatMap((g) => {
    const m = byId.get(g.monsterId)
    return m ? Array.from({ length: g.count }, () => entityToCombatant(m, hpMode)) : []
  })
}

function CampaignPicker({ onAdded }: { onAdded: (msg: string) => void }) {
  const { campaigns, entities } = useStore()
  const sorted = [...campaigns].sort((a, b) => b.updatedAt - a.updatedAt)
  const [cid, setCid] = useState(sorted[0]?.id ?? '')
  const [hpMode, setHpMode] = useState<HpMode>('average')
  if (!sorted.length) {
    return (
      <p className="empty">
        No campaigns yet. <a href={href({ name: 'campaignNew' })}>Create one</a> to add its encounters here.
      </p>
    )
  }
  const own = entities.filter((e) => e.campaignId === cid)
  const byId = new Map(own.map((e) => [e.id, e]))
  const encounters = own.filter((e) => e.kind === 'encounter').sort((a, b) => a.name.localeCompare(b.name))
  const monsters = own.filter((e) => e.kind === 'monster').sort((a, b) => a.name.localeCompare(b.name))

  return (
    <>
      {sorted.length > 1 && (
        <select aria-label="Campaign" value={cid} onChange={(e) => setCid(e.target.value)} className="search">
          {sorted.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      )}
      <HpModePicker value={hpMode} onChange={setHpMode} />
      <h2 className="section-title">Encounters</h2>
      {encounters.length === 0 && <p className="muted">No encounters in this campaign.</p>}
      <ul className="list">
        {encounters.map((enc) => {
          const list = encounterCombatants(enc, byId, hpMode)
          return (
            <li key={enc.id}>
              <button
                type="button"
                className="row"
                disabled={!list.length}
                onClick={() => {
                  addToCombat(encounterCombatants(enc, byId, hpMode), { open: false })
                  onAdded(`Added ${enc.name} (${list.length} monster${list.length === 1 ? '' : 's'}).`)
                }}
              >
                <span className="row-main">
                  <span className="row-title">{enc.name}</span>
                  <span className="row-sub">{list.length ? `${list.length} monster${list.length === 1 ? '' : 's'}` : 'No monsters listed'}</span>
                </span>
                <span className="chev">+</span>
              </button>
            </li>
          )
        })}
      </ul>
      <h2 className="section-title">Monsters</h2>
      {monsters.length === 0 && <p className="muted">No monsters in this campaign.</p>}
      <ul className="list">
        {monsters.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              className="row"
              onClick={() => {
                addToCombat([entityToCombatant(m, hpMode)], { open: false })
                onAdded(`Added ${m.name}.`)
              }}
            >
              <span className="row-main">
                <span className="row-title">{m.name}</span>
              </span>
              <span className="chev">+</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

export function CombatAdd() {
  const [source, setSource] = useState<Source>('custom')
  const [message, setMessage] = useState<string | null>(null)
  return (
    <>
      <TopBar
        back={{ name: 'combat' }}
        title="Add to fight"
        action={
          <a className="link-btn" href={href({ name: 'combat' })}>
            Done
          </a>
        }
      />
      <main className="page">
        <div className="segmented" role="tablist">
          {(
            [
              ['custom', 'Player / other'],
              ['srd', 'SRD monster'],
              ['campaign', 'Campaign'],
            ] as const
          ).map(([s, label]) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={source === s}
              className={source === s ? 'on' : ''}
              onClick={() => {
                setSource(s)
                setMessage(null)
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {message && (
          <p className="notice ok" role="status">
            {message} <a href={href({ name: 'combat' })}>Back to the fight ›</a>
          </p>
        )}
        {source === 'custom' && (
          <>
            <PartyPicker onAdded={setMessage} />
            <Custom onAdded={setMessage} />
          </>
        )}
        {source === 'srd' && <SrdPicker onAdded={setMessage} />}
        {source === 'campaign' && <CampaignPicker onAdded={setMessage} />}
      </main>
    </>
  )
}
