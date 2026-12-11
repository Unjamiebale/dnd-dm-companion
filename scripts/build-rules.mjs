// Builds public/srd/rules.json: the rules chapters of the System Reference
// Document 5.2.1 (CC-BY-4.0, Wizards of the Coast), from a community Markdown
// conversion pinned to one commit so the output is reproducible.
// Spell, monster and magic item entries are left out: the app has those already.
// Run: node scripts/build-rules.mjs
import { writeFile } from 'node:fs/promises'

const COMMIT = '1b4b99dcb786cdd1a2fb26f8acec1551191f1ca4'
const ROOT = `https://raw.githubusercontent.com/downfallx/dnd-5e-srd-markdown/${COMMIT}/`
const OUT = new URL('../public/srd/rules.json', import.meta.url)

// Chapters in reading order. `until` cuts the file where its A–Z entries start.
const CHAPTERS = [
  { id: 'playing', title: 'Playing the Game', file: 'playing-the-game.md' },
  { id: 'glossary', title: 'Rules Glossary', file: 'rules-glossary.md' },
  { id: 'creation', title: 'Character Creation', file: 'character-creation.md' },
  { id: 'classes', title: 'Classes', file: 'classes.md' },
  { id: 'origins', title: 'Character Origins', file: 'character-origins.md' },
  { id: 'feats', title: 'Feats', file: 'feats.md' },
  { id: 'equipment', title: 'Equipment', file: 'equipment.md' },
  { id: 'spellcasting', title: 'Spellcasting', file: 'spells.md', until: '## Spell Descriptions' },
  { id: 'magic-items', title: 'Magic Item Rules', file: 'magic-items.md', until: '## Magic Items A–Z' },
  { id: 'monsters', title: 'Monster Rules', file: 'monsters.md' },
  { id: 'toolbox', title: 'Gameplay Toolbox', file: 'gameplay-toolbox.md' },
]

/** Sections longer than this are split at their next heading level down. */
const MAX = 7000

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')

/** An HTML table as a Markdown table. */
function table(html) {
  const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map((r) =>
    [...r[1].matchAll(/<(t[hd])([^>]*)>([\s\S]*?)<\/t[hd]>/g)].flatMap((c) => {
      const text = decode(c[3].replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).replace(/\|/g, '/')
      const span = Number(/colspan="?(\d+)/.exec(c[2])?.[1] ?? 1)
      return [text, ...Array(span - 1).fill('')]
    }),
  )
  // Standard Markdown: a header row is followed by a |---| line.
  const lines = rows.map((cells) => `| ${cells.join(' | ')} |`)
  if (/<thead/.test(html) && lines.length) lines.splice(1, 0, `|${rows[0].map(() => '---').join('|')}|`)
  return lines.join('\n')
}

function clean(md) {
  return md
    .replace(/<table[\s\S]*?<\/table>/g, (t) => `\n${table(t)}\n`)
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<\/?(p|div|span|br)[^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
}

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** Parse into a heading tree: { level, title, body, kids }. */
function tree(md) {
  const root = { level: 1, title: '', body: [], kids: [] }
  const stack = [root]
  for (const line of md.split('\n')) {
    const h = /^(#{1,6})\s+(.*)$/.exec(line)
    if (h && h[1].length >= 2) {
      const node = { level: h[1].length, title: h[2].replace(/\*+/g, '').replace(/\s*…$/, '').trim(), body: [], kids: [] }
      while (stack.at(-1).level >= node.level) stack.pop()
      stack.at(-1).kids.push(node)
      stack.push(node)
    } else if (!h) stack.at(-1).body.push(line)
  }
  return root
}

/** The node's text including its sub-headings, as one section. */
function flatten(node, depth = 0) {
  const own = node.body.join('\n').trim()
  const kids = node.kids.map((k) => `${'#'.repeat(Math.min(4, 3 + depth))} ${k.title}\n${flatten(k, depth + 1)}`)
  return [own, ...kids].filter(Boolean).join('\n\n')
}

function sections(chapter, root) {
  const out = []
  const seen = new Map()
  const add = (title, parents, text) => {
    const t = text.trim()
    if (!t) return
    let id = `${chapter.id}-${slug(title)}`
    const n = (seen.get(id) ?? 0) + 1
    seen.set(id, n)
    if (n > 1) id += `-${n}`
    out.push({ id, ch: chapter.id, t: title, p: parents.join(' › '), x: t })
  }
  const walk = (node, parents) => {
    // The glossary is one page per term.
    const glossary = chapter.id === 'glossary' && node.title === 'Rules Definitions'
    const text = flatten(node)
    if (!glossary && (text.length <= MAX || !node.kids.length)) return add(node.title, parents, text)
    add(node.title, parents, node.body.join('\n'))
    for (const k of node.kids) walk(k, [...parents, node.title].filter(Boolean))
  }
  for (const top of root.kids) {
    // "# Chapter" is level 1 and dropped; its level-2 headings are the top sections.
    walk(top, [])
  }
  if (root.body.join('').trim()) out.unshift({ id: `${chapter.id}-intro`, ch: chapter.id, t: chapter.title, p: '', x: root.body.join('\n').trim() })
  return out
}

const all = []
for (const ch of CHAPTERS) {
  const res = await fetch(ROOT + ch.file)
  if (!res.ok) throw new Error(`${ch.file}: HTTP ${res.status}`)
  let md = await res.text()
  if (ch.until) md = md.slice(0, md.indexOf(ch.until))
  md = md.replace(/^# .*\n/, '')
  // Every glossary term is its own entry; the source has one at the wrong heading level ("### Swim Speed").
  if (ch.id === 'glossary') md = md.replace(/^#{3,6} /gm, '#### ')
  const list = sections(ch, tree(clean(md)))
  console.log(ch.title, list.length, 'sections', Math.round(list.reduce((s, x) => s + x.x.length, 0) / 1024), 'KB')
  all.push(...list)
}

const data = { chapters: CHAPTERS.map(({ id, title }) => ({ id, title })), sections: all }
await writeFile(OUT, JSON.stringify(data))
console.log('wrote', all.length, 'sections')
