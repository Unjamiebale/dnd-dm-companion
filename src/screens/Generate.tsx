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

export function Generate({ section }: { section: GenSection }) {
  return (
    <>
      <TopBar title="Generate" />
      <main className="page">
        <nav className="segmented" aria-label="Generators">
          {GEN_SECTIONS.map((g) => (
            <a key={g} href={href({ name: 'gen', section: g })} className={g === section ? 'on' : ''} aria-current={g === section ? 'page' : undefined}>
              {g === 'names' ? 'Names' : 'Loot'}
            </a>
          ))}
        </nav>
        {section === 'names' ? <Names /> : <LootView />}
      </main>
    </>
  )
}
