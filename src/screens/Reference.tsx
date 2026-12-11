import { useMemo, useState } from 'react'
import { TopBar } from '../components/TopBar'
import { type RefSection, REF_SECTIONS, href } from '../router'
import { type LibraryIndex, SECTION_LABELS, crLabel, sourceName, spellLevelLabel, useLibrary, useLibraryIndex, useRules, useSrd } from '../srd/srd'
import { persisted } from '../tools/persisted'
import { RulesAsk } from './RulesAsk'

// Search and filters are remembered so coming back from a page keeps your place.
const NO_FILTERS = { query: '', cr: '', type: '', level: '', cls: '', rarity: '', src: '', ch: '' }
// Older saves lack the newer filters; fill them in.
const filters = persisted('dmc.refFilters', NO_FILTERS, (raw) => (raw && typeof raw === 'object' ? { ...NO_FILTERS, ...raw } : null))
type Filters = ReturnType<typeof filters.get>

/** How many rows to draw at first; long lists grow with "Show more". */
const PAGE = 150

interface Row {
  id: string
  name: string
  sub: string
}

/** "official" means the Wizards of the Coast SRDs (5.2, and 5.1 for older entries). */
const official = (src: string | undefined) => !src || src === 'srd-2014'
const srcOk = (f: Filters, src: string | undefined) => !f.src || (f.src === 'official' ? official(src) : src === f.src)
const srcNote = (src: string | undefined, index: LibraryIndex | null) => (src ? ` · ${sourceName(src, index)}` : '')

function useRows(section: RefSection, f: Filters) {
  // Only fetch the list this section needs.
  const monsters = useLibrary(section === 'monsters' ? 'monsters' : null)
  const spells = useLibrary(section === 'spells' ? 'spells' : null)
  const items = useLibrary(section === 'items' ? 'items' : null)
  const conditions = useSrd(section === 'conditions' ? 'conditions' : null)
  const rules = useRules(section === 'rules')
  const index = useLibraryIndex().data
  const src = section === 'ask' ? { error: null } : { monsters, spells, conditions, items, rules }[section]

  const rows = useMemo((): Row[] | null => {
    const q = f.query.trim().toLowerCase()
    const match = (name: string) => !q || name.toLowerCase().includes(q)
    switch (section) {
      case 'rules': {
        if (!rules.data) return null
        const chapter = new Map(rules.data.chapters.map((c) => [c.id, c.title]))
        const list = rules.data.sections.filter((s) => (!f.ch || s.ch === f.ch) && srcOk(f, s.src))
        const row = (s: (typeof list)[number]) => ({ id: s.id, name: s.t, sub: [chapter.get(s.ch), s.p].filter(Boolean).join(' › ') + srcNote(s.src, index) })
        if (!q) return list.map(row)
        // Titles first, then pages that mention the words.
        const words = q.split(/\s+/).filter((w) => w.length > 1)
        const inTitle = list.filter((s) => s.t.toLowerCase().includes(q))
        const inText = q.length >= 3 ? list.filter((s) => !inTitle.includes(s) && words.every((w) => s.x.toLowerCase().includes(w))) : []
        return [...inTitle.map(row), ...inText.map((s) => ({ ...row(s), sub: `Mentioned in · ${row(s).sub}` }))]
      }
      case 'monsters':
        return (
          monsters.data
            ?.filter((m) => match(m.name) && (!f.cr || crLabel(m.cr) === f.cr) && (!f.type || m.type === f.type) && srcOk(f, m.src))
            .map((m) => ({ id: m.id, name: m.name, sub: `CR ${crLabel(m.cr)} · ${m.size} ${m.type}${m.ed ? ' · 2014 rules' : ''}${srcNote(m.src, index)}` })) ?? null
        )
      case 'spells':
        return (
          spells.data
            ?.filter((s) => match(s.name) && (!f.level || String(s.level) === f.level) && (!f.cls || s.classes.includes(f.cls)) && srcOk(f, s.src))
            .map((s) => ({ id: s.id, name: s.name, sub: `${spellLevelLabel(s.level)} ${s.school.toLowerCase()}${s.conc ? ' · C' : ''}${s.ritual ? ' · R' : ''}${srcNote(s.src, index)}` })) ?? null
        )
      case 'conditions':
        return conditions.data?.filter((c) => match(c.name)).map((c) => ({ id: c.id, name: c.name, sub: '' })) ?? null
      case 'items':
        return (
          items.data
            ?.filter((i) => match(i.name) && (!f.rarity || i.rarity.toLowerCase().startsWith(f.rarity.toLowerCase())) && srcOk(f, i.src))
            .map((i) => ({ id: i.id, name: i.name, sub: `${i.rarity}${i.attune ? ' · attunement' : ''}${srcNote(i.src, index)}` })) ?? null
        )
      case 'ask':
        return []
    }
  }, [section, f, monsters.data, spells.data, conditions.data, items.data, rules.data, index])

  const options = useMemo(() => {
    const list = { monsters: monsters.data, spells: spells.data, items: items.data, rules: rules.data?.sections }[section as 'monsters'] as { src?: string }[] | undefined
    const used = [...new Set((list ?? []).map((x) => x.src).filter((s): s is string => !!s && !official(s)))]
    return {
      cr: [...new Set(monsters.data?.map((m) => m.cr))].sort((a, b) => a - b).map(crLabel),
      type: [...new Set(monsters.data?.map((m) => m.type))].sort(),
      cls: [...new Set(spells.data?.flatMap((s) => s.classes))].sort(),
      chapters: rules.data?.chapters ?? [],
      sources: used.map((key) => ({ key, name: sourceName(key, index) })).sort((a, b) => a.name.localeCompare(b.name)),
    }
  }, [section, monsters.data, spells.data, items.data, rules.data, index])
  return { rows, error: src.error, options }
}

function Filter({ label, value, options, onChange, format = (o: string) => o }: { label: string; value: string; options: string[]; onChange: (v: string) => void; format?: (o: string) => string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={value ? 'filter on' : 'filter'}>
      <option value="">{label}: all</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {format(o)}
        </option>
      ))}
    </select>
  )
}

export function Reference({ section }: { section: RefSection }) {
  const f = filters.use()
  const set = (patch: Partial<Filters>) => filters.set({ ...f, ...patch })
  const { rows, error, options } = useRows(section, f)
  const [shown, setShown] = useState({ key: '', n: PAGE })
  const key = `${section}|${JSON.stringify(f)}`
  const limit = shown.key === key ? shown.n : PAGE
  const hasSource = section !== 'conditions' && section !== 'ask'
  const filtered = (section === 'monsters' ? f.cr || f.type : section === 'spells' ? f.level || f.cls : section === 'items' ? f.rarity : section === 'rules' ? f.ch : '') || (hasSource && f.src)
  const sourceNames = new Map(options.sources.map((s) => [s.key, s.name]))

  return (
    <>
      <TopBar title="Reference" />
      <main className="page">
        <nav className="segmented grid3" aria-label="Reference sections">
          {REF_SECTIONS.map((s) => (
            <a key={s} href={href({ name: 'ref', section: s })} className={s === section ? 'on' : ''} aria-current={s === section ? 'page' : undefined}>
              {SECTION_LABELS[s]}
            </a>
          ))}
        </nav>

        {section === 'ask' ? (
          <RulesAsk />
        ) : (
          <>
            <input
              type="search"
              className="search"
              placeholder={section === 'rules' ? 'Search the rules…' : `Search ${SECTION_LABELS[section].toLowerCase()}…`}
              value={f.query}
              onChange={(e) => set({ query: e.target.value })}
            />

            {section !== 'conditions' && (
              <div className="filters">
                {section === 'rules' && (
                  <Filter label="Chapter" value={f.ch} options={options.chapters.map((c) => c.id)} onChange={(ch) => set({ ch })} format={(id) => options.chapters.find((c) => c.id === id)?.title ?? id} />
                )}
                {section === 'monsters' && (
                  <>
                    <Filter label="CR" value={f.cr} options={options.cr} onChange={(cr) => set({ cr })} />
                    <Filter label="Type" value={f.type} options={options.type} onChange={(type) => set({ type })} />
                  </>
                )}
                {section === 'spells' && (
                  <>
                    <Filter label="Level" value={f.level} options={['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']} onChange={(level) => set({ level })} format={(o) => spellLevelLabel(Number(o))} />
                    <Filter label="Class" value={f.cls} options={options.cls} onChange={(cls) => set({ cls })} />
                  </>
                )}
                {section === 'items' && (
                  <Filter label="Rarity" value={f.rarity} options={['Common', 'Uncommon', 'Rare', 'Very Rare', 'Legendary', 'Artifact']} onChange={(rarity) => set({ rarity })} />
                )}
                {hasSource && options.sources.length > 0 && (
                  <Filter
                    label="Source"
                    value={f.src}
                    options={['official', ...options.sources.map((s) => s.key)]}
                    onChange={(src) => set({ src })}
                    format={(k) => (k === 'official' ? 'Official rules (SRD)' : (sourceNames.get(k) ?? k))}
                  />
                )}
                {filtered && (
                  <button type="button" className="link-btn" onClick={() => set({ cr: '', type: '', level: '', cls: '', rarity: '', src: '', ch: '' })}>
                    Clear
                  </button>
                )}
              </div>
            )}

            {error ? (
              <p className="notice error">Couldn't load the reference: {error}. Connect to the internet once so the app can save it for offline use.</p>
            ) : !rows ? (
              <p className="muted">Loading…</p>
            ) : rows.length === 0 ? (
              <p className="empty">Nothing matches.</p>
            ) : (
              <>
                <p className="hint">
                  {rows.length.toLocaleString()} {rows.length > limit ? `found · showing ${limit}` : 'shown'}
                </p>
                <ul className="list compact">
                  {rows.slice(0, limit).map((r) => (
                    <li key={r.id}>
                      <a className="row" href={href({ name: 'refItem', section, id: r.id })}>
                        <span className="row-main">
                          <span className="row-title">{r.name}</span>
                          {r.sub && <span className="row-sub">{r.sub}</span>}
                        </span>
                        <span className="chev">›</span>
                      </a>
                    </li>
                  ))}
                </ul>
                {rows.length > limit && (
                  <button type="button" className="btn secondary full" onClick={() => setShown({ key, n: limit + PAGE * 2 })}>
                    Show more
                  </button>
                )}
              </>
            )}
          </>
        )}
        <p className="version">
          <a href={href({ name: 'credits' })}>SRD 5.2.1 (CC-BY-4.0) · Open5e library (OGL 1.0a / CC-BY-4.0) · credits</a>
        </p>
      </main>
    </>
  )
}
