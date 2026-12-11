import type { AiReply } from './claude'
import type { Turn } from './history'
import { TOOLS } from './tools'
import type { ToolCall } from './types'

/**
 * A model server on a computer on the home network (Ollama, LM Studio, or
 * anything else with an OpenAI-style /v1/chat/completions endpoint).
 */

/** "my-pc.tail1234.ts.net" → "https://my-pc.tail1234.ts.net/v1" */
export function baseUrl(input: string): string {
  let u = input.trim().replace(/\/+$/, '')
  if (!u) return ''
  if (!/^https?:\/\//i.test(u)) u = `https://${u}`
  if (!/\/v1$/.test(u)) u = `${u}/v1`
  return u
}

/** Safari blocks plain http:// calls from an https:// page (except to this phone itself). */
export function blockedAsMixedContent(url: string, pageProtocol = typeof location === 'undefined' ? 'https:' : location.protocol): boolean {
  if (pageProtocol !== 'https:' || !/^http:\/\//i.test(url)) return false
  return !/^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i.test(url)
}

interface OaMessage {
  role: 'system' | 'user' | 'assistant' | 'tool'
  content: string
  tool_calls?: { id: string; type: 'function'; function: { name: string; arguments: string } }[]
  tool_call_id?: string
}

export function toOpenAiMessages(system: string, turns: Turn[]): OaMessage[] {
  const out: OaMessage[] = [{ role: 'system', content: system }]
  for (const t of turns) {
    if (t.role === 'user') out.push({ role: 'user', content: t.state ? `${t.text}\n\n${t.state}` : t.text })
    else if (t.role === 'tool') out.push({ role: 'tool', tool_call_id: t.callId, content: t.error ? `Error: ${t.content}` : t.content })
    else {
      const msg: OaMessage = { role: 'assistant', content: t.text }
      if (t.calls.length) {
        msg.tool_calls = t.calls.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.input) } }))
      }
      out.push(msg)
    }
  }
  return out
}

const OA_TOOLS = TOOLS.map((t) => ({ type: 'function' as const, function: { name: t.name, description: t.description, parameters: t.input_schema } }))

const NO_TOOLS_NOTE =
  '\n\nThis model can’t use the app’s tools, so tell the players what to roll (they have a dice roller and combat tracker in the app) and ask them for the results.'

/** Servers that rejected tools; remembered until the app restarts. */
const noTools = new Set<string>()

function explain(err: unknown, url: string): Error {
  const msg = err instanceof Error ? err.message : String(err)
  if (blockedAsMixedContent(url)) return new Error('Safari blocks plain http:// addresses from this app. Use an https:// address (see the setup steps in Bot DM settings).')
  if (err instanceof TypeError) {
    return new Error(`Couldn’t reach ${url}. Check the computer is on, the model server is running, the phone is on Tailscale (or the same network), and the server allows this app (see setup steps).`)
  }
  return new Error(msg)
}

const safeId = (id: unknown, i: number) => (typeof id === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(id) ? id : `call_${Date.now().toString(36)}_${i}`)

function parseArgs(a: unknown): Record<string, unknown> {
  if (a && typeof a === 'object') return a as Record<string, unknown>
  if (typeof a === 'string') {
    try {
      const v = JSON.parse(a)
      return v && typeof v === 'object' ? v : {}
    } catch {
      return {}
    }
  }
  return {}
}

export async function localReply(opts: { url: string; model: string; system: string; turns: Turn[] }): Promise<AiReply> {
  const base = baseUrl(opts.url)
  const withTools = !noTools.has(base)
  const body = {
    model: opts.model,
    messages: toOpenAiMessages(opts.system + (withTools ? '' : NO_TOOLS_NOTE), opts.turns),
    stream: false,
    ...(withTools ? { tools: OA_TOOLS } : {}),
  }
  let res: Response
  try {
    res = await fetch(`${base}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  } catch (err) {
    throw explain(err, base)
  }
  if (!res.ok) {
    const detail = (await res.text().catch(() => '')).slice(0, 300)
    if (withTools && res.status === 400 && /tool/i.test(detail)) {
      noTools.add(base)
      return localReply(opts)
    }
    throw new Error(`The local AI answered ${res.status}: ${detail || res.statusText}`)
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string | null; tool_calls?: { id?: string; function?: { name?: string; arguments?: unknown } }[] } }[] }
  const msg = data.choices?.[0]?.message
  if (!msg) throw new Error('The local AI sent an empty answer.')
  const calls: ToolCall[] = (msg.tool_calls ?? []).flatMap((c, i) =>
    c.function?.name ? [{ id: safeId(c.id, i), name: c.function.name, input: parseArgs(c.function.arguments) }] : [],
  )
  // Some models think out loud in <think> tags; players don't need that.
  const text = (msg.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
  return { text, calls }
}

/** The models the server offers, to pick from in settings. */
export async function listLocalModels(url: string): Promise<string[]> {
  const base = baseUrl(url)
  let res: Response
  try {
    res = await fetch(`${base}/models`)
  } catch (err) {
    throw explain(err, base)
  }
  if (!res.ok) throw new Error(`The server answered ${res.status} ${res.statusText}.`)
  const data = (await res.json()) as { data?: { id?: string }[] }
  return (data.data ?? []).flatMap((m) => (typeof m.id === 'string' ? [m.id] : [])).sort()
}

export async function localSummary(opts: { url: string; model: string; system: string; turns: Turn[] }): Promise<string> {
  const base = baseUrl(opts.url)
  const turns: Turn[] = [
    ...opts.turns,
    { role: 'user', text: 'Table: (Out of game) We are starting a new chapter. Summarise the story so far for your own notes in under 150 words. Reply with the summary only.' },
  ]
  let res: Response
  try {
    res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: opts.model, messages: toOpenAiMessages(opts.system, turns), stream: false }),
    })
  } catch (err) {
    throw explain(err, base)
  }
  if (!res.ok) throw new Error(`The local AI answered ${res.status}.`)
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] }
  return (data.choices?.[0]?.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
}
