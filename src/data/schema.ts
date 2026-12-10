import { formatDate } from '../format'
import type { Abilities, Entity, FieldValue, Kind, MonsterGroup } from './types'

export type FieldDef = { key: string; label: string; hint?: string } & (
  | { type: 'text' | 'textarea' | 'date' }
  | { type: 'number'; min?: number }
  | { type: 'select'; options: string[] }
  | { type: 'check' }
  | { type: 'ref'; to: Kind }
  | { type: 'refs'; to: Kind }
  | { type: 'monsters' }
  | { type: 'abilities' }
)

export interface KindDef {
  kind: Kind
  label: string
  plural: string
  icon: string
  nameLabel: string
  fields: FieldDef[]
  /** One-line summary shown under the name in lists. */
  subtitle: (e: Entity, nameOf: (id: string) => string | undefined) => string
  /** Lists sort by this, then by name. */
  sortKey?: (e: Entity) => number
}

const join = (...parts: (string | false | undefined | null)[]) => parts.filter(Boolean).join(' · ')
const str = (e: Entity, key: string) => (typeof e.fields[key] === 'string' ? (e.fields[key] as string) : '')
const num = (e: Entity, key: string) => (typeof e.fields[key] === 'number' ? (e.fields[key] as number) : undefined)

export const KIND_DEFS: Record<Kind, KindDef> = {
  session: {
    kind: 'session',
    label: 'Session',
    plural: 'Sessions',
    icon: '📅',
    nameLabel: 'Title',
    fields: [
      { key: 'number', label: 'Session #', type: 'number', min: 0 },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: ['Planned', 'Played'] },
      { key: 'plan', label: 'Plan / prep', type: 'textarea', hint: 'Hooks, scenes, things to remember' },
      { key: 'locations', label: 'Locations', type: 'refs', to: 'location' },
      { key: 'npcs', label: 'NPCs', type: 'refs', to: 'npc' },
      { key: 'encounters', label: 'Encounters', type: 'refs', to: 'encounter' },
      { key: 'recap', label: 'Recap', type: 'textarea', hint: 'What actually happened' },
    ],
    subtitle: (e) => join(num(e, 'number') !== undefined && `#${num(e, 'number')}`, str(e, 'date') && formatDate(str(e, 'date')), str(e, 'status')),
    sortKey: (e) => num(e, 'number') ?? Number.MAX_SAFE_INTEGER,
  },
  location: {
    kind: 'location',
    label: 'Location',
    plural: 'Locations',
    icon: '🗺️',
    nameLabel: 'Name',
    fields: [
      { key: 'type', label: 'Type', type: 'text', hint: 'Town, dungeon, forest…' },
      { key: 'parent', label: 'Inside', type: 'ref', to: 'location' },
      { key: 'description', label: 'Description', type: 'textarea', hint: 'Read-aloud text or what players see' },
      { key: 'notes', label: 'DM notes', type: 'textarea' },
    ],
    subtitle: (e, nameOf) => join(str(e, 'type'), nameOf(str(e, 'parent')) && `in ${nameOf(str(e, 'parent'))}`),
  },
  npc: {
    kind: 'npc',
    label: 'NPC',
    plural: 'NPCs',
    icon: '🧑',
    nameLabel: 'Name',
    fields: [
      { key: 'role', label: 'Role', type: 'text', hint: 'Innkeeper, villain, quest giver…' },
      { key: 'race', label: 'Species', type: 'text' },
      { key: 'location', label: 'Found at', type: 'ref', to: 'location' },
      { key: 'attitude', label: 'Attitude', type: 'select', options: ['Friendly', 'Indifferent', 'Hostile'] },
      { key: 'appearance', label: 'Appearance', type: 'textarea' },
      { key: 'personality', label: 'Personality & voice', type: 'textarea' },
      { key: 'secrets', label: 'Secrets / DM notes', type: 'textarea' },
    ],
    subtitle: (e, nameOf) => join(str(e, 'role'), nameOf(str(e, 'location')), str(e, 'attitude')),
  },
  monster: {
    kind: 'monster',
    label: 'Monster',
    plural: 'Monsters',
    icon: '🐉',
    nameLabel: 'Name',
    fields: [
      { key: 'size', label: 'Size', type: 'select', options: ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan'] },
      { key: 'type', label: 'Type', type: 'text', hint: 'Beast, Undead, Humanoid…' },
      { key: 'cr', label: 'Challenge rating', type: 'text', hint: 'e.g. 1/4, 3' },
      { key: 'ac', label: 'Armor class', type: 'number', min: 0 },
      { key: 'hp', label: 'Hit points', type: 'number', min: 0 },
      { key: 'hitDice', label: 'Hit dice', type: 'text', hint: 'e.g. 2d6 + 2' },
      { key: 'speed', label: 'Speed', type: 'text', hint: 'e.g. 30 ft., fly 60 ft.' },
      { key: 'abilities', label: 'Ability scores', type: 'abilities' },
      { key: 'senses', label: 'Skills, senses, languages', type: 'textarea' },
      { key: 'traits', label: 'Traits', type: 'textarea' },
      { key: 'actions', label: 'Actions', type: 'textarea' },
      { key: 'notes', label: 'DM notes', type: 'textarea' },
    ],
    subtitle: (e) =>
      join(
        str(e, 'cr') && `CR ${str(e, 'cr')}`,
        [str(e, 'size'), str(e, 'type')].filter(Boolean).join(' '),
        num(e, 'ac') !== undefined && `AC ${num(e, 'ac')}`,
        num(e, 'hp') !== undefined && `HP ${num(e, 'hp')}`,
      ),
  },
  encounter: {
    kind: 'encounter',
    label: 'Encounter',
    plural: 'Encounters',
    icon: '⚔️',
    nameLabel: 'Name',
    fields: [
      { key: 'location', label: 'Location', type: 'ref', to: 'location' },
      { key: 'difficulty', label: 'Difficulty', type: 'select', options: ['Easy', 'Medium', 'Hard', 'Deadly'] },
      { key: 'monsters', label: 'Monsters', type: 'monsters' },
      { key: 'npcs', label: 'NPCs involved', type: 'refs', to: 'npc' },
      { key: 'setup', label: 'Setup', type: 'textarea', hint: 'Terrain, positions, how it starts' },
      { key: 'tactics', label: 'Tactics / notes', type: 'textarea' },
      { key: 'treasure', label: 'Treasure', type: 'refs', to: 'item' },
    ],
    subtitle: (e, nameOf) => {
      const groups = Array.isArray(e.fields.monsters) ? (e.fields.monsters as MonsterGroup[]) : []
      const total = groups.reduce((n, g) => n + (g.count || 0), 0)
      return join(str(e, 'difficulty'), nameOf(str(e, 'location')), total > 0 && `${total} monster${total === 1 ? '' : 's'}`)
    },
  },
  item: {
    kind: 'item',
    label: 'Item',
    plural: 'Items',
    icon: '💎',
    nameLabel: 'Name',
    fields: [
      { key: 'type', label: 'Type', type: 'text', hint: 'Weapon, potion, wondrous item…' },
      { key: 'rarity', label: 'Rarity', type: 'select', options: ['Mundane', 'Common', 'Uncommon', 'Rare', 'Very rare', 'Legendary', 'Artifact'] },
      { key: 'attunement', label: 'Requires attunement', type: 'check' },
      { key: 'value', label: 'Value', type: 'text', hint: 'e.g. 50 gp' },
      { key: 'holder', label: 'Held by', type: 'ref', to: 'npc' },
      { key: 'location', label: 'Found at', type: 'ref', to: 'location' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
    subtitle: (e) => join(str(e, 'type'), str(e, 'rarity'), e.fields.attunement === true && 'attunement', str(e, 'value')),
  },
  note: {
    kind: 'note',
    label: 'Note',
    plural: 'Notes',
    icon: '📜',
    nameLabel: 'Title',
    fields: [
      { key: 'pinned', label: 'Pin to campaign page', type: 'check' },
      { key: 'tags', label: 'Tags', type: 'text', hint: 'Comma separated, e.g. lore, plot' },
      { key: 'body', label: 'Note', type: 'textarea' },
    ],
    subtitle: (e) => join(e.fields.pinned === true && '📌 pinned', str(e, 'tags')),
  },
}

export const ABILITY_KEYS = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const

export function abilityMod(score: number): string {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

export function defaultAbilities(): Abilities {
  return { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
}

/** Ids of other entities this field value points at. */
export function refsInField(def: FieldDef, value: FieldValue | undefined): string[] {
  if (value == null) return []
  if (def.type === 'ref') return typeof value === 'string' && value ? [value] : []
  if (def.type === 'refs') return Array.isArray(value) ? (value as unknown[]).filter((v): v is string => typeof v === 'string') : []
  if (def.type === 'monsters') return Array.isArray(value) ? (value as MonsterGroup[]).map((g) => g?.monsterId).filter(Boolean) : []
  return []
}

/** Copy of the entity with every reference to `targetId` removed, or null if it had none. */
export function withoutRef(entity: Entity, targetId: string): Entity | null {
  let changed = false
  const fields = { ...entity.fields }
  for (const def of KIND_DEFS[entity.kind].fields) {
    if (!refsInField(def, fields[def.key]).includes(targetId)) continue
    changed = true
    if (def.type === 'ref') fields[def.key] = ''
    else if (def.type === 'refs') fields[def.key] = (fields[def.key] as string[]).filter((id) => id !== targetId)
    else if (def.type === 'monsters') fields[def.key] = (fields[def.key] as MonsterGroup[]).filter((g) => g.monsterId !== targetId)
  }
  return changed ? { ...entity, fields } : null
}

/** True if the field holds something worth showing. */
export function hasValue(def: FieldDef, value: FieldValue | undefined): boolean {
  if (value == null) return false
  switch (def.type) {
    case 'check':
      return value === true
    case 'number':
      return typeof value === 'number' && Number.isFinite(value)
    case 'abilities':
      return typeof value === 'object'
    case 'refs':
    case 'monsters':
      return Array.isArray(value) && value.length > 0
    default:
      return typeof value === 'string' && value.trim() !== ''
  }
}
