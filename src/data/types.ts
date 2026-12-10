export const KINDS = ['session', 'location', 'npc', 'monster', 'encounter', 'item', 'note'] as const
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

export type FieldValue = string | number | boolean | string[] | MonsterGroup[] | Abilities | null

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
