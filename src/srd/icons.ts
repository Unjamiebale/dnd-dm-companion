import { useEffect, useState } from 'react'
import type { RefSection } from '../router'

/**
 * A picture for every reference entry: icons from game-icons.net (CC BY 3.0), picked for each monster,
 * spell, magic item, condition and rules page by scripts/build-ref-icons.mjs into public/srd/icons.json.
 */
export interface RefIcons {
  authors: string[]
  /** [name, SVG path on a 512 × 512 square, author index] */
  icons: [string, string, number][]
  pick: Record<IconSection, Record<string, number>>
}

export type IconSection = Exclude<RefSection, 'ask'>

let loading: Promise<RefIcons> | null = null

export function loadRefIcons(): Promise<RefIcons> {
  loading ??= fetch(`${import.meta.env.BASE_URL}srd/icons.json`).then((res) => {
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json() as Promise<RefIcons>
  })
  // Forget failures so the next screen tries again.
  loading.catch(() => (loading = null))
  return loading
}

/** The icons, once loaded; null until then (or if they can't be loaded: the pictures are a nicety). */
export function useRefIcons(): RefIcons | null {
  const [data, setData] = useState<RefIcons | null>(null)
  useEffect(() => {
    let live = true
    loadRefIcons().then(
      (d) => live && setData(d),
      () => {},
    )
    return () => {
      live = false
    }
  }, [])
  return data
}

export interface PickedIcon {
  name: string
  d: string
  author: string
}

export function iconFor(data: RefIcons | null, section: IconSection, id: string): PickedIcon | null {
  const i = data?.pick[section]?.[id] ?? data?.pick[section]?.[id.replace(/-[a-z]+-form$/, '')]
  if (i === undefined || !data) return null
  const [name, d, a] = data.icons[i]
  return { name, d, author: data.authors[a] }
}

/** "dragon-head" → "Dragon head" */
export const iconTitle = (name: string) => name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' ')

// Tile colours: monsters by creature type, spells by school, items by rarity.
const TYPE_TONES: Record<string, string> = {
  aberration: '#5b3f7a', beast: '#6b4a2a', celestial: '#8a7430', construct: '#4d5560', dragon: '#8a2f2a', elemental: '#2f6d7a',
  fey: '#3f7a4a', fiend: '#6e1f22', giant: '#7a5a3a', humanoid: '#5a4a3a', monstrosity: '#6a5a2a', ooze: '#4a6a2a', plant: '#2f5a2f',
  undead: '#3a4a4a',
}
const SCHOOL_TONES: Record<string, string> = {
  abjuration: '#2f5288', conjuration: '#7a5a2a', divination: '#2f6a7a', enchantment: '#7a3a6a', evocation: '#8a3a2a',
  illusion: '#5a3a8a', necromancy: '#2f3d2f', transmutation: '#6a6a2a',
}
const RARITY_TONES: [RegExp, string][] = [
  [/^artifact/, '#8a2a2a'],
  [/^legendary/, '#9a5a1a'],
  [/^very rare/, '#6a3a88'],
  [/^rare/, '#2f5288'],
  [/^uncommon/, '#3d6b3a'],
  [/^common/, '#5a5048'],
]
export const CONDITION_TONE = '#6a3434'
export const RULES_TONE = '#5a4030'

export const monsterTone = (type: string) => TYPE_TONES[Object.keys(TYPE_TONES).find((t) => type.toLowerCase().includes(t)) ?? ''] ?? '#5a4a3a'
export const spellTone = (school: string) => SCHOOL_TONES[school.toLowerCase()] ?? '#5a4030'
export const itemTone = (rarity: string) => RARITY_TONES.find(([re]) => re.test(rarity.toLowerCase()))?.[1] ?? '#2f5288'
