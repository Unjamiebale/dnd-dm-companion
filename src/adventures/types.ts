/**
 * A premade adventure. Everything is original writing; monsters and magic items
 * point at SRD entries by id. Text fields may use **bold** and dice like 2d6.
 *
 * NPCs, locations, monsters, items and encounters each have a `key`. Starting the
 * adventure copies them into a new campaign, and scenes refer to them by key.
 */
export interface Adventure {
  id: string
  title: string
  tagline: string
  /** e.g. "1–2" */
  levels: string
  players: string
  length: string
  /** Set for the holiday adventures: a holiday id from holidays.ts. */
  holiday?: string
  /** Holiday adventures: a longer 'Campaign' (part of the Year of Feasts) or a 'One-shot' for one evening. */
  format?: 'Campaign' | 'One-shot'
  /** What the players get: a short pitch, safe to read out. */
  pitch: string
  /** DM-only: what is really going on. */
  background: string
  /** DM-only: how to run it, scaling, endings. */
  running: string
  npcs: AdvNpc[]
  locations: AdvLocation[]
  monsters: AdvMonster[]
  items: AdvItem[]
  encounters: AdvEncounter[]
  chapters: AdvChapter[]
}

export interface AdvNpc {
  key: string
  name: string
  role: string
  race: string
  attitude: 'Friendly' | 'Indifferent' | 'Hostile'
  location?: string
  appearance: string
  personality: string
  secrets: string
}

export interface AdvLocation {
  key: string
  name: string
  type: string
  parent?: string
  description: string
  notes?: string
}

/** A monster copied from the SRD; `name` renames it (a named villain), `notes` adds to it. */
export interface AdvMonster {
  key: string
  srd: string
  name?: string
  notes?: string
}

export interface AdvItem {
  key: string
  name: string
  /** Copy this SRD magic item's type, rarity and text. */
  srd?: string
  type?: string
  rarity?: 'Mundane' | 'Common' | 'Uncommon' | 'Rare' | 'Very rare' | 'Legendary' | 'Artifact'
  description?: string
}

export interface AdvEncounter {
  key: string
  name: string
  location?: string
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Deadly'
  monsters: { m: string; count: number }[]
  npcs?: string[]
  setup: string
  tactics: string
  treasure?: string[]
}

export interface AdvChapter {
  title: string
  scenes: AdvScene[]
}

export interface AdvCheck {
  /** "Wisdom (Insight)" */
  skill: string
  dc: number
  text: string
}

export interface AdvScene {
  id: string
  title: string
  location?: string
  /** Boxed text to read to the players, one paragraph per entry. */
  read?: string[]
  /** DM notes for the scene. */
  notes: string
  checks?: AdvCheck[]
  npcs?: string[]
  encounter?: string
  treasure?: string
  items?: string[]
  /** Where the party can go next. Empty at the end of the adventure. */
  next: { label: string; to: string }[]
}
