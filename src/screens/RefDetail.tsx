import { useState } from 'react'
import { AddSpell } from '../components/AddSpell'
import { RulesDoc } from '../components/RulesDoc'
import { RulesText } from '../components/RulesText'
import { SaveToCampaign } from '../components/SaveToCampaign'
import { StatBlock } from '../components/StatBlock'
import { TopBar } from '../components/TopBar'
import { IconCredit, RefIcon } from '../components/RefIcon'
import { CONDITION_TONE, RULES_TONE, itemTone, monsterTone, spellTone } from '../srd/icons'
import { setDraft } from '../data/draft'
import { saveEntity } from '../data/store'
import { type RefSection, href, navigate } from '../router'
import { type HpMode, itemFields, srdToCombatant, srdToMonsterFields } from '../srd/convert'
import { SECTION_LABELS, findSrd, type SrdItem, type SrdMonster, type SrdSpell, sourceName, spellLevelLabel, useLibrary, useLibraryIndex, useRules, useSrd } from '../srd/srd'
import { addToCombat } from '../tools/combatActions'

export function MonsterActions({ m }: { m: SrdMonster }) {
  const [count, setCount] = useState(1)
  const [hpMode, setHpMode] = useState<HpMode>('average')
  return (
    <section className="card tools-card">
      <h2>Use this monster</h2>
      <div className="add-row">
        <select aria-label="How many" value={count} onChange={(e) => setCount(Number(e.target.value))}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <select aria-label="Hit points" value={hpMode} onChange={(e) => setHpMode(e.target.value as HpMode)}>
          <option value="average">Average HP</option>
          <option value="rolled">Roll HP</option>
        </select>
        <button type="button" className="btn" onClick={() => addToCombat(Array.from({ length: count }, () => srdToCombatant(m, hpMode)))}>
          ⚔️ Add to combat
        </button>
      </div>
      <SaveToCampaign
        label="Copy"
        onSave={(cid) => {
          setDraft({ kind: 'monster', name: m.name, fields: srdToMonsterFields(m) })
          navigate({ name: 'entityNew', cid, kind: 'monster' })
        }}
      />
      <p className="hint">Copying opens it in your campaign so you can change it before saving.</p>
    </section>
  )
}

function SpellCard({ s }: { s: SrdSpell }) {
  return (
    <article>
      <p className="sb-sub">
        {s.level === 0 ? `${s.school} cantrip` : `${spellLevelLabel(s.level)} ${s.school.toLowerCase()}`}
        {s.ritual && ' (ritual)'}
      </p>
      <dl className="sb-lines">
        <dt>Casting time</dt>
        <dd>{s.time}</dd>
        <dt>Range</dt>
        <dd>{s.range}</dd>
        <dt>Components</dt>
        <dd>{s.comp}</dd>
        <dt>Duration</dt>
        <dd>
          {s.conc && 'Concentration, '}
          {s.dur}
        </dd>
        <dt>Classes</dt>
        <dd>{s.classes.join(', ')}</dd>
      </dl>
      <RulesDoc text={s.desc} label={s.name} />
      {s.higher && (
        <>
          <h3>Using a higher-level spell slot</h3>
          <RulesDoc text={s.higher} label={s.name} />
        </>
      )}
    </article>
  )
}

function ItemCard({ i }: { i: SrdItem }) {
  const [saved, setSaved] = useState<string | null>(null)
  return (
    <article>
      <p className="sb-sub">
        {i.kind}, {i.rarity.toLowerCase()}
        {i.attune && ' (requires attunement)'}
      </p>
      <RulesDoc text={i.desc} label={i.name} />
      <section className="card tools-card">
        <SaveToCampaign
          label="Save item"
          onSave={async (cid) => {
            await saveEntity({ campaignId: cid, kind: 'item', name: i.name, fields: itemFields(i) })
            setSaved('Saved to the campaign’s items.')
          }}
        />
        {saved && <p className="notice ok">{saved}</p>}
      </section>
    </article>
  )
}


function RulesPage({ id }: { id: string }) {
  const { data, error } = useRules()
  const index = useLibraryIndex().data
  if (error) return <p className="notice error">Couldn't load the rules: {error}</p>
  if (!data) return <p className="muted">Loading…</p>
  const at = data.sections.findIndex((s) => s.id === id)
  const page = data.sections[at]
  if (!page) return <p className="empty">Not found.</p>
  const chapter = data.chapters.find((c) => c.id === page.ch)
  const prev = data.sections[at - 1]?.ch === page.ch ? data.sections[at - 1] : undefined
  const next = data.sections[at + 1]?.ch === page.ch ? data.sections[at + 1] : undefined
  return (
    <>
      <div className="entry-head">
        <RefIcon section="rules" id={page.id} tone={RULES_TONE} big />
        <div>
          <h2 className="entity-name">{page.t}</h2>
          <p className="crumbs">{[chapter?.title, page.p].filter(Boolean).join(' › ')}</p>
        </div>
      </div>
      <RulesDoc text={page.x} label={page.t} />
      <nav className="page-nav" aria-label="More in this chapter">
        {prev ? <a href={href({ name: 'refItem', section: 'rules', id: prev.id })}>‹ {prev.t}</a> : <span />}
        {next ? <a href={href({ name: 'refItem', section: 'rules', id: next.id })}>{next.t} ›</a> : <span />}
      </nav>
      <p className="source-note">Source: {page.src ? sourceName(page.src, index) : 'System Reference Document 5.2.1'}</p>
      <IconCredit section="rules" id={page.id} />
    </>
  )
}

export function RefDetail({ section, id }: { section: RefSection; id: string }) {
  const back = { name: 'ref' as const, section }
  return (
    <>
      <TopBar back={back} title={SECTION_LABELS[section]} />
      <main className="page">{section === 'rules' ? <RulesPage id={id} /> : section === 'ask' ? null : <EntryPage section={section} id={id} />}</main>
    </>
  )
}

function EntryPage({ section, id }: { section: 'monsters' | 'spells' | 'items' | 'conditions'; id: string }) {
  const lib = useLibrary(section === 'conditions' ? null : section)
  const conds = useSrd(section === 'conditions' ? 'conditions' : null)
  const index = useLibraryIndex().data
  const { data, error } = section === 'conditions' ? conds : lib
  const entry = data && findSrd<(typeof data)[number]>(data, id)
  const src = entry && 'src' in entry ? entry.src : undefined
  return (
    <>
      {error && <p className="notice error">Couldn't load the reference: {error}</p>}
      {!data && !error && <p className="muted">Loading…</p>}
      {data && !entry && <p className="empty">Not found.</p>}
      {entry && (
        <>
          <div className="entry-head">
            <RefIcon section={section} id={entry.id} tone={toneOf(section, entry)} big />
            <h2 className="entity-name">{entry.name}</h2>
          </div>
          {section === 'monsters' && (
            <>
              <StatBlock m={entry as SrdMonster} />
              <MonsterActions m={entry as SrdMonster} />
            </>
          )}
          {section === 'spells' && (
            <>
              <SpellCard s={entry as SrdSpell} />
              <AddSpell spell={entry as SrdSpell} />
            </>
          )}
          {section === 'conditions' && <RulesText text={(entry as { desc: string }).desc} />}
          {section === 'items' && <ItemCard i={entry as SrdItem} />}
          <p className="hint">Tap any dice or bonus to roll it.</p>
          {section !== 'conditions' && <p className="source-note">Source: {src ? sourceName(src, index) : 'System Reference Document 5.2'}</p>}
          <IconCredit section={section} id={entry.id} />
        </>
      )}
    </>
  )
}

function toneOf(section: 'monsters' | 'spells' | 'items' | 'conditions', entry: SrdMonster | SrdSpell | SrdItem | { id: string }): string {
  if (section === 'monsters') return monsterTone((entry as SrdMonster).type)
  if (section === 'spells') return spellTone((entry as SrdSpell).school)
  if (section === 'items') return itemTone((entry as SrdItem).rarity)
  return CONDITION_TONE
}
