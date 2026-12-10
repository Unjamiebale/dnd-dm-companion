// Builds the app's SRD 5.2 reference data (public/srd/*.json) from the
// 5e-bits/5e-database project, pinned to one commit so the output is reproducible.
// Run: node scripts/build-srd.mjs
import { writeFile } from 'node:fs/promises'

const COMMIT = 'a6212beb4b278917c2cff41c2b04c4ef4f3e0d6f'
const BASE = `https://raw.githubusercontent.com/5e-bits/5e-database/${COMMIT}/src/2024/en/5e-SRD-`
const OUT = new URL('../public/srd/', import.meta.url)

async function get(name) {
  const res = await fetch(`${BASE}${name}.json`)
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
  return res.json()
}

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

const blocks = (a) =>
  (a ?? []).map((x) => ({
    n: x.name + usage(x.usage),
    d: x.desc,
    ...(x.spellcasting?.spells?.length ? { spells: spellGroups(x.spellcasting) } : {}),
  }))

function monster(m) {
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
    type: m.type,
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
    traits: blocks(m.special_abilities),
    actions: blocks(m.actions),
    bonus: blocks(m.bonus_actions),
    reactions: blocks(m.reactions),
    legendary: blocks(m.legendary_actions),
  }
  for (const k of ['traits', 'actions', 'bonus', 'reactions', 'legendary']) if (!out[k].length) delete out[k]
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
    desc: s.description,
    higher: s.higher_level || undefined,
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
    desc: rest.join('\n').trim(),
  }
}

const byName = (a, b) => a.name.localeCompare(b.name)
const [monsters, spells, conditions, items] = await Promise.all([
  get('Monsters'),
  get('Spells'),
  get('Conditions'),
  get('Magic-Items'),
])

const write = (file, data) => writeFile(new URL(file, OUT), JSON.stringify(data))
await write('monsters.json', monsters.map(monster).sort(byName))
await write('spells.json', spells.map(spell).sort(byName))
await write('conditions.json', conditions.map((c) => ({ id: c.index, name: c.name, desc: c.description })).sort(byName))
await write('magic-items.json', items.filter((i) => !i.variant).map(item).sort(byName))
console.log(`monsters ${monsters.length}, spells ${spells.length}, conditions ${conditions.length}, items ${items.length}`)
