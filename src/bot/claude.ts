import type Anthropic from '@anthropic-ai/sdk'
import type { Turn } from './history'
import { TOOLS } from './tools'
import type { ToolCall } from './types'

type Param = Anthropic.Beta.Messages.BetaMessageParam
type Block = Anthropic.Beta.Messages.BetaContentBlockParam

export interface AiReply {
  text: string
  calls: ToolCall[]
  raw?: unknown
}

/** Claude's conversation from the shared turns. Replies Claude wrote go back exactly as they came. */
export function toClaudeMessages(turns: Turn[]): Param[] {
  const out: Param[] = []
  const push = (role: 'user' | 'assistant', blocks: Block[]) => {
    const last = out[out.length - 1]
    if (last && last.role === role) last.content = [...(last.content as Block[]), ...blocks]
    else out.push({ role, content: blocks })
  }
  for (const t of turns) {
    if (t.role === 'user') {
      push('user', [{ type: 'text', text: t.text }, ...(t.state ? [{ type: 'text' as const, text: t.state }] : [])])
    } else if (t.role === 'tool') {
      push('user', [{ type: 'tool_result', tool_use_id: t.callId, content: t.content, ...(t.error ? { is_error: true } : {}) }])
    } else if (Array.isArray(t.raw) && t.raw.length) {
      push('assistant', t.raw as Block[])
    } else {
      const blocks: Block[] = []
      if (t.text) blocks.push({ type: 'text', text: t.text })
      for (const c of t.calls) blocks.push({ type: 'tool_use', id: c.id, name: c.name, input: c.input })
      push('assistant', blocks.length ? blocks : [{ type: 'text', text: '…' }])
    }
  }
  return out
}

/** Models whose refusals the API can hand to a fallback model. */
const HAS_FALLBACK = new Set(['claude-opus-5-5', 'claude-sonnet-5-5'])

/** A friendly reason for an error from the Claude API. */
async function explain(err: unknown): Promise<string> {
  const { default: A } = await import('@anthropic-ai/sdk')
  if (err instanceof A.AuthenticationError) return 'Claude didn’t accept the API key. Check it in Bot DM settings.'
  if (err instanceof A.PermissionDeniedError) return 'This API key isn’t allowed to use that model.'
  if (err instanceof A.RateLimitError) return 'Too many requests, or the account is out of credit. Wait a minute, or check your Claude Console billing.'
  if (err instanceof A.BadRequestError) return `Claude couldn’t read the request: ${err.message}`
  if (err instanceof A.APIConnectionError) return 'Couldn’t reach Claude. Check the phone’s internet connection.'
  if (err instanceof A.APIError) return `Claude had a problem (${err.status ?? 'no status'}): ${err.message}`
  return err instanceof Error ? err.message : String(err)
}

async function client(key: string) {
  const { default: A } = await import('@anthropic-ai/sdk')
  // The key is the user's own, typed into this phone; it only ever goes to api.anthropic.com.
  return new A({ apiKey: key.trim(), dangerouslyAllowBrowser: true, maxRetries: 2 })
}

export async function claudeReply(opts: { key: string; model: string; system: string; turns: Turn[] }): Promise<AiReply> {
  const fallback = HAS_FALLBACK.has(opts.model)
  try {
    const c = await client(opts.key)
    const res = await c.beta.messages.create({
      model: opts.model,
      max_tokens: 16000,
      betas: ['thinking-binding-controls-2026-08-01', ...(fallback ? (['server-side-fallback-2026-07-01'] as const) : [])],
      ...(fallback ? { fallbacks: 'default' as const } : {}),
      // If the saved story ever changes under an old reply, drop that reply's thinking instead of failing.
      thinking: { type: 'adaptive', block_binding: { prefix_mismatch_behavior: 'drop_block' } },
      output_config: { effort: 'low' },
      cache_control: { type: 'ephemeral' },
      system: opts.system,
      tools: TOOLS,
      messages: toClaudeMessages(opts.turns),
    })
    if (res.stop_reason === 'refusal') {
      return { text: '(The AI declined to go on with this. Try saying it another way, or start a new chapter.)', calls: [] }
    }
    const text = res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n\n').trim()
    const calls = res.content.flatMap((b) => (b.type === 'tool_use' ? [{ id: b.id, name: b.name, input: (b.input ?? {}) as Record<string, unknown> }] : []))
    return { text, calls, raw: res.content }
  } catch (err) {
    throw new Error(await explain(err))
  }
}

/** A short summary of a chapter, for the DM's notes when a new chapter starts. */
export async function claudeSummary(opts: { key: string; model: string; system: string; turns: Turn[] }): Promise<string> {
  try {
    const c = await client(opts.key)
    const turns: Turn[] = [
      ...opts.turns,
      {
        role: 'user',
        text: 'Table: (Out of game) We are starting a new chapter. Write a summary of the story so far for your own notes, in under 150 words: where the party is, what they know, open threads, and anything promised. Reply with the summary only.',
      },
    ]
    const res = await c.beta.messages.create({
      model: opts.model,
      max_tokens: 4000,
      betas: ['thinking-binding-controls-2026-08-01'],
      thinking: { type: 'adaptive', block_binding: { prefix_mismatch_behavior: 'drop_block' } },
      output_config: { effort: 'low' },
      system: opts.system,
      tools: TOOLS,
      tool_choice: { type: 'none' },
      messages: toClaudeMessages(turns),
    })
    return res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join(' ').trim()
  } catch (err) {
    throw new Error(await explain(err))
  }
}

/** Check the key works with a tiny request. */
export async function testClaude(key: string, model: string): Promise<string> {
  try {
    const c = await client(key)
    await c.messages.create({ model, max_tokens: 200, output_config: { effort: 'low' }, messages: [{ role: 'user', content: 'Reply with the single word: ready' }] })
    return 'Connected to Claude.'
  } catch (err) {
    throw new Error(await explain(err))
  }
}
