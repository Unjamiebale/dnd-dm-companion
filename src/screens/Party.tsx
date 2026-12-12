import { ShortRest } from '../components/ShortRest'
import { useState } from 'react'
import { HpBar, HpControls } from '../components/HpControls'
import { NotFound } from '../components/NotFound'
import { TopBar } from '../components/TopBar'
import {
  ABILITY_NAMES,
  SKILLS,
  coins,
  conditions,
  exhaustion,
  level,
  longRestFields,
  passive,
  saveBonus,
  skillBonus,
  spellcasting,
  summary,
  totalGp,
} from '../data/character'
import type { Entity } from '../data/types'
import { href } from '../router'
import { combatStore } from '../tools/combat'
import { addParty, inCombat, partyOf, rollD20, saveCharacter } from '../tools/party'
import { errorText, useCampaign } from './common'

const CHECKS = [
  ...SKILLS.map((s) => ({ id: `skill:${s.name}`, label: s.name })),
  ...ABILITY_NAMES.map((a) => ({ id: `save:${a}`, label: `${a} save` })),
]

interface GroupResult {
  label: string
  rows: { name: string; total: number; detail: string }[]
}

function groupCheck(party: Entity[], id: string): GroupResult {
  const [kind, name] = id.split(':')
  const label = kind === 'save' ? `${name} save` : name
  const rows = party.map((e) => {
    const bonus = kind === 'save' ? saveBonus(e, name as (typeof ABILITY_NAMES)[number]) : skillBonus(e, name)
    const r = rollD20(e, bonus, label, { toast: false })
    return { name: e.name, total: r.total, detail: r.crit === 'hit' ? 'natural 20' : r.crit === 'miss' ? 'natural 1' : '' }
  })
  return { label, rows: rows.sort((a, b) => b.total - a.total) }
}

export function Party({ cid }: { cid: string }) {
  const { campaign, entities } = useCampaign(cid)
  const fighting = inCombat(combatStore.use())
  const [open, setOpen] = useState<string | null>(null)
  const [resting, setResting] = useState(false)
  const [check, setCheck] = useState(CHECKS.find((c) => c.label === 'Perception')!.id)
  const [result, setResult] = useState<GroupResult | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  if (!campaign) return <NotFound what="campaign" />

  const party = partyOf(cid, entities)
  const newHref = href({ name: 'entityNew', cid, kind: 'character' })
  const gold = party.reduce((sum, e) => sum + totalGp(coins(e)), 0)
  const languages = [
    ...new Set(
      party.flatMap((e) =>
        typeof e.fields.languages === 'string'
          ? e.fields.languages.split(/[,;]/).map((l) => l.trim()).filter(Boolean)
          : [],
      ),
    ),
  ].sort()
  const missing = party.filter((e) => !fighting.has(e.id)).length

  async function longRest() {
    if (!confirm('Long rest for the whole party? Everyone gets full HP, spell slots and Hit Dice back, and loses one level of Exhaustion.')) return
    try {
      for (const e of party) await saveCharacter(e, longRestFields(e))
      setMessage('The party is rested.')
    } catch (err) {
      setMessage(`Couldn't save: ${errorText(err)}`)
    }
  }

  return (
    <>
      <TopBar
        back={{ name: 'campaign', cid }}
        title="Party"
        action={
          <a className="link-btn" href={newHref}>
            + New
          </a>
        }
      />
      <main className="page party">
        {party.length === 0 ? (
          <div className="empty">
            <p className="big-icon">🛡️</p>
            <p>No player characters in {campaign.name} yet.</p>
            <a className="btn" href={newHref}>
              Add a character
            </a>
            <a className="btn secondary" href={href({ name: 'scan', cid })}>
              📷 Scan a character sheet
            </a>
          </div>
        ) : (
          <>
            <ul className="party-list">
              {party.map((e) => {
                const conds = conditions(e)
                const exh = exhaustion(e)
                const casting = spellcasting(e)
                const isOpen = open === e.id
                return (
                  <li key={e.id} className="card party-card">
                    <div className="party-head">
                      <a className="party-name" href={href({ name: 'entity', cid, kind: 'character', id: e.id })}>
                        {e.fields.inspiration === true && <span title="Heroic Inspiration">⭐ </span>}
                        {e.name}
                      </a>
                      <span className="muted">{summary(e)}</span>
                    </div>
                    <button type="button" className="party-hp" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : e.id)}>
                      <HpBar e={e} />
                    </button>
                    <p className="party-stats">
                      <span>AC {typeof e.fields.ac === 'number' ? e.fields.ac : '—'}</span>
                      <span>Passive Perception {passive(e, 'Perception')}</span>
                      {casting && <span>Spell DC {casting.dc}</span>}
                      {fighting.has(e.id) && <span>⚔️ In the fight</span>}
                    </p>
                    {(conds.length > 0 || exh > 0) && (
                      <p className="chips small">
                        {conds.map((c) => (
                          <span key={c} className="chip">
                            {c}
                          </span>
                        ))}
                        {exh > 0 && <span className="chip">Exhaustion {exh}</span>}
                      </p>
                    )}
                    {isOpen && <HpControls e={e} />}
                  </li>
                )
              })}
            </ul>
            <p className="hint">Tap a health bar to deal damage or heal. Tap a name for the full sheet.</p>
            <a className="btn secondary full" href={href({ name: 'scan', cid })}>
              📷 Scan a character sheet
            </a>

            <div className="party-actions">
              <button
                type="button"
                className="btn"
                disabled={missing === 0}
                onClick={() => {
                  const n = addParty(cid)
                  if (!n) setMessage('Everyone is already in the fight.')
                }}
              >
                ⚔️ {missing === 0 ? 'Everyone is in the fight' : `Add ${missing === party.length ? 'the party' : `${missing} more`} to combat`}
              </button>
              <button type="button" className="btn secondary" aria-expanded={resting} onClick={() => setResting(!resting)}>
                ☕ Short rest (everyone)
              </button>
              <button type="button" className="btn secondary" onClick={longRest}>
                🌙 Long rest (everyone)
              </button>
            </div>
            {resting && (
              <section className="card">
                <h3>☕ Short rest</h3>
                <ShortRest
                  ids={party.map((e) => e.id)}
                  onDone={(m) => {
                    setResting(false)
                    setMessage(m)
                  }}
                />
              </section>
            )}
            {message && <p className="notice ok">{message}</p>}

            <section className="card">
              <h3>🎲 Secret group check</h3>
              <p className="hint">Roll for everyone at once, without the players knowing why.</p>
              <div className="check-row">
                <select aria-label="Check" value={check} onChange={(ev) => setCheck(ev.target.value)}>
                  {CHECKS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn" onClick={() => setResult(groupCheck(party, check))}>
                  Roll
                </button>
              </div>
              {result && (
                <ol className="group-result">
                  {result.rows.map((r) => (
                    <li key={r.name}>
                      <strong>{r.total}</strong> {r.name} <small className="muted">{r.detail}</small>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="card">
              <h3>The party at a glance</h3>
              <dl className="sb-lines">
                <dt>Characters</dt>
                <dd>
                  {party.length}, average level {Math.round((party.reduce((s, e) => s + level(e), 0) / party.length) * 10) / 10}
                </dd>
                <dt>Passive Perception</dt>
                <dd>{party.map((e) => `${e.name} ${passive(e, 'Perception')}`).join(', ')}</dd>
                <dt>Passive Insight</dt>
                <dd>{party.map((e) => `${e.name} ${passive(e, 'Insight')}`).join(', ')}</dd>
                <dt>Languages</dt>
                <dd>{languages.join(', ') || '—'}</dd>
                <dt>Party wealth</dt>
                <dd>{Math.round(gold * 100) / 100} gp in coins</dd>
              </dl>
            </section>
          </>
        )}
      </main>
    </>
  )
}
