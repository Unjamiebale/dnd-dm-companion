import { ABILITY_NAMES, SKILLS } from '../../data/character'
import { CLASSIC_PAGES, type ClassicPage } from './classicLayout'

/**
 * Reading the official 5e character sheet without any AI: from a filled-in PDF's form boxes, from
 * a PDF's printed text, or from words read off a photo. Everything here is plain logic so it can be
 * tested; the PDF and picture handling is in pdf.ts and ocr.ts.
 */

/** What's in each box of the sheet, by the box's name on the official fillable PDF. */
export type SheetValues = Record<string, string | boolean>

export interface Word {
  text: string
  x0: number
  y0: number
  x1: number
  y1: number
}

type Pt = [number, number]

// ---------------------------------------------------------------- small readers

const clean = (v: unknown) => (typeof v === 'string' ? v.replace(/\r/g, '').replace(/[ \t]+/g, ' ').trim() : '')
/** The first whole number in a box: "+5", "−1", "16 (+3)", "30 ft." */
export function firstInt(v: unknown): number | null {
  const m = clean(v)
    .replace(/[−–—]/g, '-')
    .match(/[-+]?\s?\d+/)
  return m ? parseInt(m[0].replace(/\s/g, ''), 10) : null
}
const checked = (v: unknown) => v === true || (typeof v === 'string' && /^(yes|on|true|x|✓|✔|1)$/i.test(v.trim()))
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

const CLASSES = ['Artificer', 'Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk', 'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard']

/** "Fighter 3 / Wizard (Evoker) 2" → classes, subclasses and the total level. */
export function parseClassLevel(text: string): { class: string; subclass: string; level: number } {
  const classes: string[] = []
  const subs: string[] = []
  let level = 0
  for (const part of clean(text).split(/\s*(?:\/|,|;|\+|&|\band\b)\s*/i)) {
    if (!part) continue
    const lv = part.match(/\d+/)
    if (lv) level += Math.min(20, parseInt(lv[0], 10))
    const paren = part.match(/\(([^)]*)\)/)
    let rest = part
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\b(level|lvl|lv)\b\.?/gi, ' ')
      .replace(/\d+(st|nd|rd|th)?/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    const known = CLASSES.find((c) => new RegExp(`\\b${c}\\b`, 'i').test(rest))
    if (known) {
      const other = rest.replace(new RegExp(`\\b${known}\\b`, 'i'), ' ').replace(/[-–:]/g, ' ').replace(/\s+/g, ' ').trim()
      if (other) subs.push(other)
      rest = known
    }
    if (paren?.[1].trim()) subs.push(paren[1].trim())
    if (rest) classes.push(rest)
  }
  return { class: classes.join('/'), subclass: subs.join(', '), level }
}

const ORD = ['Cantrips', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th']

const LANGUAGES =
  /^(common|dwarvish|elvish|giant|gnomish|goblin|halfling|orcish|orc|abyssal|celestial|draconic|deep speech|infernal|primordial|sylvan|undercommon|thieves'? cant|druidic|common sign language|sign language|aquan|auran|ignan|terran)( \(.*\))?$/i

/** "Languages: Common, Elvish" lines go to languages, the rest are proficiencies. */
function splitLanguages(text: string): { languages: string; proficiencies: string } {
  const langs: string[] = []
  const profs: string[] = []
  let inLang = false
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const m = line.match(/^[=\-*•\s]*languages?\b[=\-*:\s]*(.*)$/i)
    const heading = /^[=\-*\s]*[A-Z][A-Za-z ]+[=\-*:\s]*$/.test(line) && /[=:*-]|^[A-Z ]+$/.test(line)
    if (m) {
      inLang = true
      if (m[1].replace(/[=*-]/g, '').trim()) langs.push(m[1].replace(/[=*]/g, '').trim())
    } else if (heading) {
      inLang = false
      profs.push(line)
    } else (inLang ? langs : profs).push(line)
  }
  // No "Languages" heading: pick the known languages out of the lists.
  if (!langs.length) {
    const kept: string[] = []
    for (const line of profs) {
      const parts = line.split(/\s*[,;]\s*/)
      const found = parts.filter((p) => LANGUAGES.test(p.trim()))
      langs.push(...found)
      const rest = parts.filter((p) => !LANGUAGES.test(p.trim()))
      if (rest.join('').trim()) kept.push(rest.join(', '))
    }
    return { languages: langs.join(', '), proficiencies: kept.join('\n') }
  }
  return { languages: langs.join(', '), proficiencies: profs.join('\n') }
}

/** Equipment box lines → inventory. Understands "2 Daggers", "Dagger x2", "Rations (10)". */
export function parseEquipment(text: string): { name: string; qty: number; note: string }[] {
  const items: { name: string; qty: number; note: string }[] = []
  for (const piece of clean(text).split(/\n|,|;|•/)) {
    let s = piece.replace(/^[\s*\-–•]+/, '').trim()
    if (!s || s.length < 2 || /^[=\-*_\s]*[A-Z ]+[=\-*_\s]*:?$/.test(s) && s === s.toUpperCase() && s.length > 12) continue
    let qty = 1
    let m = s.match(/^(\d+)\s*[x×]?\s+(.+)$/i)
    if (m) [qty, s] = [parseInt(m[1], 10), m[2]]
    else if ((m = s.match(/^(.+?)\s*(?:[x×]\s*(\d+)|\((\d+)\))$/i))) [s, qty] = [m[1], parseInt(m[2] ?? m[3], 10)]
    const note = s.match(/\(([^)]*)\)\s*$/)
    if (note) s = s.slice(0, note.index).trim()
    if (s) items.push({ name: s, qty: Math.max(1, Math.min(999, qty)), note: note?.[1].trim() ?? '' })
  }
  return items
}

// ---------------------------------------------------------------- box geometry from the official layout

const PAGE_OF = new Map<string, { page: number; box: [number, number, number, number]; kind: 't' | 'c' }>()
CLASSIC_PAGES.forEach((p, i) => p.fields.forEach(([name, kind, ...box]) => PAGE_OF.set(name, { page: i, box, kind })))

const SKILL_FIELD = new Map(SKILLS.map((s) => [norm(s.name.split(' ')[0] === 'Sleight' ? 'SleightofHand' : s.name.split(' ')[0]), s.name]))

/** Which skill or save each proficiency circle belongs to: the box just to its right on the same row. */
function circleOwners(): Map<string, string> {
  const out = new Map<string, string>()
  const p1 = CLASSIC_PAGES[0]
  for (const [name, kind, , y0, x1, y1] of p1.fields) {
    if (kind !== 'c') continue
    const cy = (y0 + y1) / 2
    let best: string | null = null
    let dist = Infinity
    for (const [n2, k2, a0, b0, , b1] of p1.fields) {
      if (k2 !== 't' || a0 < x1 - 1 || a0 - x1 > 20) continue
      const d = Math.abs((b0 + b1) / 2 - cy)
      if (d < 4 && d < dist) [best, dist] = [n2, d]
    }
    if (best) out.set(name, best)
  }
  return out
}
const CIRCLES = circleOwners()

/** Spell boxes and slot totals by spell level, from the level numbers printed on the spells page. */
function spellLevels(): Map<string, number> {
  const p3 = CLASSIC_PAGES[2]
  const heads = p3.words.filter((w) => /^[0-9]$/.test(w[0])).map(([t, x0, y0]) => ({ lv: +t, x: x0, y: y0 }))
  const out = new Map<string, number>()
  for (const [name, , x0, y0] of p3.fields) {
    if (!/^(Spells|SlotsTotal|SlotsRemaining) \d+$/.test(name)) continue
    const above = heads.filter((h) => h.y <= y0 + 4 && x0 >= h.x - 40 && x0 - h.x < 150)
    above.sort((a, b) => b.y - a.y)
    if (above[0]) out.set(name, above[0].lv)
  }
  return out
}
const SPELL_LEVEL = spellLevels()

// ---------------------------------------------------------------- other fillable sheets

/** Common names other fillable sheets use for the same boxes. */
const ALIASES: [string, RegExp][] = [
  ['CharacterName', /^(character)?name$|^charname$/],
  ['ClassLevel', /^class(and|&)?level|^class$/],
  ['PlayerName', /^player(name)?$/],
  ['Race', /^(race|species|ancestry)$/],
  ['Background', /^background$/],
  ['Alignment', /^alignment$/],
  ['XP', /^(xp|experience(points)?)$/],
  ['AC', /^(ac|armou?rclass)$/],
  ['Speed', /^speed$/],
  ['ProfBonus', /^(prof(iciency)?bonus|pb)$/],
  ['HPMax', /^(hp)?max(imum)?(hp|hitpoints)?$|^hitpointmaximum$/],
  ['HPCurrent', /^(hp)?current(hp|hitpoints)?$/],
  ['HPTemp', /^(hp)?temp(orary)?(hp|hitpoints)?$/],
  ['HD', /^(hd|hitdice)$/],
  ['Equipment', /^(equipment|inventory|gear)$/],
  ['ProficienciesLang', /^(other)?proficiencies(and)?(languages?)?$/],
  ['Features and Traits', /^features(and)?traits$|^features$/],
  ['Backstory', /^backstory$/],
]
for (const a of ABILITY_NAMES) ALIASES.push([a.slice(0, 3).toUpperCase(), new RegExp(`^(${a.slice(0, 3).toLowerCase()}|${a.toLowerCase()})(score)?$`)])

/** Rename boxes from other fillable sheets to the official names where the meaning is clear. */
export function withOfficialNames(values: SheetValues): SheetValues {
  const out: SheetValues = {}
  for (const [k, v] of Object.entries(values)) out[k.trim()] = v
  for (const [k, v] of Object.entries(values)) {
    const n = norm(k)
    const hit = ALIASES.find(([, re]) => re.test(n))
    if (hit && out[hit[0]] === undefined) out[hit[0]] = v
  }
  return out
}

/** Whether these look like the official sheet's boxes (or close enough to read). */
export function looksClassic(values: SheetValues): boolean {
  const v = withOfficialNames(values)
  return ['CharacterName', 'ClassLevel', 'STR', 'DEX', 'HPMax', 'AC'].filter((k) => clean(v[k]) || v[k] === true).length >= 2
}

// ---------------------------------------------------------------- boxes → the scanner's answer

const ABBR = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
const MOD_FIELD: Record<(typeof ABBR)[number], string> = { str: 'STRmod', dex: 'DEXmod', con: 'CONmod', int: 'INTmod', wis: 'WISmod', cha: 'CHamod' }

/**
 * Turn the sheet's boxes into the same answer the AI gives (see SHEET_SCHEMA), so it is cleaned and
 * checked the same way. `unsure` collects things worth the DM checking.
 */
export function classicToAnswer(input: SheetValues, opts: { circlesKnown?: boolean } = {}): Record<string, unknown> {
  const v = withOfficialNames(input)
  const t = (k: string) => clean(v[k])
  const unsure: string[] = []

  const cl = parseClassLevel(t('ClassLevel'))
  const level = Math.min(20, Math.max(cl.level, 1))
  const prof = firstInt(t('ProfBonus')) ?? 2 + Math.floor((level - 1) / 4)

  const abilities: Record<string, number> = {}
  const mods: Record<string, number> = {}
  for (const a of ABBR) {
    const big = firstInt(t(a.toUpperCase()))
    const small = firstInt(t(MOD_FIELD[a]))
    const fits = (score: number | null, mod: number | null) => score !== null && score >= 1 && score <= 30 && (mod === null || Math.floor((score - 10) / 2) === mod)
    // The fillable PDF puts the score in the big box; people writing on paper often put the modifier there.
    let score = fits(big, small) ? big : fits(small, big) ? small : big !== null && big >= 1 && big <= 30 && !/[+-]/.test(t(a.toUpperCase())) ? big : null
    if (score === null && small !== null && /[+-]/.test(t(MOD_FIELD[a])) === false && small >= 1 && small <= 30) score = small
    if (score === null) {
      const mod = [big, small].find((x) => x !== null && x >= -5 && x <= 10)
      if (mod !== undefined && mod !== null) {
        score = 10 + mod * 2
        unsure.push(`${a.toUpperCase()} score (guessed ${score} from its modifier)`)
      } else unsure.push(`${a.toUpperCase()} score`)
    }
    abilities[a] = score ?? 0
    mods[a] = Math.floor(((score ?? 10) - 10) / 2)
  }

  // Proficiency: the filled circles, or the bonus being high enough when circles can't be seen.
  const circles = [...CIRCLES].filter(([c]) => checked(v[c])).map(([, owner]) => owner)
  const useCircles = opts.circlesKnown !== false && (circles.length > 0 || Object.keys(v).some((k) => /^Check Box/.test(k)))
  const profBy = (field: string, ability: (typeof ABBR)[number]): 0 | 1 | 2 => {
    const bonus = firstInt(t(field))
    const extra = bonus === null ? null : bonus - mods[ability]
    if (useCircles) {
      if (!circles.includes(field)) return 0
      return extra !== null && extra >= prof * 2 ? 2 : 1
    }
    if (extra === null) return 0
    return extra >= prof * 2 ? 2 : extra >= prof ? 1 : 0
  }
  const saving_throws = ABILITY_NAMES.filter((a, i) => profBy(`ST ${a}`, ABBR[i]) > 0)
  const skills: string[] = []
  const expertise: string[] = []
  for (const [field, skill] of SKILL_FIELD) {
    const name = [...PAGE_OF.keys()].find((k) => norm(k) === field) ?? field
    const ability = ABBR[ABILITY_NAMES.indexOf(SKILLS.find((s) => s.name === skill)!.ability)]
    const p = profBy(name, ability)
    if (p) skills.push(skill)
    if (p === 2) expertise.push(skill)
  }

  const actions: Record<string, string>[] = []
  for (const i of [1, 2, 3]) {
    const name = t(i === 1 ? 'Wpn Name' : `Wpn Name ${i}`)
    const hit = t(`Wpn${i} AtkBonus`)
    const damage = t(`Wpn${i} Damage`)
    if (name || damage) actions.push({ name: name || `Attack ${i}`, time: 'Action', hit: hit && /^\d/.test(hit) ? `+${hit}` : hit, damage, notes: '' })
  }

  const hdCount = firstInt(t('HDTotal'))
  let hd = t('HD')
  if (/^d\d+$/i.test(hd) && hdCount) hd = `${hdCount}${hd.toLowerCase()}`
  else if (!hd && hdCount && cl.class && !cl.class.includes('/')) {
    const die = { Barbarian: 12, Fighter: 10, Paladin: 10, Ranger: 10, Sorcerer: 6, Wizard: 6 }[cl.class] ?? 8
    hd = `${hdCount}d${die}`
  }

  const speed = t('Speed')
  const pl = splitLanguages(t('ProficienciesLang'))

  // Spells by level from page 3.
  const byLevel: string[][] = Array.from({ length: 10 }, () => [])
  const slots: number[] = Array(10).fill(0)
  const spellNames = [...SPELL_LEVEL].sort(([a], [b]) => (PAGE_OF.get(a)?.box[1] ?? 0) - (PAGE_OF.get(b)?.box[1] ?? 0))
  for (const [name, lv] of spellNames) {
    const val = t(name)
    if (!val) continue
    if (name.startsWith('SlotsTotal')) slots[lv] = Math.max(0, firstInt(val) ?? 0)
    else if (name.startsWith('Spells')) byLevel[lv].push(val.replace(/^[○●◯•\-\s]+/, ''))
  }
  const spells = byLevel
    .map((names, lv) => {
      if (!names.length) return ''
      const slot = lv && slots[lv] ? ` (${slots[lv]} slot${slots[lv] === 1 ? '' : 's'})` : ''
      return `${ORD[lv]}${slot}: ${names.join(', ')}`
    })
    .filter(Boolean)
    .join('\n')
  const abil = t('SpellcastingAbility 2').toLowerCase()
  const spellcasting_ability = abil.startsWith('int') ? 'Intelligence' : abil.startsWith('wis') ? 'Wisdom' : abil.startsWith('cha') ? 'Charisma' : ''

  const section = (title: string, ...keys: string[]) => {
    const body = keys.map(t).filter(Boolean).join('\n')
    return body ? `${title}: ${body}` : ''
  }
  const looks = ['Age', 'Height', 'Weight', 'Eyes', 'Skin', 'Hair'].map((k) => (t(k) ? `${k} ${t(k)}` : '')).filter(Boolean)
  const notes = [
    section('Personality', 'PersonalityTraits'),
    section('Ideals', 'Ideals'),
    section('Bonds', 'Bonds'),
    section('Flaws', 'Flaws'),
    looks.length ? `Appearance: ${looks.join(', ')}` : '',
    section('Backstory', 'Backstory'),
    section('Allies & organisations', 'FactionName', 'Allies'),
    section('Treasure', 'Treasure'),
    t('XP') && t('XP') !== '0' ? `XP: ${t('XP')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n')

  const otherAttacks = t('AttacksSpellcasting')
  const features = [t('Features and Traits'), t('Feat+Traits'), otherAttacks && `ATTACKS & SPELLCASTING\n${otherAttacks}`].filter(Boolean).join('\n\n')
  const coin = (k: string) => Math.max(0, firstInt(t(k)) ?? 0)

  if (!t('CharacterName') && !t('CharacterName 2')) unsure.push('name')
  if (firstInt(t('AC')) === null) unsure.push('armor class')
  if (firstInt(t('HPMax')) === null) unsure.push('hit point maximum')
  if (!cl.class) unsure.push('class and level')

  return {
    is_character_sheet: true,
    name: t('CharacterName') || t('CharacterName 2'),
    player: t('PlayerName'),
    species: t('Race'),
    lineage: '',
    class: cl.class,
    subclass: cl.subclass,
    level,
    background: t('Background'),
    alignment: t('Alignment'),
    armor_class: firstInt(t('AC')) ?? 0,
    max_hp: firstInt(t('HPMax')) ?? 0,
    current_hp: firstInt(t('HPCurrent')) ?? 0,
    temp_hp: firstInt(t('HPTemp')) ?? 0,
    hit_dice: hd,
    speed: speed && /^\d+$/.test(speed) ? `${speed} ft.` : speed,
    abilities,
    saving_throws,
    skills,
    expertise,
    spellcasting_ability,
    languages: pl.languages,
    proficiencies: pl.proficiencies,
    features,
    actions,
    spells,
    heroic_inspiration: checked(v.Inspiration) || /^(yes|x|✓|1|insp)/i.test(t('Inspiration')),
    inventory: parseEquipment(t('Equipment')),
    coins: { cp: coin('CP'), sp: coin('SP'), ep: coin('EP'), gp: coin('GP'), pp: coin('PP') },
    notes,
    unreadable: unsure.length ? `Read offline; please check: ${unsure.join(', ')}.` : '',
  }
}

// ---------------------------------------------------------------- lining a picture up with the sheet

/** A 3×3 projective map, row-major, last entry 1. */
export type Homography = number[]

export function apply(h: Homography, [x, y]: Pt): Pt {
  const w = h[6] * x + h[7] * y + h[8]
  return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]
}

/** Solve A x = b by Gaussian elimination with partial pivoting; null if singular. */
function solve(A: number[][], b: number[]): number[] | null {
  const n = b.length
  const M = A.map((r, i) => [...r, b[i]])
  for (let c = 0; c < n; c++) {
    let p = c
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r
    if (Math.abs(M[p][c]) < 1e-12) return null
    ;[M[c], M[p]] = [M[p], M[c]]
    for (let r = 0; r < n; r++) {
      if (r === c) continue
      const f = M[r][c] / M[c][c]
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]
    }
  }
  return M.map((r, i) => r[n] / r[i])
}

/** Least-squares affine map from template points to picture points. */
function fitAffine(pairs: [Pt, Pt][]): Homography | null {
  const AtA = Array.from({ length: 3 }, () => [0, 0, 0])
  const bx = [0, 0, 0]
  const by = [0, 0, 0]
  for (const [[x, y], [u, w]] of pairs) {
    const r = [x, y, 1]
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) AtA[i][j] += r[i] * r[j]
      bx[i] += r[i] * u
      by[i] += r[i] * w
    }
  }
  const a = solve(AtA, bx)
  const b = solve(AtA, by)
  return a && b ? [...a, ...b, 0, 0, 1] : null
}

/** Least-squares projective map (for photos taken at an angle), with points normalised for stability. */
function fitHomography(pairs: [Pt, Pt][]): Homography | null {
  const norm2 = (pts: Pt[]) => {
    const mx = pts.reduce((s, p) => s + p[0], 0) / pts.length
    const my = pts.reduce((s, p) => s + p[1], 0) / pts.length
    const d = pts.reduce((s, p) => s + Math.hypot(p[0] - mx, p[1] - my), 0) / pts.length || 1
    const k = Math.SQRT2 / d
    return { f: (p: Pt): Pt => [(p[0] - mx) * k, (p[1] - my) * k], mx, my, k }
  }
  const A = norm2(pairs.map((p) => p[0]))
  const B = norm2(pairs.map((p) => p[1]))
  const AtA = Array.from({ length: 8 }, () => Array(8).fill(0) as number[])
  const Atb = Array(8).fill(0) as number[]
  for (const [p, q] of pairs) {
    const [x, y] = A.f(p)
    const [u, w] = B.f(q)
    for (const [row, rhs] of [
      [[x, y, 1, 0, 0, 0, -x * u, -y * u], u],
      [[0, 0, 0, x, y, 1, -x * w, -y * w], w],
    ] as [number[], number][]) {
      for (let i = 0; i < 8; i++) {
        Atb[i] += row[i] * rhs
        for (let j = 0; j < 8; j++) AtA[i][j] += row[i] * row[j]
      }
    }
  }
  const h = solve(AtA, Atb)
  if (!h) return null
  // Undo the normalisation: H = Tb⁻¹ · Hn · Ta
  const Hn = [...h, 1]
  const Ta = [A.k, 0, -A.k * A.mx, 0, A.k, -A.k * A.my, 0, 0, 1]
  const Tbi = [1 / B.k, 0, B.mx, 0, 1 / B.k, B.my, 0, 0, 1]
  const mul = (a: number[], b: number[]) =>
    Array.from({ length: 9 }, (_, i) => {
      const r = Math.floor(i / 3)
      const c = i % 3
      return a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]
    })
  const H = mul(Tbi, mul(Hn, Ta))
  return H.map((x) => x / H[8])
}

function editDistance(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]
    d[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cur = d[j]
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = cur
    }
  }
  return d[b.length]
}

const centre = (w: { x0: number; y0: number; x1: number; y1: number }): Pt => [(w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2]

/** Printed labels found in the picture, paired with where they are on the official sheet. */
export function anchorPairs(words: Word[], page: ClassicPage): [Pt, Pt][] {
  const counts = new Map<string, number>()
  for (const [w] of page.words) counts.set(w, (counts.get(w) ?? 0) + 1)
  const labels = page.words.filter(([w]) => counts.get(w) === 1 && (w.length >= 4 || /^[0-9]$/.test(w)))
  const pairs: [Pt, Pt][] = []
  const used = new Set<string>()
  for (const word of words) {
    const txt = word.text.replace(/[^A-Za-z0-9&]/g, '')
    if (txt.length < 4 && !(/^[0-9]$/.test(txt) && word.y1 - word.y0 > 0)) continue
    if (/^[0-9]$/.test(txt)) continue // numbers in photos are mostly what's written, not labels
    let best: (typeof labels)[number] | null = null
    for (const l of labels) {
      if (used.has(l[0])) continue
      const d = editDistance(txt, l[0])
      const ok = d === 0 || (l[0].length >= 6 && d <= 1) || (l[0].length >= 9 && d <= 2)
      if (ok && (!best || d < editDistance(txt, best[0]))) best = l
    }
    if (best) {
      used.add(best[0])
      pairs.push([centre({ x0: best[1], y0: best[2], x1: best[3], y1: best[4] }), centre(word)])
    }
  }
  return pairs
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** The map from the sheet to the picture, robust to a few misread labels. null if it can't be found. */
export function register(words: Word[], page: ClassicPage): { h: Homography; inliers: number } | null {
  const pairs = anchorPairs(words, page)
  if (pairs.length < 4) return null
  let best: { h: Homography; set: [Pt, Pt][] } | null = null
  const n = pairs.length
  const tries: [number, number, number][] = []
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) tries.push([i, j, k])
  // Plenty of combinations for a sheet; thin them out evenly if there are too many.
  const step = Math.max(1, Math.floor(tries.length / 4000))
  for (let t = 0; t < tries.length; t += step) {
    const [i, j, k] = tries[t]
    const h = fitAffine([pairs[i], pairs[j], pairs[k]])
    if (!h) continue
    const scale = Math.sqrt(Math.abs(h[0] * h[4] - h[1] * h[3]))
    if (!(scale > 0)) continue
    const tol = 8 * scale
    const set = pairs.filter(([a, b]) => dist(apply(h, a), b) < tol)
    if (!best || set.length > best.set.length) best = { h, set }
  }
  if (!best || best.set.length < 4) return null
  let h = fitAffine(best.set) ?? best.h
  // With enough labels spread over the page, allow for perspective too.
  if (best.set.length >= 8) {
    const hp = fitHomography(best.set)
    const err = (m: Homography) => best!.set.reduce((s, [a, b]) => s + dist(apply(m, a), b), 0)
    if (hp && err(hp) < err(h)) h = hp
  }
  return { h, inliers: best.set.length }
}

/** Where a box of the sheet is in the picture, as an upright rectangle; pad (in sheet points) widens it, or narrows it if negative. */
export function boxInPicture(h: Homography, [x0, y0, x1, y1]: [number, number, number, number], padX = 0, padY = padX): Word {
  const pts = [
    [x0 - padX, y0 - padY],
    [x1 + padX, y0 - padY],
    [x0 - padX, y1 + padY],
    [x1 + padX, y1 + padY],
  ].map((p) => apply(h, p as Pt))
  return {
    text: '',
    x0: Math.min(...pts.map((p) => p[0])),
    y0: Math.min(...pts.map((p) => p[1])),
    x1: Math.max(...pts.map((p) => p[0])),
    y1: Math.max(...pts.map((p) => p[1])),
  }
}

/** Which page of the sheet the words came from, and how it lines up. */
export function findPage(words: Word[]): { page: number; h: Homography; inliers: number } | null {
  let best: { page: number; h: Homography; inliers: number } | null = null
  CLASSIC_PAGES.forEach((p, i) => {
    const r = register(words, p)
    if (r && (!best || r.inliers > best.inliers)) best = { page: i, ...r }
  })
  return best && (best as { inliers: number }).inliers >= 5 ? best : null
}

/** Text already placed on the page (a PDF's printed text): gather it into the boxes it falls in. */
export function wordsToValues(words: Word[], page: number, h: Homography): SheetValues {
  const out: SheetValues = {}
  const p = CLASSIC_PAGES[page]
  const labelWords = new Set(p.words.map((w) => w[0].toLowerCase()))
  const boxes = p.fields.filter((f) => f[1] === 't').map((f) => ({ name: f[0], at: boxInPicture(h, [f[2], f[3], f[4], f[5]]) }))
  const inside = new Map<string, Word[]>()
  for (const w of words) {
    const [cx, cy] = centre(w)
    // Smallest box containing the word's middle.
    let hit: (typeof boxes)[number] | null = null
    for (const b of boxes) {
      if (cx < b.at.x0 || cx > b.at.x1 || cy < b.at.y0 || cy > b.at.y1) continue
      if (!hit || (b.at.x1 - b.at.x0) * (b.at.y1 - b.at.y0) < (hit.at.x1 - hit.at.x0) * (hit.at.y1 - hit.at.y0)) hit = b
    }
    if (!hit) continue
    // The big boxes' own printed titles sit inside them on the paper sheet.
    if (labelWords.has(w.text.replace(/[^A-Za-z&]/g, '').toLowerCase()) && w.text === w.text.toUpperCase() && w.text.length > 3) continue
    inside.set(hit.name, [...(inside.get(hit.name) ?? []), w])
  }
  for (const [name, ws] of inside) out[name] = joinWords(ws)
  return out
}

/** The page's tilt, from the slope of its text lines' baselines (radians). */
export function tiltOf(baselines: { x0: number; y0: number; x1: number; y1: number }[]): number {
  const angles = baselines.filter((b) => b.x1 - b.x0 > 60).map((b) => Math.atan2(b.y1 - b.y0, b.x1 - b.x0))
  if (!angles.length) return 0
  angles.sort((a, b) => a - b)
  return angles[Math.floor(angles.length / 2)]
}

/** Turn words' positions back by the page's tilt, so lines line up again. */
export function straighten(words: Word[], angle: number): Word[] {
  if (Math.abs(angle) < 0.005) return words
  const c = Math.cos(-angle)
  const s = Math.sin(-angle)
  return words.map((w) => {
    const [cx, cy] = centre(w)
    const x = cx * c - cy * s
    const y = cx * s + cy * c
    const hw = (w.x1 - w.x0) / 2
    const hh = (w.y1 - w.y0) / 2
    return { text: w.text, x0: x - hw, y0: y - hh, x1: x + hw, y1: y + hh }
  })
}

/** Words → text in reading order, with line breaks where the lines are. */
export function joinWords(ws: Word[]): string {
  const sorted = [...ws].sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)
  const lines: Word[][] = []
  for (const w of sorted) {
    const line = lines.find((l) => {
      const ref = l[0]
      const mid = (w.y0 + w.y1) / 2
      return mid > ref.y0 && mid < ref.y1
    })
    if (line) line.push(w)
    else lines.push([w])
  }
  return lines.map((l) => l.sort((a, b) => a.x0 - b.x0).map((w) => w.text).join(' ')).join('\n')
}

/** Kinds of box, for reading each one well from a photo. */
export function boxKind(name: string): 'number' | 'line' | 'block' | 'check' {
  const f = PAGE_OF.get(name)
  if (f?.kind === 'c') return 'check'
  if (/^(STR|DEX|CON|INT|WIS|CHA)(mod)?$|^CHamod$|^(AC|Initiative|Speed|ProfBonus|HPMax|HPCurrent|HPTemp|HDTotal|Passive|CP|SP|EP|GP|PP|XP)$|^ST |AtkBonus|^SlotsTotal|^SlotsRemaining|^SpellSaveDC|^SpellAtkBonus/.test(name) || SKILL_FIELD.has(norm(name))) return 'number'
  const [, , x0, y0, x1, y1] = CLASSIC_PAGES[f?.page ?? 0].fields.find((x) => x[0] === name) ?? ['', 't', 0, 0, 0, 0]
  return y1 - y0 > 30 && x1 - x0 > 60 ? 'block' : 'line'
}

/** The boxes worth reading from a photo of each page, most useful first. */
export function boxesToRead(page: number): ClassicPage['fields'] {
  return CLASSIC_PAGES[page].fields.filter(([name]) => !/^(SlotsRemaining|SpellSaveDC|SpellAtkBonus|CharacterName 2|Spellcasting Class)/.test(name))
}

/** Common OCR slips: "|" for "I", stray marks from the box's lines. */
export function tidyOcr(raw: string, kind: 'number' | 'line' | 'block'): string {
  if (kind === 'number') {
    const m = raw.replace(/[−–—]/g, '-').match(/[+-]?\d+/)
    return m ? m[0] : ''
  }
  const lines = raw
    .split('\n')
    .map((l) =>
      clean(l)
        .replace(/(^|\s)\|(?=\s)/g, '$1I')
        .replace(/^[|_\-—=~.,:;'"‘’“”\s]+|[|_\-—=~\s]+$/g, '')
        .trim(),
    )
    .filter((l) => l.replace(/[^A-Za-z0-9]/g, '').length >= 2)
  // A line that carries on (ends in a comma, or the next starts in lower case) was only wrapped by the box.
  const out: string[] = []
  for (const l of lines) {
    const prev = out.at(-1)
    if (prev !== undefined && (/[,&-]$/.test(prev) || /^[a-z(]/.test(l))) out[out.length - 1] = `${prev} ${l}`
    else out.push(l)
  }
  return out.join('\n')
}

/** A greyscale picture: one byte a pixel, 0 black to 255 white. */
export interface Gray {
  data: Uint8Array
  w: number
  h: number
}

/** The OCR the platform has (tesseract in the browser and in tests). */
export interface Ocr {
  /** Every word on the page with where it is. */
  words(img: Gray): Promise<Word[]>
  /** The text in a small upright picture of one box. */
  text(img: Gray, kind: 'number' | 'line' | 'block'): Promise<string>
}

function sample(img: Gray, x: number, y: number): number {
  if (x < 0 || y < 0 || x > img.w - 1 || y > img.h - 1) return 255
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(img.w - 1, x0 + 1)
  const y1 = Math.min(img.h - 1, y0 + 1)
  const fx = x - x0
  const fy = y - y0
  const d = img.data
  const top = d[y0 * img.w + x0] * (1 - fx) + d[y0 * img.w + x1] * fx
  const bot = d[y1 * img.w + x0] * (1 - fx) + d[y1 * img.w + x1] * fx
  return top * (1 - fy) + bot * fy
}

/**
 * Cut a box of the sheet out of the picture, straightened, at `scale` pixels per sheet point, with
 * a white margin, and with the paper brightened to white so shadows don't read as ink.
 */
export function cutBox(img: Gray, h: Homography, [x0, y0, x1, y1]: [number, number, number, number], scale: number, margin = 8): Gray {
  const w = Math.max(1, Math.round((x1 - x0) * scale))
  const hh = Math.max(1, Math.round((y1 - y0) * scale))
  const out: Gray = { data: new Uint8Array((w + margin * 2) * (hh + margin * 2)).fill(255), w: w + margin * 2, h: hh + margin * 2 }
  const vals = new Float32Array(w * hh)
  for (let j = 0; j < hh; j++) {
    for (let i = 0; i < w; i++) {
      const [px, py] = apply(h, [x0 + (i + 0.5) / scale, y0 + (j + 0.5) / scale])
      vals[j * w + i] = sample(img, px, py)
    }
  }
  const sorted = Float32Array.from(vals).sort()
  const hi = sorted[Math.floor(sorted.length * 0.9)]
  const lo = Math.min(sorted[Math.floor(sorted.length * 0.02)], hi - 90)
  const k = 255 / Math.max(1, hi - lo)
  for (let j = 0; j < hh; j++) {
    for (let i = 0; i < w; i++) out.data[(j + margin) * out.w + i + margin] = Math.max(0, Math.min(255, Math.round((vals[j * w + i] - lo) * k)))
  }
  return out
}

/** Turn a picture by -angle (radians) about its middle, so tilted text runs level. */
export function rotateGray(img: Gray, angle: number): Gray {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const w = Math.ceil(Math.abs(img.w * c) + Math.abs(img.h * s))
  const h = Math.ceil(Math.abs(img.w * s) + Math.abs(img.h * c))
  const out: Gray = { data: new Uint8Array(w * h), w, h }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x - w / 2
      const dy = y - h / 2
      out.data[y * w + x] = sample(img, dx * c - dy * s + img.w / 2, dx * s + dy * c + img.h / 2)
    }
  }
  return out
}

/** Double a picture's size, for labels too small to read. */
function enlarge(img: Gray): Gray {
  const out: Gray = { data: new Uint8Array(img.w * img.h * 4), w: img.w * 2, h: img.h * 2 }
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) out.data[y * out.w + x] = sample(img, x / 2, y / 2)
  return out
}

/** Whether a proficiency circle is filled: find the circle by its ink, then look at its middle. */
export function circleFilled(img: Gray, h: Homography, [x0, y0, x1, y1]: [number, number, number, number]): boolean {
  const size = Math.max(x1 - x0, y1 - y0)
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const scale = 8
  const reach = size * 0.8
  const cut = cutBox(img, h, [cx - reach, cy - reach, cx + reach, cy + reach], scale, 0)
  // The middle of the dark pixels near the circle (its ring, and the fill if any) is the circle's middle.
  let sx = 0
  let sy = 0
  let n = 0
  for (let y = 0; y < cut.h; y++) {
    for (let x = 0; x < cut.w; x++) {
      if (cut.data[y * cut.w + x] < 128) {
        sx += x
        sy += y
        n++
      }
    }
  }
  const near = n > 10 && Math.hypot(sx / n - cut.w / 2, sy / n - cut.h / 2) < size * scale * 0.35
  const mx = near ? sx / n : cut.w / 2
  const my = near ? sy / n : cut.h / 2
  const r = size * scale * 0.13
  let dark = 0
  let all = 0
  for (let y = Math.floor(my - r); y <= my + r; y++) {
    for (let x = Math.floor(mx - r); x <= mx + r; x++) {
      if (x < 0 || y < 0 || x >= cut.w || y >= cut.h || Math.hypot(x - mx, y - my) > r) continue
      all++
      if (cut.data[y * cut.w + x] < 128) dark++
    }
  }
  return all > 0 && dark / all > 0.4
}

/** Read one photographed page of the official sheet, or null if it isn't one. */
export async function readClassicPicture(img: Gray, ocr: Ocr, progress?: (done: number, total: number) => void): Promise<{ page: number; values: SheetValues } | null> {
  let found = findPage(await ocr.words(img))
  // A sheet far from the camera has labels too small to read: try again at twice the size.
  if (!found && img.w * img.h <= 6_000_000) {
    const big = findPage(await ocr.words(enlarge(img)))
    if (big) found = { ...big, h: [big.h[0] / 2, big.h[1] / 2, big.h[2] / 2, big.h[3] / 2, big.h[4] / 2, big.h[5] / 2, big.h[6], big.h[7], big.h[8]] }
  }
  if (!found) return null
  const values: SheetValues = {}
  const boxes = boxesToRead(found.page)
  let done = 0
  for (const [name, , ...rect] of boxes) {
    progress?.(done++, boxes.length)
    const kind = boxKind(name)
    const [x0, y0, x1, y1] = rect
    const corner = apply(found.h, [x0, y0])
    const far = apply(found.h, [x1, y1])
    if (Math.min(...corner, ...far) < -5 || Math.max(corner[0], far[0]) > img.w + 5 || Math.max(corner[1], far[1]) > img.h + 5) continue
    if (kind === 'check') {
      values[name] = circleFilled(img, found.h, rect)
      continue
    }
    // Writing often starts right at a box's left edge, so look a little wider, except in the small
    // framed number boxes, where the frame would get in the way. Numbers get a second look if missed.
    const inset = (k: number): [number, number, number, number] => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, x1 - (x1 - x0) * k, y1 - (y1 - y0) * k]
    const wide: [number, number, number, number] = [x0 - 3, y0 + (kind === 'block' ? 0 : 0.5), x1 + 3, y1 - (kind === 'block' ? 0 : 0.5)]
    const framed = kind === 'number' && x1 - x0 < 50
    const tries = kind !== 'number' ? [wide] : framed ? [inset(0.06), inset(0.16)] : [wide, inset(0.04)]
    for (const area of tries) {
      const scale = kind === 'block' ? 3.5 : Math.max(2, Math.min(6, 56 / (area[3] - area[1])))
      const text = tidyOcr(await ocr.text(cutBox(img, found.h, area, scale), kind), kind)
      if (text) {
        values[name] = text
        break
      }
    }
  }
  progress?.(boxes.length, boxes.length)
  return { page: found.page, values }
}
