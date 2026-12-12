/**
 * The Bot DM's story log. One log per campaign, kept on this phone only.
 *
 * The log only ever grows (apart from trimming the oldest chapters), because
 * the AI modes resend it as the conversation and Claude checks that earlier
 * turns haven't changed.
 */

export type BotMode = 'scripted' | 'claude' | 'local'

export interface ToolCall {
  id: string
  name: string
  input: Record<string, unknown>
}

/** What a tool result looks like on screen. */
export type Card =
  | { kind: 'roll'; label: string; expr: string; total: number; detail: string }
  | { kind: 'check'; lines: string[] }
  | { kind: 'info'; text: string; link?: 'combat' | 'party' | 'run' | 'map'; mapId?: string }

/** A choice button the scripted bot offers. */
export interface Choice {
  label: string
  action: ScriptAction
}

export type ScriptAction =
  | { k: 'look' }
  | { k: 'scene'; to: string }
  | { k: 'check'; skill: string; dc: number; text: string }
  | { k: 'talk'; npc: string }
  | { k: 'fight'; encounter: string }
  | { k: 'treasure' }
  | { k: 'oracle' }
  | { k: 'event' }
  | { k: 'meet' }
  | { k: 'place' }
  | { k: 'loot' }
  | { k: 'restart' }
  | { k: 'rumour' }
  | { k: 'weather' }
  | { k: 'shop' }
  | { k: 'camp' }
  | { k: 'travel' }
  | { k: 'senses' }

export type BotEntry =
  | {
      t: 'player'
      id: string
      at: number
      /** Who is speaking: a character's name, or empty for the whole table. */
      who: string
      text: string
      /** The table state sent with this message (AI modes), kept so the history resends exactly. */
      state?: string
    }
  | {
      t: 'dm'
      id: string
      at: number
      text: string
      calls: ToolCall[]
      choices?: Choice[]
      /** Which engine wrote it. */
      by: BotMode
      /** The exact reply from Claude, resent as-is on the next turn. */
      raw?: unknown
    }
  | {
      t: 'result'
      id: string
      at: number
      callId: string
      name: string
      /** What the AI is told. */
      content: string
      error?: boolean
      card?: Card
    }
  | {
      /** A new chapter: the AI only sees what comes after the newest one (plus its notes). */
      t: 'chapter'
      id: string
      at: number
      title: string
    }
  | {
      /** Something that happened at the table outside the chat, like a fight ending; the AI hears it with the next message. */
      t: 'event'
      id: string
      at: number
      text: string
    }
  | {
      /** Something went wrong; shown on screen, never sent to the AI. */
      t: 'error'
      id: string
      at: number
      text: string
    }

export interface BotLog {
  entries: BotEntry[]
  /** Notes the DM keeps about the story (the remember tool, and chapter summaries). */
  memory: string[]
}

export const EMPTY_LOG: BotLog = { entries: [], memory: [] }
