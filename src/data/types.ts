export const KINDS = ['character', 'session', 'location', 'npc', 'monster', 'encounter', 'item', 'note', 'map'] as const
export type Kind = (typeof KINDS)[number]

export function isKind(value: unknown): value is Kind {
  return typeof value === 'string' && (KINDS as readonly string[]).includes(value)
}

export interface Campaign {
  id: string
  name: string
  description: string
  createdAt: number
  updatedAt: number
  /** Set when the campaign was started from a premade adventure. */
  adventure?: AdventureRun
}

/** Where the DM is in a premade adventure. */
export interface AdventureRun {
  /** The adventure's id (see src/adventures). */
  id: string
  /** The scene open now. */
  scene: string
  /** Scenes the DM has opened, in the order first opened. */
  visited: string[]
  /** The adventure's own keys ("npc:edda") to the campaign entity made from each. */
  keys: Record<string, string>
  /** The DM's own notes for each scene. */
  notes: Record<string, string>
}

export interface MonsterGroup {
  monsterId: string
  count: number
}

export interface Abilities {
  str: number
  dex: number
  con: number
  int: number
  wis: number
  cha: number
}

/** One line of a character's inventory. */
export interface InventoryItem {
  name: string
  qty: number
  note: string
}

/** When an action is used. */
export const ACTION_TIMES = ['Action', 'Bonus action', 'Reaction', 'Other'] as const
export type ActionTime = (typeof ACTION_TIMES)[number]

/** One of a character's actions or attacks, e.g. Longsword: +5 to hit, 1d8+3 slashing. */
export interface CharAction {
  name: string
  time: ActionTime
  /** To-hit bonus like "+5", or a save like "DC 13 Dex"; empty if neither. */
  hit: string
  /** Damage or effect dice, e.g. "1d8+3 slashing". */
  damage: string
  notes: string
}

export interface Coins {
  cp: number
  sp: number
  ep: number
  gp: number
  pp: number
}

/** A creature or marker on a battle map. */
export interface MapToken {
  id: string
  label: string
  /** #rrggbb */
  color: string
  x: number
  y: number
  /** Walking speed in feet. */
  speed: number
  /** Feet moved this turn. */
  used: number
  /** The combat turn ("round:combatant id") that `used` belongs to; a new turn starts fresh. */
  turn?: string
  /** The character or combat-tracker creature this token stands for. */
  ref?: { kind: 'character' | 'combatant'; id: string }
  /** Only the DM sees it (a lurking monster, an invisible foe); left off the players' view. */
  hidden?: boolean
}

/** A keyed area or DM note pinned to a square, like "7: False crypt". */
export interface MapNote {
  id: string
  x: number
  y: number
  /** Short label drawn on the map, e.g. "7" or "A". */
  label: string
  text: string
}

/** A battle map: w × h squares of 5 ft, tiles as one character each (see tools/map.ts). */
export interface MapGrid {
  w: number
  h: number
  tiles: string
  tokens: MapToken[]
  /** Keyed areas and DM notes; never shown in the players' view. */
  notes?: MapNote[]
  /** Fog of war, one character a square: '1' = not yet seen by the players. Missing = all seen. */
  fog?: string
}

export type FieldValue = string | number | boolean | string[] | number[] | MonsterGroup[] | Abilities | InventoryItem[] | CharAction[] | Coins | MapGrid | null

/** Every record inside a campaign (session, NPC, monster, …) has this shape. */
export interface Entity {
  id: string
  campaignId: string
  kind: Kind
  name: string
  fields: Record<string, FieldValue>
  createdAt: number
  updatedAt: number
}
