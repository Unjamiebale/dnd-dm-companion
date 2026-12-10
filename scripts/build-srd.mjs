// Builds the app's SRD reference data (public/srd/*.json) from the
// 5e-bits/5e-database project, pinned to one commit so the output is reproducible.
// Everything comes from SRD 5.2 (2024 rules), plus the SRD 5.1 (2014) monsters
// that SRD 5.2 dropped and has no replacement for (EXTRA_2014).
// Run: node scripts/build-srd.mjs
import { writeFile } from 'node:fs/promises'

const COMMIT = 'a6212beb4b278917c2cff41c2b04c4ef4f3e0d6f'
const ROOT = `https://raw.githubusercontent.com/5e-bits/5e-database/${COMMIT}/src`
const BASE = `${ROOT}/2024/en/5e-SRD-`

// SRD 5.1 monsters with no SRD 5.2 version. Renamed ones (Goblin -> Goblin Warrior,
// Veteran -> Warrior Veteran, Swarm of Wasps -> Swarm of Insects, ...) are left out
// so the list has no near-duplicates.
const EXTRA_2014 = [
  'Deep Gnome (Svirfneblin)', 'Drow', 'Duergar', 'Half-Red Dragon Veteran',
  'Lizardfolk', 'Minotaur', 'Octopus', 'Orc', 'Quipper',
]
const OUT = new URL('../public/srd/', import.meta.url)

async function get(name, base = BASE) {
  const res = await fetch(`${base}${name}.json`)
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
  return res.json()
}

// The source repeats some paragraphs (Petrified lists its last three rules twice).
// Drop a paragraph that already appeared. Short lines are kept: in tables
// ("1d8", "Creature") repeats are expected.
const dedupe = (text) => {
  if (!text) return text
  const seen = new Set()
  return text
    .split('\n')
    .filter((line) => {
      const key = line.trim()
      if (key.length < 25) return true
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .join('\n')
}

// A line that opens bold but never closes it ("**When this condition ends, you
// remain Prone." in Unconscious) is the end of the line before it.
const fixBold = (text) =>
  text.split('\n').reduce((out, line) => {
    if (out.length && line.startsWith('**') && (line.match(/\*\*/g) ?? []).length === 1) {
      out[out.length - 1] += ' ' + line.slice(2)
    } else out.push(line)
    return out
  }, []).join('\n')

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s)
const list = (a) => (a ?? []).map((x) => (typeof x === 'string' ? cap(x) : x.name)).join(', ')
const signed = (n) => (n >= 0 ? `+${n}` : `${n}`)

function usage(u) {
  if (!u) return ''
  if (u.type === 'recharge on roll') return u.min_value === 6 ? ' (Recharge 6)' : ` (Recharge ${u.min_value}–6)`
  if (u.type === 'per day') return ` (${u.times}/Day${u.times_in_lair ? `, or ${u.times_in_lair}/Day in Lair` : ''})`
  if (u.type === 'recharge after rest') return ` (Recharges after a ${(u.rest_types ?? []).join(' or ')} Rest)`
  return ''
}

// Group a spellcasting block's spells by how often they can be cast.
function spellGroups(sc) {
  const groups = new Map()
  for (const sp of sc.spells) {
    const u = sp.usage
    const label = !u ? 'Spells' : u.type === 'at will' ? 'At will' : `${u.times}/day each`
    const name = sp.notes ? `${sp.name} (${sp.notes})` : sp.name
    groups.set(label, [...(groups.get(label) ?? []), { id: sp.index, name }])
  }
  return [...groups].map(([label, list]) => ({ label, list }))
}

const slug = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// SRD 5.1 spellcasting text lists the spells on lines of its own ("At will: mage hand, ...").
// Those lines become linked spell groups, so the list isn't shown twice.
function spells2014(desc) {
  const [first, ...lines] = desc.split('\n')
  const groups = []
  const rest = []
  for (const line of lines) {
    const m = /^([^:]{2,40}):\s*(.+)$/.exec(line.trim())
    if (!m) { rest.push(line); continue }
    const list = m[2].split(/,\s*(?![^()]*\))/).map((n) => {
      const name = n.trim().replace(/\*$/, '')
      return { id: slug(name.replace(/\s*\(.*\)$/, '')), name: name[0].toUpperCase() + name.slice(1) }
    })
    groups.push({ label: m[1], list })
  }
  return { d: [first, ...rest].join('\n').trim(), spells: groups }
}

const blocks = (a, ed) =>
  (a ?? []).map((x) => {
    const b = { n: x.name + usage(x.usage), d: dedupe(x.desc) }
    if (x.spellcasting?.spells?.length) {
      if (ed === 2014) Object.assign(b, spells2014(x.desc))
      else b.spells = spellGroups(x.spellcasting)
    }
    return b
  })

function monster(m, ed = 2024) {
  const prof = (prefix) =>
    m.proficiencies
      .filter((p) => p.proficiency.index.startsWith(prefix))
      .map((p) => `${p.proficiency.name.split(': ')[1].replace(/^(\w)(\w+)$/, (_, a, b) => a + b.toLowerCase())} ${signed(p.value)}`)
      .join(', ')
  const ac = m.armor_class[0]
  const speed = Object.entries(m.speed)
    .filter(([k]) => k !== 'hover')
    .map(([k, v]) => (k === 'walk' ? v : `${k} ${v}${k === 'fly' && m.speed.hover ? ' (hover)' : ''}`))
    .join(', ')
  const senses = Object.entries(m.senses)
    .map(([k, v]) => (k === 'passive_perception' ? `Passive Perception ${v}` : `${cap(k)} ${v}`))
    .join(', ')
  const out = {
    id: m.index,
    name: m.name,
    size: m.size,
    type: m.type.toLowerCase(),
    align: m.alignment,
    ac: ac.value,
    acNote: ac.armor ? list(ac.armor) : undefined,
    hp: m.hit_points,
    hd: m.hit_points_roll || m.hit_dice,
    speed,
    ab: [m.strength, m.dexterity, m.constitution, m.intelligence, m.wisdom, m.charisma],
    saves: prof('saving-throw') || undefined,
    skills: prof('skill') || undefined,
    vuln: list(m.damage_vulnerabilities) || undefined,
    res: list(m.damage_resistances) || undefined,
    imm: [list(m.damage_immunities), list(m.condition_immunities)].filter(Boolean).join('; ') || undefined,
    senses,
    lang: m.languages || '—',
    cr: m.challenge_rating,
    xp: m.xp,
    xpLair: m.xp_in_lair,
    pb: m.proficiency_bonus,
    gear: m.gear,
    traits: blocks(m.special_abilities, ed),
    actions: blocks(m.actions, ed),
    bonus: blocks(m.bonus_actions, ed),
    reactions: blocks(m.reactions, ed),
    legendary: blocks(m.legendary_actions, ed),
    ed: ed === 2014 ? 2014 : undefined,
  }
  for (const k of ['traits', 'actions', 'bonus', 'reactions', 'legendary']) if (!out[k].length) delete out[k]
  return out
}

// The source splits shape-changers into one entry per form ("Werewolf, Wolf Form",
// "Werewolf, Human Form", ...) with the same numbers. Merge each into one stat block.
const formOrder = (name) => (/Human Form|Vampire Form/.test(name) ? 0 : /Hybrid/.test(name) ? 1 : 2)
function mergeForms(list) {
  const groups = new Map()
  const out = []
  for (const m of list) {
    const f = /^(.*), (.*) Form$/.exec(m.name)
    if (!f) { out.push(m); continue }
    if (!groups.has(f[1])) groups.set(f[1], [])
    groups.get(f[1]).push({ form: f[2], m })
  }
  for (const [name, forms] of groups) {
    forms.sort((a, b) => formOrder(a.m.name) - formOrder(b.m.name))
    const base = { ...forms[0].m, id: slug(name), name }
    const sizes = [...new Set(forms.map((x) => x.m.size))]
    base.size = sizes.join(' or ')
    const speeds = new Map()
    for (const { form, m } of forms) speeds.set(m.speed, [...(speeds.get(m.speed) ?? []), form.toLowerCase()])
    if (speeds.size > 1) base.speed = [...speeds].map(([sp, fs]) => `${sp} (${fs.join(' or ')})`).join('; ')
    for (const k of ['traits', 'actions', 'bonus', 'reactions', 'legendary']) {
      const merged = []
      for (const { form, m } of forms) {
        for (const b of m[k] ?? []) {
          const same = merged.find((x) => x.n === b.n)
          if (!same) merged.push({ ...b, forms: [form] })
          else if (same.d === b.d) same.forms.push(form)
          else merged.push({ ...b, forms: [form] })
        }
      }
      // Say which forms can use a block, unless every form can.
      const all = forms.length
      base[k] = merged.map(({ forms: fs, ...b }) =>
        fs.length === all
          ? b
          : { ...b, n: `${b.n} (${fs.join(' or ')} form${fs.length > 1 ? 's' : ''} only)` },
      )
      if (!base[k].length) delete base[k]
    }
    out.push(base)
  }
  return out
}

function spell(s) {
  return {
    id: s.index,
    name: s.name,
    level: s.level,
    school: s.school.name,
    classes: s.classes.map((c) => c.name),
    time: s.casting_time,
    ritual: s.ritual || undefined,
    range: s.range,
    comp: s.components.join(', ') + (s.material ? ` (${s.material})` : ''),
    dur: s.duration,
    conc: s.concentration || undefined,
    desc: dedupe(s.description),
    higher: dedupe(s.higher_level) || undefined,
  }
}

function item(i) {
  // The first line of desc is the "Armor (Any Medium…)" type line.
  const [first, ...rest] = i.desc.split(/\s*\n\s*/)
  return {
    id: i.index,
    name: i.name,
    kind: first.trim(),
    rarity: i.rarity.name,
    attune: i.attunement || undefined,
    desc: dedupe(rest.join('\n').trim()),
  }
}

const byName = (a, b) => a.name.localeCompare(b.name)
const [monsters, monsters2014, spells, conditions, items] = await Promise.all([
  get('Monsters'),
  get('Monsters', `${ROOT}/2014/en/5e-SRD-`),
  get('Spells'),
  get('Conditions'),
  get('Magic-Items'),
])

const write = (file, data) => writeFile(new URL(file, OUT), JSON.stringify(data))
const extra = EXTRA_2014.map((name) => {
  const m = monsters2014.find((x) => x.name === name)
  if (!m) throw new Error(`SRD 5.1 monster not found: ${name}`)
  if (monsters.some((x) => x.index === m.index)) throw new Error(`id clash: ${m.index}`)
  const out = monster(m, 2014)
  // Link spells to the SRD 5.2 spell list, using its spelling of the names.
  for (const k of ['traits', 'actions']) {
    for (const b of out[k] ?? []) {
      for (const g of b.spells ?? []) {
        g.list = g.list.map(({ id, name }) => {
          const sp = spells.find((x) => x.index === id)
          return sp ? { id, name: name.replace(/^[^(]*/, sp.name + (name.includes('(') ? ' ' : '')) } : { id: '', name }
        })
      }
    }
  }
  return out
})
const allMonsters = [...mergeForms(monsters.map((m) => monster(m))), ...extra].sort(byName)
await write('monsters.json', allMonsters)
await write('spells.json', spells.map(spell).sort(byName))
await write('conditions.json', conditions.map((c) => ({ id: c.index, name: c.name, desc: fixBold(dedupe(c.description)) })).sort(byName))
await write('magic-items.json', items.filter((i) => !i.variant).map(item).sort(byName))
console.log(`monsters ${allMonsters.length} (${extra.length} from SRD 5.1), spells ${spells.length}, conditions ${conditions.length}, items ${items.length}`)
