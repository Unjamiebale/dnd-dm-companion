import type { BotEntry, ToolCall } from './types'

/**
 * Turns the story log into a conversation for the AI. Shared by the Claude and
 * local modes; each turns these turns into its own message format.
 *
 * Only the newest chapter is sent. The output depends only on the log, so the
 * same log always gives the same conversation (Claude's cache and its
 * thinking-block checks rely on earlier turns never changing).
 */
export type Turn =
  | { role: 'user'; text: string; state?: string }
  | { role: 'assistant'; text: string; calls: ToolCall[]; raw?: unknown }
  | { role: 'tool'; callId: string; name: string; content: string; error?: boolean }

export const OPENING = '(The game begins.)'

export function chapterEntries(entries: BotEntry[]): BotEntry[] {
  let start = 0
  entries.forEach((e, i) => {
    if (e.t === 'chapter') start = i + 1
  })
  return entries.slice(start)
}

export function toTurns(entries: BotEntry[]): Turn[] {
  const turns: Turn[] = []
  let open: { calls: ToolCall[]; answered: Set<string> } | null = null
  // Table events wait for the next message, so they never land between a tool call and its result.
  let events: string[] = []
  const eventText = () => events.map((t) => `(At the table, not said by a player: ${t})`).join('\n\n')
  const flushEvents = () => {
    if (events.length) turns.push({ role: 'user', text: eventText() })
    events = []
  }

  // Every tool call needs a result before the conversation goes on; fill any gap the same way each time.
  const closeOpen = () => {
    if (!open) return
    for (const c of open.calls) {
      if (!open.answered.has(c.id)) turns.push({ role: 'tool', callId: c.id, name: c.name, content: '(No result: skipped.)', error: true })
    }
    open = null
  }

  for (const e of chapterEntries(entries)) {
    switch (e.t) {
      case 'player': {
        closeOpen()
        const said = `${e.who || 'Table'}: ${e.text}`
        turns.push({ role: 'user', text: events.length ? `${eventText()}\n\n${said}` : said, state: e.state })
        events = []
        break
      }
      case 'event':
        events.push(e.text)
        break
      case 'dm':
        closeOpen()
        flushEvents()
        turns.push({ role: 'assistant', text: e.text, calls: e.calls, raw: e.by === 'claude' ? e.raw : undefined })
        if (e.calls.length) open = { calls: e.calls, answered: new Set() }
        break
      case 'result':
        if (open && open.calls.some((c) => c.id === e.callId) && !open.answered.has(e.callId)) {
          open.answered.add(e.callId)
          turns.push({ role: 'tool', callId: e.callId, name: e.name, content: e.content, error: e.error })
        }
        break
      default:
        break
    }
  }
  closeOpen()
  flushEvents()
  if (turns[0]?.role !== 'user') turns.unshift({ role: 'user', text: OPENING })
  return turns
}

/** Tool calls in the newest DM message that are still waiting for the players. */
export function pendingCalls(entries: BotEntry[]): ToolCall[] {
  for (let i = entries.length - 1; i >= 0; i--) {
    const e = entries[i]
    if (e.t === 'player' || e.t === 'chapter') return []
    if (e.t === 'dm') {
      const done = new Set(entries.slice(i + 1).flatMap((x) => (x.t === 'result' ? [x.callId] : [])))
      return e.calls.filter((c) => !done.has(c.id))
    }
  }
  return []
}

/** Whether the AI owes a reply: the newest real entry is the players' (a message or a result). */
export function awaitingReply(entries: BotEntry[]): boolean {
  const last = [...entries].reverse().find((e) => e.t !== 'error' && e.t !== 'event')
  return !!last && (last.t === 'player' || last.t === 'result' || last.t === 'chapter')
}
