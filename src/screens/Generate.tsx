import { useState } from 'react'
import { SaveToCampaign } from '../components/SaveToCampaign'
import { TopBar } from '../components/TopBar'
import { type Draft, setDraft } from '../data/draft'
import { saveEntity } from '../data/store'
import { type GenSection, GEN_SECTIONS, href, navigate } from '../router'
import { itemFields } from '../srd/convert'
import { useSrd } from '../srd/srd'
import { type Loot, type Tier, TIERS, generateLoot, lootValueGp } from '../tools/loot'
import { NAME_STYLES, type NameStyle, makeName, placeName, tavernName } from '../tools/names'
import { persisted } from '../tools/persisted'
import { StatBlock } from '../components/StatBlock'
import { SpeakButton } from '../components/Speech'
import { CLASSES, SPECIES } from '../data/options'
import { type SrdMonster, crLabel } from '../srd/srd'
import { type GenCharacter, MONSTER_TWISTS, generateCharacter, npcFields } from '../tools/charGen'
import { pick } from '../tools/rng'
import { MonsterActions } from './RefDetail'

type Style = NameStyle | 'tavern' | 'place'
const STYLE_LABELS: [Style, string][] = [
  ...(Object.entries(NAME_STYLES) as [NameStyle, { label: string }][]).map(([k, v]): [Style, string] => [k, v.label]),
  ['tavern', 'Tavern'],
  ['place', 'Place'],
]

const nameState = persisted('dmc.genNames', { style: 'human' as Style, names: [] as string[] })
const lootState = persisted('dmc.genLoot', { kind: 'hoard' as 'individual' | 'hoard', tier: 0 as Tier, loot: null as Loot | null })

function generate(style: Style): string[] {
  const make = style === 'tavern' ? tavernName : style === 'place' ? placeName : () => makeName(style)
  const out = new Set<string>()
  for (let i = 0; i < 30 && out.size < 8; i++) out.add(make())
  return [...out]
}

function Names() {
  const s = nameState.use()
  const [picked, setPicked] = useState<string | null>(null)
  const isPlace = s.style === 'tavern' || s.style === 'place'
  const reroll = (style: Style) => {
    nameState.set({ style, names: generate(style) })
    setPicked(null)
  }

  return (
    <>
      <div className="chip-picker" role="group" aria-label="Name style">
        {STYLE_LABELS.map(([k, label]) => (
          <button key={k} type="button" className={s.style === k ? 'cond on' : 'cond'} aria-pressed={s.style === k} onClick={() => reroll(k)}>
            {label}
          </button>
        ))}
      </div>
      <button type="button" className="btn full" onClick={() => reroll(s.style)}>
        ✨ New names
      </button>
      {s.names.length > 0 && (
        <>
          <ul className="name-list">
            {s.names.map((n) => (
              <li key={n}>
                <button type="button" className={picked === n ? 'on' : ''} aria-pressed={picked === n} onClick={() => setPicked(picked === n ? null : n)}>
                  {n}
                </button>
              </li>
            ))}
          </ul>
          {picked ? (
            <section className="card tools-card">
              <h2>{picked}</h2>
              <SaveToCampaign
                label={isPlace ? 'Save as location' : 'Save as NPC'}
                onSave={(cid) => {
                  const kind = isPlace ? 'location' : 'npc'
                  const fields: Draft['fields'] = isPlace ? { type: s.style === 'tavern' ? 'Tavern' : '' } : {}
                  setDraft({ kind, name: picked, fields })
                  navigate({ name: 'entityNew', cid, kind })
                }}
              />
            </section>
          ) : (
            <p className="hint center">Tap a name to save it to a campaign.</p>
          )}
        </>
      )}
    </>
  )
}

function LootView() {
  const s = lootState.use()
  const items = useSrd('items')
  const [saved, setSaved] = useState<string | null>(null)
  const set = (patch: Partial<typeof s>) => lootState.set({ ...s, ...patch })

  function roll() {
    if (!items.data) return
    set({ loot: generateLoot(s.kind, s.tier, items.data) })
    setSaved(null)
  }

  const coins = s.loot ? (Object.entries(s.loot.coins) as [string, number][]).filter(([, n]) => n > 0) : []

  return (
    <>
      <div className="segmented" role="group" aria-label="Loot type">
        {(['individual', 'hoard'] as const).map((k) => (
          <button key={k} type="button" className={s.kind === k ? 'on' : ''} aria-pressed={s.kind === k} onClick={() => set({ kind: k })}>
            {k === 'individual' ? 'One creature' : 'Treasure hoard'}
          </button>
        ))}
      </div>
      <div className="segmented" role="group" aria-label="Challenge">
        {TIERS.map((t, i) => (
          <button key={t.label} type="button" className={s.tier === i ? 'on' : ''} aria-pressed={s.tier === i} onClick={() => set({ tier: i as Tier })}>
            {t.label}
          </button>
        ))}
      </div>
      <button type="button" className="btn full" disabled={!items.data} onClick={roll}>
        💰 Roll loot
      </button>
      {items.error && <p className="notice error">Couldn't load magic items: {items.error}</p>}

      {s.loot && (
        <section className="card loot">
          <h2>About {lootValueGp(s.loot).toLocaleString()} gp of treasure</h2>
          <ul>
            {coins.length ? (
              <li>{coins.map(([k, n]) => `${n.toLocaleString()} ${k}`).join(', ')}</li>
            ) : (
              <li className="muted">No coins</li>
            )}
            {s.loot.valuables.map((v, i) => (
              <li key={`v${i}`}>{v}</li>
            ))}
            {s.loot.trinkets.map((t, i) => (
              <li key={`t${i}`}>{t}</li>
            ))}
            {s.loot.magic.map((m) => (
              <li key={m.id}>
                ✨ <a href={href({ name: 'refItem', section: 'items', id: m.id })}>{m.name}</a> <span className="muted">({m.rarity})</span>
              </li>
            ))}
          </ul>
          {s.loot.magic.length > 0 && items.data && (
            <>
              <SaveToCampaign
                label={`Save magic item${s.loot.magic.length === 1 ? '' : 's'}`}
                onSave={async (cid) => {
                  const loot = s.loot!
                  for (const m of loot.magic) {
                    const full = items.data!.find((i) => i.id === m.id)
                    if (full) await saveEntity({ campaignId: cid, kind: 'item', name: full.name, fields: itemFields(full) })
                  }
                  setSaved(`Saved ${loot.magic.length} item${loot.magic.length === 1 ? '' : 's'} to the campaign.`)
                }}
              />
              {saved && <p className="notice ok">{saved}</p>}
            </>
          )}
        </section>
      )}
      <p className="hint">Quick loot from this app's own tables, scaled by challenge. Magic items come from the SRD.</p>
    </>
  )
}

const charState = persisted('dmc.genChar', {
  level: 1,
  species: '',
  cls: '',
  scores: 'standard' as 'standard' | 'rolled',
  made: null as GenCharacter | null,
})

const ABILITY_LABELS = [
  ['str', 'STR'],
  ['dex', 'DEX'],
  ['con', 'CON'],
  ['int', 'INT'],
  ['wis', 'WIS'],
  ['cha', 'CHA'],
] as const

function CharacterView() {
  const s = charState.use()
  const set = (patch: Partial<typeof s>) => charState.set({ ...s, ...patch })
  const c = s.made
  // Old saved results from before an update might not have the expected shape.
  const ok = c && c.fields && c.species && c.cls
  const f = ok ? c.fields : null
  const abilities = f?.abilities as Record<string, number> | undefined
  const mod = (n: number) => {
    const m = Math.floor((n - 10) / 2)
    return m >= 0 ? `+${m}` : `${m}`
  }

  return (
    <>
      <div className="gen-options">
        <label className="mini-field">
          <span>Species</span>
          <select value={s.species} onChange={(e) => set({ species: e.target.value })}>
            <option value="">Any</option>
            {SPECIES.map((x) => (
              <option key={x.name}>{x.name}</option>
            ))}
          </select>
        </label>
        <label className="mini-field">
          <span>Class</span>
          <select value={s.cls} onChange={(e) => set({ cls: e.target.value })}>
            <option value="">Any</option>
            {CLASSES.map((x) => (
              <option key={x.name}>{x.name}</option>
            ))}
          </select>
        </label>
        <label className="mini-field">
          <span>Level</span>
          <select value={s.level} onChange={(e) => set({ level: Number(e.target.value) })}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="mini-field">
          <span>Scores</span>
          <select value={s.scores} onChange={(e) => set({ scores: e.target.value as 'standard' | 'rolled' })}>
            <option value="standard">Standard</option>
            <option value="rolled">Roll 4d6</option>
          </select>
        </label>
      </div>
      <button type="button" className="btn full" onClick={() => set({ made: generateCharacter(s) })}>
        🧙 Make a character
      </button>

      {ok && f && (
        <section className="card gen-char">
          <h2>{c.name}</h2>
          <p className="sb-sub">
            {c.species.name}
            {c.lineage && ` (${c.lineage})`} {c.cls.name} {String(f.level)} · {String(f.background)} · {String(f.alignment)}
          </p>
          <dl className="sb-lines">
            <dt>AC</dt>
            <dd>{String(f.ac)}</dd>
            <dt>HP</dt>
            <dd>
              {String(f.maxHp)} ({String(f.hitDice)})
            </dd>
            <dt>Speed</dt>
            <dd>{String(f.speed)}</dd>
          </dl>
          {abilities && (
            <div className="abilities">
              {ABILITY_LABELS.map(([k, l]) => (
                <div key={k} className="ability">
                  <span>{l}</span>
                  <strong>{abilities[k]}</strong>
                  <small>{mod(abilities[k])}</small>
                </div>
              ))}
            </div>
          )}
          <dl className="sb-lines">
            <dt>Skills</dt>
            <dd>{(f.skills as string[]).join(', ')}</dd>
            <dt>Languages</dt>
            <dd>{String(f.languages)}</dd>
          </dl>
          <div className="prose-row">
            <p className="prose">
              {c.appearance}
              {'\n\n'}
              {c.personality}
            </p>
            <SpeakButton text={`${c.name}. ${c.appearance} ${c.personality}`} />
          </div>
          <SaveToCampaign
            label="Save as player character"
            onSave={(cid) => {
              setDraft({ kind: 'character', name: c.name, fields: c.fields })
              navigate({ name: 'entityNew', cid, kind: 'character' })
            }}
          />
          <SaveToCampaign
            label="Save as NPC"
            onSave={(cid) => {
              setDraft({ kind: 'npc', name: c.name, fields: npcFields(c) })
              navigate({ name: 'entityNew', cid, kind: 'npc' })
            }}
          />
          <p className="hint">Saving opens it so you can change anything first. Features, training and spells are filled in on the sheet.</p>
        </section>
      )}
    </>
  )
}

const MONSTER_TYPES = ['Aberration', 'Beast', 'Celestial', 'Construct', 'Dragon', 'Elemental', 'Fey', 'Fiend', 'Giant', 'Humanoid', 'Monstrosity', 'Ooze', 'Plant', 'Undead']
const CR_BANDS: { label: string; min: number; max: number }[] = [
  { label: 'Any', min: 0, max: 30 },
  { label: 'CR 0–1', min: 0, max: 1 },
  { label: 'CR 2–4', min: 2, max: 4 },
  { label: 'CR 5–10', min: 5, max: 10 },
  { label: 'CR 11+', min: 11, max: 30 },
]
const monsterState = persisted('dmc.genMonster', { band: 1, type: '', id: '', twist: '' })

function MonsterView() {
  const s = monsterState.use()
  const monsters = useSrd('monsters')
  const set = (patch: Partial<typeof s>) => monsterState.set({ ...s, ...patch })
  const band = CR_BANDS[s.band] ?? CR_BANDS[0]
  const matches = (monsters.data ?? []).filter(
    (m) => m.cr >= band.min && m.cr <= band.max && (!s.type || m.type.toLowerCase().includes(s.type.toLowerCase())),
  )
  const m: SrdMonster | undefined = monsters.data?.find((x) => x.id === s.id)

  return (
    <>
      <div className="segmented" role="group" aria-label="Challenge">
        {CR_BANDS.map((b, i) => (
          <button key={b.label} type="button" className={s.band === i ? 'on' : ''} aria-pressed={s.band === i} onClick={() => set({ band: i })}>
            {b.label}
          </button>
        ))}
      </div>
      <label className="mini-field wide">
        <span>Type</span>
        <select value={s.type} onChange={(e) => set({ type: e.target.value })}>
          <option value="">Any type</option>
          {MONSTER_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <button
        type="button"
        className="btn full"
        disabled={!matches.length}
        onClick={() => set({ id: pick(matches).id, twist: pick(MONSTER_TWISTS) })}
      >
        🐉 {matches.length || !monsters.data ? 'Find a monster' : 'No monsters match'}
      </button>
      {monsters.error && <p className="notice error">Couldn't load monsters: {monsters.error}</p>}
      {monsters.data && <p className="hint center">{matches.length} monsters to pick from.</p>}

      {m && (
        <>
          <section className="card">
            <h2>
              <a href={href({ name: 'refItem', section: 'monsters', id: m.id })}>{m.name}</a> <span className="muted">CR {crLabel(m.cr)}</span>
            </h2>
            <p className="twist">
              <strong>Twist:</strong> {s.twist}
            </p>
            <StatBlock m={m} />
          </section>
          <MonsterActions m={m} />
        </>
      )}
    </>
  )
}

const GEN_LABELS: Record<GenSection, string> = { names: 'Names', character: 'People', monster: 'Monsters', loot: 'Loot' }

export function Generate({ section }: { section: GenSection }) {
  return (
    <>
      <TopBar title="Generate" />
      <main className="page">
        <nav className="segmented" aria-label="Generators">
          {GEN_SECTIONS.map((g) => (
            <a key={g} href={href({ name: 'gen', section: g })} className={g === section ? 'on' : ''} aria-current={g === section ? 'page' : undefined}>
              {GEN_LABELS[g]}
            </a>
          ))}
        </nav>
        {section === 'names' ? <Names /> : section === 'character' ? <CharacterView /> : section === 'monster' ? <MonsterView /> : <LootView />}
      </main>
    </>
  )
}
