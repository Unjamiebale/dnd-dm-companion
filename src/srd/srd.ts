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
  monsters: 'Monsters',
  spells: 'Spells',
  conditions: 'Conditions',
  items: 'Magic items',
}
