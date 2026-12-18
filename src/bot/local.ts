import type { AiReply } from './claude'
import type { Turn } from './history'
import { TOOLS } from './tools'
import type { ToolCall } from './types'

/**
 * A model server on a computer on the home network (Ollama, LM Studio, or
 * anything else with an OpenAI-style /v1/chat/completions endpoint).
 */

/** A computer on the home network (or this device), as opposed to somewhere on the internet. */
export function onHomeNetwork(host: string): 'loopback' | 'local' | null {
  const h = host.toLowerCase().replace(/^\[|\]$/g, '')
  if (h === 'localhost' || h.endsWith('.localhost') || h === '::1' || /^127\./.test(h)) return 'loopback'
  if (h.endsWith('.local')) return 'local'
  const ip = h.split('.').map(Number)
  if (ip.length === 4 && ip.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)) {
    const [a, b] = ip
    if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127)) return 'local'
    return null
  }
  if (/^f[cd][0-9a-f]{2}:/.test(h) || /^fe[89ab][0-9a-f]:/.test(h)) return 'local'
  return null
}

const hostOf = (u: string) => u.replace(/^[a-z]+:\/\//i, '').split(/[/?#]/)[0].replace(/:\d+$/, '')

/**
 * "my-pc.tail1234.ts.net" → "https://my-pc.tail1234.ts.net/v1";
 * "192.168.1.20:11434" → "http://192.168.1.20:11434/v1" (Ollama and LM Studio speak plain http at home).
 */
export function baseUrl(input: string): string {
  let u = input.trim().replace(/\/+$/, '')
  if (!u) return ''
  if (!/^https?:\/\//i.test(u)) u = `${onHomeNetwork(hostOf(u)) ? 'http' : 'https'}://${u}`
  if (!/\/v1$/.test(u)) u = `${u}/v1`
  return u
}

const pageIsHttps = () => typeof location === 'undefined' || location.protocol === 'https:'

/** A plain http:// call from this https:// app, which browsers block unless they make an exception. */
export function blockedAsMixedContent(url: string, pageProtocol = pageIsHttps() ? 'https:' : 'http:'): boolean {
  if (pageProtocol !== 'https:' || !/^http:\/\//i.test(url)) return false
  return onHomeNetwork(hostOf(url)) !== 'loopback'
}

/** What to tell the player when the browser refused an http:// address. */
export function mixedContentHelp(url: string): string {
  if (onHomeNetwork(hostOf(url)))
    return (
      'The browser blocked the plain http:// address. Chrome or Edge (on Android or a computer) can reach it: tap Allow when it asks about ' +
      'devices on your local network, or allow it under the padlock in the address bar. Safari, and every browser on iPhone and iPad, ' +
      'won’t: use the https:// Tailscale address instead (see the setup steps in Bot DM settings).'
    )
  return 'The browser blocks plain http:// internet addresses from this app. Use an https:// address, or the computer’s home-network address such as http://192.168.1.20:11434.'
}

/**
 * fetch() that may reach an http:// model server on the home network from this https:// app. Chrome and
 * Edge allow it when told the target is local (and the player allows local network access); other
 * browsers ignore the hint and block it as before.
 */
export function localFetch(url: string, init: RequestInit = {}): Promise<Response> {
  const space = /^http:\/\//i.test(url) && pageIsHttps() ? onHomeNetwork(hostOf(url)) : null
  return fetch(url, space ? ({ ...init, targetAddressSpace: space } as RequestInit) : init)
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
  if (blockedAsMixedContent(url)) return new Error(mixedContentHelp(url))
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
    res = await localFetch(`${base}/chat/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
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
    res = await localFetch(`${base}/models`)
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
    res = await localFetch(`${base}/chat/completions`, {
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
