/** Spell names in a character's notes, and which class spell lists a character can use. */

/** Classes with their own spell list in the SRD. */
export const SPELL_LIST_CLASSES = ['Bard', 'Cleric', 'Druid', 'Paladin', 'Ranger', 'Sorcerer', 'Warlock', 'Wizard']

/** The spellcasting classes in a class field like "Rogue 3 / Wizard 2". */
export function spellClasses(classText: string): string[] {
  const t = classText.toLowerCase()
  return SPELL_LIST_CLASSES.filter((c) => new RegExp(`\\b${c.toLowerCase()}\\b`).test(t))
}

/** Split text into plain parts and the spell names found in it (whole words, any case, longest names first). */
export function findSpells(text: string, spells: { id: string; name: string }[]): ({ text: string } | { text: string; id: string })[] {
  if (!text || !spells.length) return [{ text }]
  const byName = new Map(spells.map((sp) => [sp.name.toLowerCase(), sp.id]))
  const names = [...byName.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const re = new RegExp(`(?<![\\w'’])(${names.join('|')})(?![\\w'’])`, 'gi')
  const out: ({ text: string } | { text: string; id: string })[] = []
  let at = 0
  for (const m of text.matchAll(re)) {
    if (m.index > at) out.push({ text: text.slice(at, m.index) })
    out.push({ text: m[0], id: byName.get(m[0].toLowerCase())! })
    at = m.index + m[0].length
  }
  if (at < text.length) out.push({ text: text.slice(at) })
  return out
}

/** "Cantrips", "1st", "2nd", … as used for the lines of a character's Spells box. */
export function levelLineLabel(level: number): string {
  if (level === 0) return 'Cantrips'
  const suffix = level === 1 ? 'st' : level === 2 ? 'nd' : level === 3 ? 'rd' : 'th'
  return `${level}${suffix}`
}

/** The spell level a line of the Spells box is for ("Cantrips: …", "1st (2 slots): …", "Level 3: …"), or null. */
export function lineLevel(line: string): number | null {
  const t = line.trim().toLowerCase()
  if (/^cantrips?\b/.test(t)) return 0
  const m = /^(?:(\d)(?:st|nd|rd|th)\b|level\s*(\d)\b)/.exec(t)
  return m ? Number(m[1] ?? m[2]) : null
}

/** Whether the Spells box already names this spell (whole name, any case). */
export function hasSpell(text: string, name: string): boolean {
  return findSpells(text, [{ id: 'x', name }]).some((p) => 'id' in p)
}

/**
 * Add a spell to a character's Spells box, on the line for its level: "1st (2 slots): Magic Missile" becomes
 * "1st (2 slots): Magic Missile, Shield". With no line for that level, one is added in level order.
 */
export function addSpellToText(text: string, name: string, level: number): string {
  if (hasSpell(text, name)) return text
  const lines = text.replace(/\s+$/, '').split('\n')
  if (!text.trim()) return `${levelLineLabel(level)}: ${name}`
  const at = lines.findIndex((l) => lineLevel(l) === level)
  if (at >= 0) {
    const line = lines[at].replace(/\s+$/, '')
    lines[at] = /:$/.test(line) ? `${line} ${name}` : /:/.test(line) ? `${line}, ${name}` : `${line}: ${name}`
    return lines.join('\n')
  }
  // A new line after the last line of a lower level, or before the first higher one.
  let after = -1
  lines.forEach((l, i) => {
    const lv = lineLevel(l)
    if (lv !== null && lv < level) after = i
  })
  const before = lines.findIndex((l) => {
    const lv = lineLevel(l)
    return lv !== null && lv > level
  })
  const pos = after >= 0 ? after + 1 : before >= 0 ? before : lines.length
  lines.splice(pos, 0, `${levelLineLabel(level)}: ${name}`)
  return lines.join('\n')
}
