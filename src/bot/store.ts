import { useSyncExternalStore } from 'react'
import { persisted } from '../tools/persisted'
import { type BotEntry, type BotLog, type BotMode, EMPTY_LOG } from './types'

export interface BotSettings {
  mode: BotMode
  /** The user's own Anthropic API key. Kept in this phone's storage only; never in backups or the repo. */
  claudeKey: string
  claudeModel: string
  /** e.g. https://my-pc.tailnet.ts.net */
  localUrl: string
  localModel: string
}

export const CLAUDE_MODELS = [
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', note: 'Best storytelling. About $4 / $20 per million tokens in / out.' },
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', note: 'Quicker, half the price of Opus.' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', note: 'Fastest and cheapest, simpler stories.' },
] as const

export const DEFAULT_SETTINGS: BotSettings = {
  mode: 'scripted',
  claudeKey: '',
  claudeModel: 'claude-opus-5-5',
  localUrl: '',
  localModel: '',
}

const MODES: BotMode[] = ['scripted', 'claude', 'local']

export const botSettings = persisted<BotSettings>('dmc.bot.settings', DEFAULT_SETTINGS, (raw) => {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Partial<BotSettings>
  const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d)
  return {
    mode: MODES.includes(r.mode as BotMode) ? (r.mode as BotMode) : 'scripted',
    claudeKey: str(r.claudeKey, ''),
    claudeModel: CLAUDE_MODELS.some((m) => m.id === r.claudeModel) ? (r.claudeModel as string) : DEFAULT_SETTINGS.claudeModel,
    localUrl: str(r.localUrl, ''),
    localModel: str(r.localModel, ''),
  }
})

/** Whether the chosen mode has what it needs to run. */
export function modeReady(s: BotSettings): string | null {
  if (s.mode === 'claude' && !s.claudeKey.trim()) return 'Add your Claude API key in Bot DM settings.'
  if (s.mode === 'local' && (!s.localUrl.trim() || !s.localModel.trim())) return 'Set the local AI address and model in Bot DM settings.'
  return null
}

// ---------- story logs, one localStorage key per campaign ----------

/** Oldest entries are dropped past this many, a whole chapter at a time where possible. */
const MAX_ENTRIES = 600
const MAX_MEMORY = 60

const logKey = (cid: string) => `dmc.bot.log.${cid}`
const logs = new Map<string, BotLog>()
const listeners = new Set<() => void>()

/** A story log read from storage or a backup file, or null if it isn't one. */
export function reviveLog(raw: unknown): BotLog | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as BotLog
  if (!Array.isArray(r.entries)) return null
  return {
    entries: r.entries.filter((e): e is BotEntry => !!e && typeof e === 'object' && typeof (e as BotEntry).t === 'string'),
    memory: Array.isArray(r.memory) ? r.memory.filter((m) => typeof m === 'string') : [],
  }
}

export function getLog(cid: string): BotLog {
  let log = logs.get(cid)
  if (!log) {
    try {
      const raw = localStorage.getItem(logKey(cid))
      log = (raw && reviveLog(JSON.parse(raw))) || EMPTY_LOG
    } catch {
      log = EMPTY_LOG
    }
    logs.set(cid, log)
  }
  return log
}

/** Drop the oldest chapters once the log is long; never cut into the newest chapter. */
function trimmed(entries: BotEntry[]): BotEntry[] {
  if (entries.length <= MAX_ENTRIES) return entries
  const chapters = entries.flatMap((e, i) => (e.t === 'chapter' ? [i] : []))
  const cut = chapters.find((i) => entries.length - i <= MAX_ENTRIES)
  return cut === undefined || cut === 0 ? entries : entries.slice(cut)
}

export function setLog(cid: string, next: BotLog): void {
  const log = { entries: trimmed(next.entries), memory: next.memory.slice(-MAX_MEMORY) }
  logs.set(cid, log)
  try {
    localStorage.setItem(logKey(cid), JSON.stringify(log))
  } catch {
    /* storage full: keep going in memory */
  }
  for (const l of listeners) l()
}

export function appendEntries(cid: string, ...entries: BotEntry[]): void {
  const log = getLog(cid)
  setLog(cid, { ...log, entries: [...log.entries, ...entries] })
}

export function addMemory(cid: string, note: string): void {
  const log = getLog(cid)
  setLog(cid, { ...log, memory: [...log.memory, note] })
}

export function clearLog(cid: string): void {
  logs.delete(cid)
  try {
    localStorage.removeItem(logKey(cid))
  } catch {
    /* ignore */
  }
  for (const l of listeners) l()
}

export function useLog(cid: string): BotLog {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => getLog(cid),
  )
}

export const newId = () => crypto.randomUUID().replace(/-/g, '').slice(0, 16)
