import { lookupEntry, quickRule } from './answers'
import { type Passage, searchRules } from './rulesSearch'

/** What the rules bot found for a question. */
export interface RulesAnswer {
  question: string
  /** The app's own short summary, when there is one. */
  quick?: { title: string; text: string }
  /** A spell, monster, item or condition the question names. */
  lookup?: Awaited<ReturnType<typeof lookupEntry>>
  /** The best passages of the rulebook, best first. */
  passages: Passage[]
}

/** Passages scoring below this are too weak to show as the answer. */
const WEAK = 8

export async function askRules(question: string): Promise<RulesAnswer> {
  const q = question.trim()
  const [lookup, passages] = await Promise.all([lookupEntry(q).catch(() => undefined), searchRules(q, 5).catch(() => [])])
  return { question: q, quick: quickRule(q), lookup, passages: passages.filter((p, i) => p.score >= (i === 0 ? WEAK : WEAK / 2)) }
}
