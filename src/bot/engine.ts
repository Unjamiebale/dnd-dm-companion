import { useSyncExternalStore } from 'react'
import { getState } from '../data/store'
import { claudeReply, claudeSummary } from './claude'
import { systemPrompt, tableState } from './context'
import { awaitingReply, chapterEntries, pendingCalls, toTurns } from './history'
import { localReply, localSummary } from './local'
import { scriptedReply } from './scripted'
import { addMemory, appendEntries, botSettings, getLog, modeReady, newId, setLog } from './store'
import { type CheckRoll, type CheckTarget, checkOutcome, runTool } from './tools'
import type { BotEntry, BotMode } from './types'

/** Most model calls in one go before the bot stops and waits (stops runaway tool loops). */
const MAX_STEPS = 8

// ---------- busy state, per campaign ----------

const busy = new Set<string>()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
let busySnapshot = new Set<string>()
function setBusy(cid: string, on: boolean) {
  if (on) busy.add(cid)
  else busy.delete(cid)
  busySnapshot = new Set(busy)
  emit()
}

export function useBusy(cid: string): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => busySnapshot.has(cid),
  )
}

const now = () => Date.now()
const errorEntry = (text: string): BotEntry => ({ t: 'error', id: newId(), at: now(), text })

function campaignOf(cid: string) {
  const c = getState().campaigns.find((x) => x.id === cid)
  if (!c) throw new Error('This campaign no longer exists.')
  return c
}

/** The table state to send with a player's message, or undefined if it hasn't changed since the last one. */
function stateFor(cid: string): string | undefined {
  const log = getLog(cid)
  const sent = chapterEntries(log.entries).flatMap((e) => (e.t === 'player' && e.state ? [e.state] : []))
  const { sceneId } = tableState(cid, log.memory, false)
  const sceneSent = !!sceneId && sent.some((s) => s.includes(`SCENE "${sceneId}"`))
  const { text } = tableState(cid, log.memory, !sceneSent)
  return sent[sent.length - 1] === text ? undefined : text
}

/** One reply from the current engine. */
async function reply(cid: string, mode: BotMode) {
  const s = botSettings.get()
  if (mode === 'scripted') return { ...(await scriptedReply(cid, getLog(cid))), raw: undefined }
  const system = systemPrompt(campaignOf(cid))
  const turns = toTurns(getLog(cid).entries)
  if (mode === 'claude') return { ...(await claudeReply({ key: s.claudeKey, model: s.claudeModel, system, turns })), choices: undefined }
  return { ...(await localReply({ url: s.localUrl, model: s.localModel, system, turns })), choices: undefined }
}

/** Let the bot answer whatever is waiting, running its tools, until it needs the players again. */
export async function advance(cid: string): Promise<void> {
  if (busy.has(cid)) return
  const mode = botSettings.get().mode
  const missing = modeReady(botSettings.get())
  if (missing) {
    appendEntries(cid, errorEntry(missing))
    return
  }
  setBusy(cid, true)
  try {
    for (let i = 0; i < MAX_STEPS; i++) {
      const log = getLog(cid)
      if (pendingCalls(log.entries).length || !awaitingReply(log.entries)) return
      const r = await reply(cid, mode)
      const dm: BotEntry = { t: 'dm', id: newId(), at: now(), text: r.text, calls: r.calls, by: mode, ...(r.choices ? { choices: r.choices } : {}), ...(r.raw ? { raw: r.raw } : {}) }
      appendEntries(cid, dm)
      if (!r.calls.length) return
      for (const call of r.calls) {
        if (call.name === 'ask_check') continue // the players roll this on screen
        const out = await runTool(cid, call)
        appendEntries(cid, { t: 'result', id: newId(), at: now(), callId: call.id, name: call.name, content: out.content, ...(out.error ? { error: true } : {}), ...(out.card ? { card: out.card } : {}) })
      }
      // The scripted bot's tools speak for themselves; it only follows up on checks.
      if (mode === 'scripted') return
    }
  } catch (err) {
    appendEntries(cid, errorEntry(err instanceof Error ? err.message : String(err)))
  } finally {
    setBusy(cid, false)
  }
}

/** A player (or the whole table, with who = '') says something. */
export async function say(cid: string, who: string, text: string): Promise<void> {
  const t = text.trim()
  if (!t || busy.has(cid) || pendingCalls(getLog(cid).entries).length) return
  const mode = botSettings.get().mode
  const state = mode === 'scripted' ? undefined : stateFor(cid)
  appendEntries(cid, { t: 'player', id: newId(), at: now(), who, text: t, ...(state ? { state } : {}) })
  await advance(cid)
}

/** The players have rolled a check the bot asked for. */
export async function resolveCheck(cid: string, callId: string, input: Record<string, unknown>, targets: CheckTarget[], rolls: CheckRoll[]): Promise<void> {
  const out = rolls.length ? checkOutcome(input, targets, rolls) : { content: 'The players chose not to roll.', card: { kind: 'info' as const, text: 'Check skipped.' } }
  appendEntries(cid, { t: 'result', id: newId(), at: now(), callId, name: 'ask_check', content: out.content, card: out.card })
  await advance(cid)
}

/** Start (or restart, after the bot's first message) the story. */
export async function begin(cid: string): Promise<void> {
  if (!getLog(cid).entries.length) openChapter(cid, 'Chapter 1')
  await advance(cid)
}

/** Mark a new chapter; the AI modes get a first message carrying the full table state. */
function openChapter(cid: string, title: string) {
  appendEntries(cid, { t: 'chapter', id: newId(), at: now(), title })
  if (botSettings.get().mode === 'scripted') return
  appendEntries(cid, { t: 'player', id: newId(), at: now(), who: '', text: OPENING_TEXT, state: stateFor(cid) })
}

const OPENING_TEXT = '(Out of game) Let’s begin. Set the scene for us.'

/**
 * Close the chapter: in AI modes the AI writes a summary into its notes first,
 * then it only sees the new chapter (keeps each request small and cheap).
 */
export async function newChapter(cid: string): Promise<void> {
  if (busy.has(cid)) return
  const s = botSettings.get()
  const log = getLog(cid)
  const count = log.entries.filter((e) => e.t === 'chapter').length
  setBusy(cid, true)
  try {
    const turns = toTurns(log.entries)
    if (s.mode !== 'scripted' && !modeReady(s) && turns.length > 1) {
      const system = systemPrompt(campaignOf(cid))
      const summary =
        s.mode === 'claude'
          ? await claudeSummary({ key: s.claudeKey, model: s.claudeModel, system, turns })
          : await localSummary({ url: s.localUrl, model: s.localModel, system, turns })
      if (summary) addMemory(cid, `Chapter ${count} summary: ${summary}`)
    }
    openChapter(cid, `Chapter ${count + 1}`)
  } catch (err) {
    appendEntries(cid, errorEntry(`Couldn’t write the chapter summary: ${err instanceof Error ? err.message : String(err)}`))
    return
  } finally {
    setBusy(cid, false)
  }
  await advance(cid)
}

export function forgetNote(cid: string, index: number): void {
  const log = getLog(cid)
  setLog(cid, { ...log, memory: log.memory.filter((_, i) => i !== index) })
}
