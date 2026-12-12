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
