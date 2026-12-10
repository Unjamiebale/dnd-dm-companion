import { useMemo } from 'react'
import { TopBar } from '../components/TopBar'
import { type RefSection, REF_SECTIONS, href } from '../router'
import { SECTION_LABELS, crLabel, spellLevelLabel, useSrd } from '../srd/srd'
import { persisted } from '../tools/persisted'

// Search and filters are remembered so coming back from a page keeps your place.
const filters = persisted('dmc.refFilters', { query: '', cr: '', type: '', level: '', cls: '', rarity: '' })

interface Row {
  id: string
  name: string
  sub: string
}

function useRows(section: RefSection, f: ReturnType<typeof filters.get>) {
  // Only fetch the list this section needs.
  const monsters = useSrd(section === 'monsters' ? 'monsters' : null)
  const spells = useSrd(section === 'spells' ? 'spells' : null)
  const conditions = useSrd(section === 'conditions' ? 'conditions' : null)
  const items = useSrd(section === 'items' ? 'items' : null)
  const src = { monsters, spells, conditions, items }[section]

  const rows = useMemo((): Row[] | null => {
    const q = f.query.trim().toLowerCase()
    const match = (name: string) => !q || name.toLowerCase().includes(q)
    switch (section) {
      case 'monsters':
        return (
          monsters.data
            ?.filter((m) => match(m.name) && (!f.cr || crLabel(m.cr) === f.cr) && (!f.type || m.type === f.type))
            .map((m) => ({ id: m.id, name: m.name, sub: `CR ${crLabel(m.cr)} · ${m.size} ${m.type}${m.ed ? ' · 2014 rules' : ''}` })) ?? null
        )
      case 'spells':
        return (
          spells.data
            ?.filter((s) => match(s.name) && (!f.level || String(s.level) === f.level) && (!f.cls || s.classes.includes(f.cls)))
            .map((s) => ({ id: s.id, name: s.name, sub: `${spellLevelLabel(s.level)} ${s.school.toLowerCase()}${s.conc ? ' · C' : ''}${s.ritual ? ' · R' : ''}` })) ?? null
        )
      case 'conditions':
        return conditions.data?.filter((c) => match(c.name)).map((c) => ({ id: c.id, name: c.name, sub: '' })) ?? null
      case 'items':
        return (
          items.data
            ?.filter((i) => match(i.name) && (!f.rarity || i.rarity.startsWith(f.rarity)))
            .map((i) => ({ id: i.id, name: i.name, sub: `${i.rarity}${i.attune ? ' · attunement' : ''}` })) ?? null
        )
    }
  }, [section, f, monsters.data, spells.data, conditions.data, items.data])

  const options = useMemo(
    () => ({
      cr: [...new Set(monsters.data?.map((m) => m.cr))].sort((a, b) => a - b).map(crLabel),
      type: [...new Set(monsters.data?.map((m) => m.type))].sort(),
      cls: [...new Set(spells.data?.flatMap((s) => s.classes))].sort(),
    }),
    [monsters.data, spells.data],
  )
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
  const set = (patch: Partial<typeof f>) => filters.set({ ...f, ...patch })
  const { rows, error, options } = useRows(section, f)
  const filtered = section === 'monsters' ? f.cr || f.type : section === 'spells' ? f.level || f.cls : section === 'items' ? f.rarity : ''

  return (
    <>
      <TopBar title="Reference" />
      <main className="page">
        <nav className="segmented" aria-label="Reference sections">
          {REF_SECTIONS.map((s) => (
            <a key={s} href={href({ name: 'ref', section: s })} className={s === section ? 'on' : ''} aria-current={s === section ? 'page' : undefined}>
              {SECTION_LABELS[s]}
            </a>
          ))}
        </nav>

        <input
          type="search"
          className="search"
          placeholder={`Search ${SECTION_LABELS[section].toLowerCase()}…`}
          value={f.query}
          onChange={(e) => set({ query: e.target.value })}
        />

        {section !== 'conditions' && (
          <div className="filters">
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
            {filtered && (
              <button type="button" className="link-btn" onClick={() => set({ cr: '', type: '', level: '', cls: '', rarity: '' })}>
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
            <p className="hint">{rows.length} shown</p>
            <ul className="list compact">
              {rows.map((r) => (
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
          </>
        )}
        <p className="version">
          <a href={href({ name: 'credits' })}>SRD 5.2 · CC-BY-4.0 · credits</a>
        </p>
      </main>
    </>
  )
}
