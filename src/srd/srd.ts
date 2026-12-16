import { useEffect, useState } from 'react'
import type { RefSection } from '../router'

export interface SrdBlock {
  n: string
  d: string
  /** A spell's id is empty when it isn't in the SRD 5.2 spell list. */
  spells?: { label: string; list: { id: string; name: string }[] }[]
}

/**
 * Finds a reference entry by id. Shape-changers used to be one entry per form
 * ("werewolf-wolf-form"); those ids now lead to the merged entry ("werewolf").
 */
export function findSrd<T extends { id: string }>(data: T[], id: string): T | undefined {
  return data.find((x) => x.id === id) ?? data.find((x) => x.id === id.replace(/-[a-z]+-form$/, ''))
}

export interface SrdMonster {
  id: string
  name: string
  size: string
  type: string
  align: string
  ac: number
  acNote?: string
  hp: number
  hd: string
  speed: string
  /** STR, DEX, CON, INT, WIS, CHA */
  ab: [number, number, number, number, number, number]
  saves?: string
  skills?: string
  vuln?: string
  res?: string
  imm?: string
  senses: string
  lang: string
  cr: number
  xp: number
  xpLair?: number
  pb: number
  gear?: string
  traits?: SrdBlock[]
  actions?: SrdBlock[]
  bonus?: SrdBlock[]
  reactions?: SrdBlock[]
  legendary?: SrdBlock[]
  /** 2014 for the few monsters taken from SRD 5.1; absent for SRD 5.2. */
  ed?: 2014
  /** The library source (an Open5e document key); absent for the app's own SRD 5.2 data. */
  src?: string
}

export interface SrdSpell {
  id: string
  name: string
  level: number
  school: string
  classes: string[]
  time: string
  ritual?: boolean
  range: string
  comp: string
  dur: string
  conc?: boolean
  desc: string
  higher?: string
  src?: string
}

export interface SrdCondition {
  id: string
  name: string
  desc: string
}

export interface SrdItem {
  id: string
  name: string
  kind: string
  rarity: string
  attune?: boolean
  desc: string
  src?: string
}

interface SrdData {
  monsters: SrdMonster[]
  spells: SrdSpell[]
  conditions: SrdCondition[]
  items: SrdItem[]
}

export type SrdKind = keyof SrdData

const FILES: Record<SrdKind, string> = {
  monsters: 'monsters.json',
  spells: 'spells.json',
  conditions: 'conditions.json',
  items: 'magic-items.json',
}

const cache: { [K in SrdKind]?: Promise<SrdData[K]> } = {}

export function loadSrd<K extends SrdKind>(kind: K): Promise<SrdData[K]> {
  if (!cache[kind]) {
    const p = fetch(`${import.meta.env.BASE_URL}srd/${FILES[kind]}`).then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json() as Promise<SrdData[K]>
    })
    // Forget failures so the next visit tries again.
    p.catch(() => delete cache[kind])
    cache[kind] = p as never
  }
  return cache[kind] as Promise<SrdData[K]>
}

/** SRD list for a screen: null while loading, or when `kind` is null (not needed). */
export function useSrd<K extends SrdKind>(kind: K | null): { data: SrdData[K] | null; error: string | null } {
  const [state, setState] = useState<{ kind: K | null; data: SrdData[K] | null; error: string | null }>({ kind: null, data: null, error: null })
  useEffect(() => {
    if (!kind) return
    let live = true
    loadSrd(kind).then(
      (data) => live && setState({ kind, data, error: null }),
      (err: unknown) => live && setState({ kind, data: null, error: err instanceof Error ? err.message : String(err) }),
    )
    return () => {
      live = false
    }
  }, [kind])
  // Ignore results left over from a different kind.
  return state.kind === kind ? { data: state.data, error: state.error } : { data: null, error: null }
}

export function crLabel(cr: number): string {
  if (cr === 0.125) return '1/8'
  if (cr === 0.25) return '1/4'
  if (cr === 0.5) return '1/2'
  return String(cr)
}

export function parseCr(text: string): number | null {
  const t = text.trim()
  if (/^1\/[248]$/.test(t)) return 1 / Number(t.slice(2))
  return /^\d+$/.test(t) ? Number(t) : null
}

export function spellLevelLabel(level: number): string {
  if (level === 0) return 'Cantrip'
  const suffix = level === 1 ? 'st' : level === 2 ? 'nd' : level === 3 ? 'rd' : 'th'
  return `${level}${suffix} level`
}

export const SECTION_LABELS: Record<RefSection, string> = {
  rules: 'Rules',
  ask: 'Ask',
  monsters: 'Monsters',
  spells: 'Spells',
  items: 'Magic items',
  conditions: 'Conditions',
}

// ---------- the rules and the extra library ----------

/** One page of rules text. */
export interface RulesSection {
  id: string
  /** Chapter id. */
  ch: string
  /** Title. */
  t: string
  /** Where it sits in the chapter ("Combat › Making an Attack"). */
  p: string
  /** The text, in a little Markdown. */
  x: string
  src?: string
}

export interface RulesData {
  chapters: { id: string; title: string }[]
  sections: RulesSection[]
}

export interface LibrarySource {
  key: string
  name: string
  publisher: string
  system: string
  licenses: string[]
  copyright?: string
  author?: string
  link?: string
}

export interface LibraryIndex {
  built: string
  sources: LibrarySource[]
  files: { monsters: string[]; spells: string[]; items: string[]; rules: string[] }
  /** The Open Game License 1.0a, shipped with the content it covers. */
  ogl: string
}

const base = () => `${import.meta.env.BASE_URL}srd/`

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(base() + path)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json() as Promise<T>
}

const once = new Map<string, Promise<unknown>>()
/** Load something once; forget failures so the next visit tries again. */
function memo<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!once.has(key)) {
    const p = load()
    p.catch(() => once.delete(key))
    once.set(key, p)
  }
  return once.get(key) as Promise<T>
}

/** The list of extra sources and their files. An empty library if it can't be loaded. */
export function loadLibraryIndex(): Promise<LibraryIndex> {
  return memo('index', () => getJson<LibraryIndex>('library/index.json'))
}

/** Extra chapters made from the library's feats, species and backgrounds. */
const EXTRA_CHAPTERS = [
  { id: 'more-feats', title: 'More Feats' },
  { id: 'more-species', title: 'More Species' },
  { id: 'more-backgrounds', title: 'More Backgrounds' },
]

async function extras<T>(kind: keyof LibraryIndex['files']): Promise<T[]> {
  const index = await loadLibraryIndex().catch(() => null)
  if (!index) return []
  const lists = await Promise.all(index.files[kind].map((f) => getJson<T[]>(`library/${f}`).catch(() => [] as T[])))
  return lists.flat()
}

export type LibraryKind = 'monsters' | 'spells' | 'items'

/** The app's own SRD 5.2 entries first, then everything from the extra library. */
export function loadLibrary<K extends LibraryKind>(kind: K): Promise<SrdData[K]> {
  return memo(`lib-${kind}`, async () => {
    const [own, original, more] = await Promise.all([
      loadSrd(kind),
      // The app's own artifacts: the SRD has only one. Kept out of loadSrd so random loot never drops them.
      kind === 'items' ? getJson<SrdItem[]>('artifacts.json').catch(() => []) : [],
      extras<SrdData[K][number]>(kind),
    ])
    return [...own, ...original, ...more] as SrdData[K]
  })
}

/** The full SRD 5.2.1 rules, plus feats, species and backgrounds from the library. */
export function loadRules(): Promise<RulesData> {
  return memo('rules', async () => {
    const [own, more] = await Promise.all([getJson<RulesData>('rules.json'), extras<RulesSection>('rules')])
    const used = new Set(more.map((s) => s.ch))
    return { chapters: [...own.chapters, ...EXTRA_CHAPTERS.filter((c) => used.has(c.id))], sections: [...own.sections, ...more] }
  })
}

function useLoaded<T>(key: string | null, load: () => Promise<T>): { data: T | null; error: string | null } {
  const [state, setState] = useState<{ key: string | null; data: T | null; error: string | null }>({ key: null, data: null, error: null })
  useEffect(() => {
    if (!key) return
    let live = true
    load().then(
      (data) => live && setState({ key, data, error: null }),
      (err: unknown) => live && setState({ key, data: null, error: err instanceof Error ? err.message : String(err) }),
    )
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return state.key === key ? { data: state.data, error: state.error } : { data: null, error: null }
}

/** Library list for a screen: null while loading, or when `kind` is null. */
export const useLibrary = <K extends LibraryKind>(kind: K | null) => useLoaded<SrdData[K]>(kind && `lib-${kind}`, () => loadLibrary(kind!))
export const useRules = (on = true) => useLoaded<RulesData>(on ? 'rules' : null, loadRules)
export const useLibraryIndex = () => useLoaded<LibraryIndex>('index', loadLibraryIndex)

/** The `src` of entries written for this app (public/srd/artifacts.json). */
export const ORIGINAL = 'original'

/** "SRD 5.2" for the app's own data, otherwise the source's name. */
export function sourceName(src: string | undefined, index: LibraryIndex | null): string {
  if (!src) return 'SRD 5.2'
  if (src === ORIGINAL) return 'DM Companion originals'
  return index?.sources.find((s) => s.key === src)?.name ?? src
}
