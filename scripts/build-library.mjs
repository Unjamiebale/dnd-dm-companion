// Builds the extra reference library (public/srd/library/) from Open5e
// (https://open5e.com), which collects openly licensed 5e material: SRD 5.1 and
// books from Kobold Press, EN Publishing and others under the OGL 1.0a or CC-BY-4.0.
//
// SRD 5.2 is skipped (the app's own data already has it), and SRD 5.1 entries
// whose name SRD 5.2 already uses are skipped too, so the lists have no doubles.
// Each source gets its own files, so none is too big for the offline cache.
//
// Run: node scripts/build-library.mjs          (O5E_CACHE=dir keeps downloads between runs)
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'

const API = 'https://api.open5e.com'
const OUT = new URL('../public/srd/library/', import.meta.url)
const SRD = new URL('../public/srd/', import.meta.url)
const CACHE = process.env.O5E_CACHE
/**
 * Skipped: the SRD 5.2 (already in the app), a picture pack, and the 2016
 * Tome of Beasts (its 2023 edition is included and repeats nearly all of it).
 */
const SKIP_DOCS = new Set(['srd-2024', 'elderberry-inn-icons', 'tob'])
/** Keep each file well under Workbox's 2 MB precache limit. */
const MAX_BYTES = 1_400_000

async function getJson(url) {
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'dm-companion-build' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (err) {
      if (i >= 3) throw new Error(`${url}: ${err}`)
      await new Promise((r) => setTimeout(r, 3000))
    }
  }
}

/** Every record from an Open5e v2 list, following its pages. */
async function all(endpoint) {
  const cached = CACHE && (await readFile(`${CACHE}/${endpoint}.json`, 'utf8').catch(() => null))
  if (cached) return JSON.parse(cached)
  const out = []
  for (let url = `${API}/v2/${endpoint}/?limit=500`; url; ) {
    const page = await getJson(url)
    out.push(...page.results)
    url = page.next
    console.log(endpoint, out.length)
  }
  if (CACHE) await writeFile(`${CACHE}/${endpoint}.json`, JSON.stringify(out))
  return out
}

const docOf = (x) => x.document?.key ?? x.document
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const tidy = (s) => (s ?? '').replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
const signed = (n) => (n >= 0 ? `+${n}` : `${n}`)
const ABILS = ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma']
const SHORT = { strength: 'Str', dexterity: 'Dex', constitution: 'Con', intelligence: 'Int', wisdom: 'Wis', charisma: 'Cha' }
const XP = { 0: 10, 0.125: 25, 0.25: 50, 0.5: 100, 1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800, 6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900, 11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000, 16: 15000, 17: 18000, 18: 20000, 19: 22000, 20: 25000, 21: 33000, 22: 41000, 23: 50000, 24: 62000, 25: 75000, 26: 90000, 27: 105000, 28: 120000, 29: 135000, 30: 155000 }
const pbFor = (cr) => (cr < 5 ? 2 : cr < 9 ? 3 : cr < 13 ? 4 : cr < 17 ? 5 : cr < 21 ? 6 : cr < 25 ? 7 : cr < 29 ? 8 : 9)

// ---------- monsters ----------

function speed(s) {
  if (!s) return '30 ft.'
  const u = s.unit === 'feet' || !s.unit ? 'ft.' : s.unit
  const parts = [`${s.walk ?? 0} ${u}`]
  for (const k of ['burrow', 'climb', 'fly', 'swim']) if (s[k]) parts.push(`${k} ${s[k]} ${u}${k === 'fly' && s.hover ? ' (hover)' : ''}`)
  return parts.join(', ')
}

function usage(a) {
  const u = a.usage_limits
  if (!u || /\(/.test(a.name)) return ''
  if (u.type === 'PER_DAY') return ` (${u.param}/Day)`
  if (u.type === 'RECHARGE_ON_ROLL') return u.param >= 6 ? ' (Recharge 6)' : ` (Recharge ${u.param}–6)`
  if (u.type === 'RECHARGE_AFTER_REST') return ' (Recharges after a Short or Long Rest)'
  return ''
}

function monster(c) {
  const ab = ABILS.map((a) => c.ability_scores?.[a] ?? 10)
  const saves = Object.entries(c.saving_throws ?? {}).map(([k, v]) => `${SHORT[k]} ${signed(v)}`).join(', ')
  const skills = Object.entries(c.skill_bonuses ?? {}).map(([k, v]) => `${k.split('_').map(cap).join(' ')} ${signed(v)}`).join(', ')
  const ri = c.resistances_and_immunities ?? {}
  const imm = [ri.damage_immunities_display, ri.condition_immunities_display].filter(Boolean).join('; ')
  const senses = [
    c.blindsight_range && `Blindsight ${c.blindsight_range} ft.`,
    c.darkvision_range && `Darkvision ${c.darkvision_range} ft.`,
    c.tremorsense_range && `Tremorsense ${c.tremorsense_range} ft.`,
    c.truesight_range && `Truesight ${c.truesight_range} ft.`,
    `Passive Perception ${c.passive_perception ?? 10 + Math.floor((ab[4] - 10) / 2)}`,
  ].filter(Boolean)
  const acts = [...(c.actions ?? [])].sort((a, b) => (a.order_in_statblock ?? 99) - (b.order_in_statblock ?? 99))
  // Open5e sometimes repeats a legendary action as a plain action ("Psychic Drain (Costs 2 Actions)").
  const legendaryNames = new Set(acts.filter((a) => a.action_type === 'LEGENDARY_ACTION').map((a) => a.name.replace(/\s*\(.*$/, '')))
  const block = (type) =>
    acts
      .filter((a) => a.action_type === type && !(type === 'ACTION' && /\(Costs \d/.test(a.name) && legendaryNames.has(a.name.replace(/\s*\(.*$/, ''))))
      .map((a) => ({
        n: `${a.name}${usage(a)}${a.legendary_action_cost > 1 && !/Costs/.test(a.name) ? ` (Costs ${a.legendary_action_cost} Actions)` : ''}`,
        d: tidy(a.desc),
      }))
  const cr = Number(c.challenge_rating ?? 0)
  const out = {
    id: c.key,
    name: c.name,
    size: c.size?.name ?? 'Medium',
    type: (c.type?.name ?? 'monstrosity').toLowerCase(),
    align: c.alignment || 'unaligned',
    ac: c.armor_class ?? 10,
    ...(c.armor_detail ? { acNote: c.armor_detail } : {}),
    hp: c.hit_points ?? 1,
    hd: (c.hit_dice ?? '').replace(/\s*([+-])\s*/, ' $1 '),
    speed: speed(c.speed),
    ab,
    ...(saves ? { saves } : {}),
    ...(skills ? { skills } : {}),
    ...(ri.damage_vulnerabilities_display ? { vuln: ri.damage_vulnerabilities_display } : {}),
    ...(ri.damage_resistances_display ? { res: ri.damage_resistances_display } : {}),
    ...(imm ? { imm } : {}),
    senses: senses.join(', '),
    lang: c.languages?.as_string || '—',
    cr,
    xp: c.experience_points ?? XP[cr] ?? 0,
    pb: c.proficiency_bonus ?? pbFor(cr),
    src: docOf(c),
  }
  const traits = (c.traits ?? []).map((t) => ({ n: t.name, d: tidy(t.desc) }))
  const parts = { traits, actions: block('ACTION'), bonus: block('BONUS_ACTION'), reactions: block('REACTION'), legendary: block('LEGENDARY_ACTION') }
  for (const [k, v] of Object.entries(parts)) if (v.length) out[k] = v
  return out
}

// ---------- spells and items ----------

const TIME = { action: 'Action', 'bonus-action': 'Bonus Action', reaction: 'Reaction', round: '1 round' }
function castTime(s) {
  const t = TIME[s.casting_time] ?? s.casting_time.replace(/^(\d+)([a-z]+)$/, (_, n, u) => `${n} ${n === '1' ? u.replace(/s$/, '') : u}`)
  return s.casting_time === 'reaction' && s.reaction_condition ? `${t}, ${s.reaction_condition}` : t
}

function spell(s) {
  const comp = [s.verbal && 'V', s.somatic && 'S', s.material && `M${s.material_specified ? ` (${s.material_specified.trim()})` : ''}`].filter(Boolean).join(', ')
  return {
    id: s.key,
    name: s.name,
    level: s.level ?? 0,
    school: s.school?.name ?? '',
    classes: (s.classes ?? []).map((c) => c.name),
    time: castTime(s),
    ...(s.ritual ? { ritual: true } : {}),
    range: s.range_text ? cap(s.range_text) : 'Self',
    comp: comp || '—',
    dur: cap(s.duration ?? ''),
    ...(s.concentration ? { conc: true } : {}),
    desc: tidy(s.desc),
    ...(s.higher_level ? { higher: tidy(s.higher_level) } : {}),
    src: docOf(s),
  }
}

function item(i) {
  return {
    id: i.key,
    name: i.name,
    kind: i.category?.name ?? 'Wondrous Item',
    rarity: i.rarity?.name ?? 'Varies',
    ...(i.requires_attunement ? { attune: true } : {}),
    desc: tidy(i.desc) + (i.attunement_detail ? `\n\n_Requires attunement ${i.attunement_detail.replace(/^by\s+/i, 'by ')}._` : ''),
    src: docOf(i),
  }
}

// ---------- feats, species and backgrounds, as rules sections ----------

const slugOf = (key) => key.replace(/_/g, '-')

function featSection(f) {
  const lines = [tidy(f.desc)]
  if (f.prerequisite) lines.unshift(`_Prerequisite: ${f.prerequisite}_`)
  const benefits = (f.benefits ?? []).map((b) => tidy(b.desc)).filter(Boolean)
  if (benefits.length) lines.push(benefits.map((b) => `- ${b.replace(/\n+/g, ' ')}`).join('\n'))
  return { id: `more-feats-${slugOf(f.key)}`, ch: 'more-feats', t: f.name, p: f.type ? cap(String(f.type).toLowerCase()) : '', x: lines.filter(Boolean).join('\n\n'), src: docOf(f) }
}

function speciesSection(s) {
  const traits = (s.traits ?? []).map((t) => {
    const d = tidy(t.desc).replace(/^\*\*_?[^*]+?_?\*\*\s*/, '')
    return `**${t.name}.** ${d}`
  })
  const parent = s.subspecies_of ? `Subspecies` : ''
  return { id: `more-species-${slugOf(s.key)}`, ch: 'more-species', t: s.name, p: parent, x: [tidy(s.desc), ...traits].filter(Boolean).join('\n\n'), src: docOf(s) }
}

function backgroundSection(b) {
  const benefits = (b.benefits ?? []).map((x) => `#### ${x.name}\n${tidy(x.desc)}`)
  return { id: `more-backgrounds-${slugOf(b.key)}`, ch: 'more-backgrounds', t: b.name, p: '', x: [tidy(b.desc), ...benefits].filter(Boolean).join('\n\n'), src: docOf(b) }
}

// ---------- write ----------

const files = { monsters: [], spells: [], items: [], rules: [] }
const used = new Set()

/** Write one source's entries for a kind, split into parts that fit the offline cache. */
async function emit(kind, doc, list) {
  if (!list.length) return
  used.add(doc)
  list.sort((a, b) => (a.name ?? a.t).localeCompare(b.name ?? b.t))
  const parts = []
  let cur = []
  let size = 0
  for (const x of list) {
    const n = JSON.stringify(x).length
    if (cur.length && size + n > MAX_BYTES) {
      parts.push(cur)
      cur = []
      size = 0
    }
    cur.push(x)
    size += n
  }
  parts.push(cur)
  for (const [i, p] of parts.entries()) {
    const name = `${kind}-${doc}${parts.length > 1 ? `-${i + 1}` : ''}.json`
    await writeFile(new URL(name, OUT), JSON.stringify(p))
    files[kind].push(name)
  }
}

const byDoc = (list) => {
  const m = new Map()
  for (const x of list) {
    const d = x.src
    if (SKIP_DOCS.has(d)) continue
    if (!m.has(d)) m.set(d, [])
    m.get(d).push(x)
  }
  return m
}

/** Names the app's SRD 5.2 data already has (so SRD 5.1 copies are skipped). */
async function officialNames(file) {
  const list = JSON.parse(await readFile(new URL(file, SRD), 'utf8'))
  return new Set(list.map((x) => x.name.toLowerCase()))
}
const notDoubled = (names) => (x) => x.src !== 'srd-2014' || !names.has(x.name.toLowerCase())

await rm(OUT, { recursive: true, force: true })
await mkdir(OUT, { recursive: true })

const documents = await all('documents')
const [creatures, spells, magicitems, feats, species, backgrounds] = [
  await all('creatures'),
  await all('spells'),
  await all('magicitems'),
  await all('feats'),
  await all('species'),
  await all('backgrounds'),
]

const monsterNames = await officialNames('monsters.json')
for (const [doc, list] of byDoc(creatures.map(monster).filter(notDoubled(monsterNames)))) await emit('monsters', doc, list)
const spellNames = await officialNames('spells.json')
for (const [doc, list] of byDoc(spells.map(spell).filter(notDoubled(spellNames)))) await emit('spells', doc, list)
const itemNames = await officialNames('magic-items.json')
for (const [doc, list] of byDoc(magicitems.map(item).filter(notDoubled(itemNames)))) await emit('items', doc, list)
const extraRules = [...feats.map(featSection), ...species.map(speciesSection), ...backgrounds.map(backgroundSection)]
for (const [doc, list] of byDoc(extraRules)) await emit('rules', doc, list)

// Licences and the notices the OGL asks for (its section 15), from Open5e's document list (v1 has the text).
const v1 = await getJson(`${API}/v1/documents/?limit=100`).catch(() => ({ results: [] }))
const sources = documents
  .filter((d) => used.has(d.key))
  .map((d) => {
    const old = v1.results.find((x) => x.v2_related_key === d.key)
    return {
      key: d.key,
      name: d.name,
      publisher: d.publisher?.name ?? '',
      system: d.gamesystem?.name ?? '',
      licenses: (d.licenses ?? []).map((l) => l.name ?? l.key),
      ...(old?.copyright ? { copyright: old.copyright.trim() } : {}),
      ...(d.author ? { author: d.author } : {}),
      ...(d.permalink ? { link: d.permalink } : {}),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

// The OGL must be shipped with the Open Game Content it covers.
const licenses = await getJson(`${API}/v2/licenses/?format=json`)
const ogl = licenses.results.find((l) => l.key === 'ogl-10a')?.desc
if (!ogl) throw new Error('No OGL text from Open5e')

await writeFile(new URL('index.json', OUT), JSON.stringify({ built: new Date().toISOString().slice(0, 10), sources, files, ogl: ogl.trim() }, null, 1))
for (const [k, v] of Object.entries(files)) console.log(k, v.length, 'files')
console.log('sources', sources.map((s) => s.key).join(', '))
