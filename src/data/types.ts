export const KINDS = ['character', 'session', 'location', 'npc', 'monster', 'encounter', 'item', 'note'] as const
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

export interface Coins {
  cp: number
  sp: number
  ep: number
  gp: number
  pp: number
}

export type FieldValue = string | number | boolean | string[] | MonsterGroup[] | Abilities | InventoryItem[] | Coins | null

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
