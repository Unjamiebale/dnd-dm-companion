import { type RulesData, type RulesSection, loadRules } from '../srd/srd'

/**
 * Offline search over the full rules text: the question is matched against
 * short passages of every rules page (BM25 ranking, with a few D&D synonyms),
 * so the answer can quote the rule that settles it.
 */

export interface Passage {
  section: RulesSection
  /** The heading inside the page the passage sits under, if any. */
  sub: string
  text: string
  score: number
}

const STOP = new Set(
  (
    'a an and are as at be been but by can could did do does doing for from get gets got had has have how i if in into is it its ' +
    'me my of on or our rule rules say says so than that the their them then there these they this to us was we were what whats when where ' +
    'which while who why will with would you your yours dnd d&d 5e work works happen happens mean means explain tell about any some ' +
    'should shall may might much many does exactly'
  ).split(' '),
)

/** Common table talk, mapped to the words the rules use. */
const SYNONYMS: Record<string, string[]> = {
  hp: ['hit', 'point'],
  hps: ['hit', 'point'],
  thp: ['temporary', 'hit', 'point'],
  ac: ['armor', 'class'],
  armour: ['armor'],
  dc: ['difficulty', 'class'],
  pb: ['proficiency', 'bonus'],
  prof: ['proficiency'],
  str: ['strength'],
  dex: ['dexterity'],
  con: ['constitution'],
  int: ['intelligence'],
  wis: ['wisdom'],
  cha: ['charisma'],
  adv: ['advantage'],
  disadv: ['disadvantage'],
  aoo: ['opportunity', 'attack'],
  oa: ['opportunity', 'attack'],
  crit: ['critical', 'hit'],
  crits: ['critical', 'hit'],
  nat: ['natural'],
  init: ['initiative'],
  conc: ['concentration'],
  concentrate: ['concentration'],
  dying: ['death', 'saving', 'throw'],
  dead: ['death'],
  downed: ['0', 'hit', 'point'],
  ko: ['knocking', 'out'],
  heal: ['healing'],
  sleep: ['long', 'rest'],
  invisible: ['invisible'],
  hiding: ['hide'],
  colour: ['color'],
  metres: ['feet'],
  bonusaction: ['bonus', 'action'],
  multiattack: ['extra', 'attack'],
  dual: ['two', 'weapon', 'light'],
  wield: ['weapon'],
  push: ['shove'],
  shoving: ['shove'],
  grab: ['grapple'],
  grabbing: ['grapple'],
  flank: ['advantage', 'ally'],
  flanking: ['advantage', 'ally'],
  levelling: ['level'],
  leveling: ['level'],
  xp: ['experience', 'point'],
  gp: ['gold'],
}

/** A rough stem, so "grappled", "grappling" and "grapples" match "grapple". */
function stem(w: string): string {
  if (w.length <= 3 || /^\d/.test(w)) return w
  let s = w.replace(/ies$/, 'y')
  if (/sses$/.test(s)) s = s.slice(0, -2)
  else if (!/ss$/.test(s)) s = s.replace(/(ing|ed|es|e|s)$/, '')
  return s.replace(/(.)\1$/, '$1')
}

export function tokens(text: string, expand = false): string[] {
  const words = text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .split(' ')
    .filter((w) => w && !STOP.has(w))
  const out = expand ? words.flatMap((w) => SYNONYMS[w] ?? [w]) : words
  return out.map(stem)
}

interface Chunk {
  section: RulesSection
  sub: string
  text: string
  terms: Map<string, number>
  title: Set<string>
  len: number
}

interface Index {
  chunks: Chunk[]
  df: Map<string, number>
  avg: number
  /** Class feature names ("sneak attack", "channel divinity"), to spot class questions. */
  features: string[]
}

const MAX_CHUNK = 700

/** Split a page into passages of a few paragraphs, remembering the heading each sits under. */
function chunksOf(section: RulesSection): Omit<Chunk, 'terms' | 'title' | 'len'>[] {
  const out: Omit<Chunk, 'terms' | 'title' | 'len'>[] = []
  let sub = ''
  let cur: string[] = []
  const flush = () => {
    const text = cur.join('\n\n').trim()
    if (text) out.push({ section, sub, text })
    cur = []
  }
  for (const para of section.x.split(/\n\s*\n/)) {
    const h = /^#{2,6}\s+(.*)/.exec(para.trim())
    if (h && !para.trim().includes('\n')) {
      flush()
      sub = h[1].trim()
      continue
    }
    if (cur.length && cur.join('\n\n').length + para.length > MAX_CHUNK) flush()
    cur.push(para.trim())
  }
  flush()
  return out
}

function buildIndex(data: RulesData): Index {
  const chunks: Chunk[] = []
  const df = new Map<string, number>()
  for (const section of data.sections) {
    for (const c of chunksOf(section)) {
      const words = tokens(`${c.text}`)
      const terms = new Map<string, number>()
      for (const w of words) terms.set(w, (terms.get(w) ?? 0) + 1)
      const title = new Set(tokens(`${section.t} ${c.sub}`))
      for (const w of new Set([...terms.keys(), ...title])) df.set(w, (df.get(w) ?? 0) + 1)
      chunks.push({ ...c, terms, title, len: words.length })
    }
  }
  const avg = chunks.reduce((s, c) => s + c.len, 0) / Math.max(1, chunks.length)
  const features = [
    ...new Set(
      data.sections
        .filter((s) => s.ch === 'classes')
        .map((s) => s.t.replace(/^Level \d+:\s*/, '').replace(/\s*\(.*\)$/, '').toLowerCase().replace(/[’']/g, ''))
        .filter((t) => t.length > 3 && !/^(becoming|level|.* class features$|.* subclass$|.* spell list$)/.test(t)),
    ),
  ]
  return { chunks, df, avg, features }
}

let indexPromise: Promise<Index> | null = null
function index(): Promise<Index> {
  indexPromise ??= loadRules().then(buildIndex)
  indexPromise.catch(() => (indexPromise = null))
  return indexPromise
}

const CLASSES = ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard']

/** Where a page's chapter sits in importance for a general question. */
function chapterWeight(ch: string, asksClass: boolean, asksExtra: boolean): number {
  switch (ch) {
    case 'glossary':
      return 1.35
    case 'playing':
    case 'spellcasting':
      return 1.2
    case 'classes':
      return asksClass ? 1.15 : 0.6
    case 'more-feats':
    case 'more-species':
    case 'more-backgrounds':
      return asksExtra ? 1 : 0.5
    default:
      return 1
  }
}

/** The best passages for a question, best first (one per page). */
export async function searchRules(question: string, max = 4): Promise<Passage[]> {
  const idx = await index()
  const q = [...new Set(tokens(question, true))]
  if (!q.length) return []
  const n = idx.chunks.length
  const plain = ` ${question.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ')} `
  const asksClass = CLASSES.some((c) => q.includes(stem(c))) || idx.features.some((f) => plain.includes(` ${f} `))
  const asksExtra = /\b(feat|species|race|background)s?\b/i.test(question)
  const k1 = 1.3
  const b = 0.7
  const scored: Passage[] = []
  for (const c of idx.chunks) {
    let score = 0
    let hits = 0
    for (const w of q) {
      const tf = c.terms.get(w) ?? 0
      const inTitle = c.title.has(w)
      if (!tf && !inTitle) continue
      hits++
      const df = idx.df.get(w) ?? 1
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5))
      score += idf * ((tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * c.len) / idx.avg)))
      if (inTitle) score += idf * 1.6
    }
    if (!score) continue
    // Passages that cover more of the question win.
    score *= (0.5 + hits / q.length) * chapterWeight(c.section.ch, asksClass, asksExtra)
    scored.push({ section: c.section, sub: c.sub, text: c.text, score })
  }
  scored.sort((a, b) => b.score - a.score)
  const seen = new Set<string>()
  const out: Passage[] = []
  for (const p of scored) {
    if (seen.has(p.section.id)) continue
    seen.add(p.section.id)
    out.push(p)
    if (out.length >= max) break
  }
  return out
}

/** A passage trimmed for a chat bubble, cut at a paragraph or sentence end. */
export function excerpt(text: string, max = 600): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const at = Math.max(cut.lastIndexOf('\n\n'), cut.lastIndexOf('. ') + 1)
  return `${(at > max / 2 ? cut.slice(0, at) : cut).trim()} …`
}
