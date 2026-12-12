import { formatDate } from '../format'
import { ABILITY_NAMES, SKILLS, summary } from './character'
import { ALIGNMENTS, BACKGROUNDS, CLASSES, LANGUAGES, SPECIES, findSpecies } from './options'
import type { Abilities, Entity, FieldValue, Kind, MonsterGroup } from './types'

export type FieldDef = { key: string; label: string; hint?: string } & (
  | { type: 'text' | 'textarea' | 'date' }
  | { type: 'number'; min?: number }
  | { type: 'select'; options: string[] }
  /** Pick from a list, or choose "Other" and type anything. Options may depend on the other fields. */
  | { type: 'choice'; options: readonly string[] | ((fields: Record<string, FieldValue>) => readonly string[]) }
  /** A comma-separated string, built by tapping options or typing extras. */
  | { type: 'tags'; options: readonly string[] }
  | { type: 'check' }
  | { type: 'ref'; to: Kind }
  | { type: 'refs'; to: Kind }
  | { type: 'monsters' }
  | { type: 'abilities' }
  /** Several of a fixed list of options, as a string[]. */
  | { type: 'picks'; options: readonly string[] }
  | { type: 'inventory' }
  /** A character's actions and attacks, as CharAction[]. */
  | { type: 'actions' }
  | { type: 'slots' }
  | { type: 'coins' }
  /** A battle map; edited on the map's own page, not in the form. */
  | { type: 'grid' }
)

/** Conditions a character can have (the SRD list plus Concentrating; Exhaustion has its own field). */
export const CHARACTER_CONDITIONS = [
  'Blinded', 'Charmed', 'Deafened', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible',
  'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious', 'Concentrating',
] as const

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
  character: {
    kind: 'character',
    label: 'Character',
    plural: 'Party',
    icon: '🛡️',
    nameLabel: 'Character name',
    fields: [
      { key: 'player', label: 'Player', type: 'text', hint: 'Who plays them' },
      { key: 'species', label: 'Species', type: 'choice', options: SPECIES.map((s) => s.name) },
      {
        key: 'lineage',
        label: 'Lineage or ancestry',
        type: 'choice',
        options: (f) => findSpecies(f.species)?.lineages?.options ?? [],
      },
      { key: 'class', label: 'Class', type: 'choice', options: CLASSES.map((c) => c.name), hint: 'e.g. Rogue/Wizard' },
      { key: 'level', label: 'Level', type: 'number', min: 1 },
      { key: 'background', label: 'Background', type: 'choice', options: BACKGROUNDS.map((b) => b.name) },
      { key: 'alignment', label: 'Alignment', type: 'choice', options: ALIGNMENTS },
      { key: 'ac', label: 'Armor class', type: 'number', min: 0 },
      { key: 'maxHp', label: 'Hit point maximum', type: 'number', min: 0 },
      { key: 'hp', label: 'Current hit points', type: 'number', min: 0, hint: 'Leave empty for full' },
      { key: 'tempHp', label: 'Temporary hit points', type: 'number', min: 0 },
      { key: 'hitDice', label: 'Hit dice', type: 'text', hint: 'e.g. 3d10' },
      { key: 'hitDiceUsed', label: 'Hit dice spent', type: 'number', min: 0, hint: 'Spent on Short Rests; all back after a Long Rest' },
      { key: 'speed', label: 'Speed', type: 'text', hint: 'e.g. 30 ft.' },
      { key: 'initBonus', label: 'Extra initiative bonus', type: 'number', hint: 'On top of Dexterity, e.g. from the Alert feat' },
      { key: 'abilities', label: 'Ability scores', type: 'abilities' },
      { key: 'saves', label: 'Saving throw proficiencies', type: 'picks', options: ABILITY_NAMES },
      { key: 'skills', label: 'Skill proficiencies', type: 'picks', options: SKILLS.map((s) => s.name) },
      { key: 'expertise', label: 'Expertise (double proficiency)', type: 'picks', options: SKILLS.map((s) => s.name) },
      { key: 'spellAbility', label: 'Spellcasting ability', type: 'select', options: ['Intelligence', 'Wisdom', 'Charisma'] },
      { key: 'languages', label: 'Languages', type: 'tags', options: LANGUAGES },
      { key: 'actions', label: 'Actions & attacks', type: 'actions' },
      { key: 'proficiencies', label: 'Armor, weapon & tool training', type: 'textarea' },
      { key: 'features', label: 'Features & traits', type: 'textarea' },
      { key: 'spells', label: 'Spells', type: 'textarea', hint: 'Prepared spells and slots' },
      { key: 'slotsUsed', label: 'Spell slots used', type: 'slots' },
      { key: 'inventory', label: 'Inventory', type: 'inventory' },
      { key: 'coins', label: 'Coins', type: 'coins' },
      { key: 'conditions', label: 'Conditions', type: 'picks', options: CHARACTER_CONDITIONS },
      { key: 'exhaustion', label: 'Exhaustion level', type: 'number', min: 0 },
      { key: 'inspiration', label: 'Has Heroic Inspiration', type: 'check' },
      { key: 'notes', label: 'Notes', type: 'textarea', hint: 'Backstory, goals, bonds' },
    ],
    subtitle: (e) => join(summary(e), str(e, 'player') && `played by ${str(e, 'player')}`),
  },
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
      { key: 'race', label: 'Species', type: 'choice', options: [...SPECIES.map((s) => s.name), 'Goblin', 'Hobgoblin', 'Kobold', 'Gnoll'] },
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
  map: {
    kind: 'map',
    label: 'Map',
    plural: 'Maps',
    icon: '🧭',
    nameLabel: 'Map name',
    fields: [
      { key: 'width', label: 'Width (squares)', type: 'number', min: 4, hint: '4 to 100; each square is 5 ft.' },
      { key: 'height', label: 'Height (squares)', type: 'number', min: 4 },
      { key: 'location', label: 'Location', type: 'ref', to: 'location' },
      { key: 'grid', label: 'Map', type: 'grid' },
      { key: 'notes', label: 'Notes', type: 'textarea', hint: 'Traps, secret doors, what is where' },
    ],
    subtitle: (e, nameOf) => {
      const g = e.fields.grid as { tokens?: unknown[] } | undefined
      const n = Array.isArray(g?.tokens) ? g.tokens.length : 0
      return join(
        num(e, 'width') !== undefined && `${num(e, 'width')} × ${num(e, 'height') ?? num(e, 'width')} squares`,
        nameOf(str(e, 'location')),
        n > 0 && `${n} token${n === 1 ? '' : 's'}`,
      )
    },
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
    case 'picks':
    case 'inventory':
    case 'actions':
      return Array.isArray(value) && value.length > 0
    case 'coins':
      return typeof value === 'object' && !Array.isArray(value) && Object.values(value).some((n) => typeof n === 'number' && n !== 0)
    case 'grid':
    case 'slots':
      return false
    default:
      return typeof value === 'string' && value.trim() !== ''
  }
}
