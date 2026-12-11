import type { FieldValue } from '../data/types'
import {
  ALIGNMENTS,
  BACKGROUNDS,
  CLASSES,
  type ClassDef,
  SPECIES,
  STANDARD_ARRAY,
  type SpeciesDef,
  assignScores,
  derivedFields,
} from '../data/options'
import { SKILLS } from '../data/character'
import { makeName } from './names'
import { type Rng, pick, secureRng } from './rng'

// Original personality tables for quick characters and NPCs.
const TRAITS = [
  'Hums old songs when nervous.',
  'Never sits with their back to a door.',
  'Collects small stones from every place they visit.',
  'Speaks in a whisper, even when shouting would help.',
  'Laughs at danger, a little too loudly.',
  'Counts everything: coins, steps, enemies.',
  'Always shares their food, even when hungry.',
  'Talks to animals as if they answer back.',
  'Keeps a journal and writes in it at odd moments.',
  'Is suspicious of anyone who smiles too much.',
  'Can’t resist poking at anything marked “do not touch”.',
  'Quotes a grandparent’s sayings at every chance.',
]
const IDEALS = [
  'Freedom: no one should live in chains.',
  'Honor: a promise kept is worth more than gold.',
  'Knowledge: every secret deserves to be found.',
  'Family: blood and chosen kin come first.',
  'Glory: songs should be sung of their deeds.',
  'Mercy: everyone deserves a second chance.',
  'Balance: too much of anything brings ruin.',
  'Greed: a full purse makes a happy life.',
]
const BONDS = [
  'Owes their life to a stranger they’re still searching for.',
  'Protects a younger sibling back home.',
  'Carries a locked box they’ve never opened.',
  'Swore revenge on whoever burned their village.',
  'Serves a temple that took them in as a child.',
  'Is hunting for a map their mentor hid.',
  'Loves someone who doesn’t know they exist.',
  'Owes a dangerous debt to a criminal gang.',
]
const FLAWS = [
  'Can’t say no to a bet.',
  'Trusts the wrong people too easily.',
  'Hides when things get really scary.',
  'Brags about deeds they never did.',
  'Holds a grudge forever.',
  'Spends coin the moment they get it.',
  'Lies when the truth would do.',
  'Thinks they are always the cleverest in the room.',
]
const LOOKS = [
  'a scar across one eyebrow',
  'braided hair with tiny bells',
  'mismatched eyes',
  'a patched travelling cloak',
  'ink-stained fingers',
  'a crooked, friendly grin',
  'an old soldier’s posture',
  'bright, nervous eyes',
  'a missing tooth',
  'a tattoo of a moon on one wrist',
]

const shuffled = <T,>(list: readonly T[], rng: Rng) => {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng(i + 1) - 1
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

function roll4d6(rng: Rng): number {
  const dice = [1, 2, 3, 4].map(() => rng(6)).sort((a, b) => a - b)
  return dice[1] + dice[2] + dice[3]
}

export interface GenOptions {
  level: number
  species: string
  cls: string
  scores: 'standard' | 'rolled'
}

export interface GenCharacter {
  name: string
  species: SpeciesDef
  lineage: string
  cls: ClassDef
  personality: string
  appearance: string
  fields: Record<string, FieldValue>
}

/** A ready-to-play character built from the SRD options. "Any" picks at random. */
export function generateCharacter(opts: GenOptions, rng: Rng = secureRng): GenCharacter {
  const species = SPECIES.find((s) => s.name === opts.species) ?? pick(SPECIES, rng)
  const cls = CLASSES.find((c) => c.name === opts.cls) ?? pick(CLASSES, rng)
  const bg = pick(BACKGROUNDS, rng)
  const lineage = species.lineages ? pick(species.lineages.options, rng) : ''
  const level = Math.min(20, Math.max(1, Math.trunc(opts.level) || 1))
  const values = opts.scores === 'rolled' ? Array.from({ length: 6 }, () => roll4d6(rng)) : STANDARD_ARRAY
  const abilities = assignScores(values, cls, bg)

  const base: Record<string, FieldValue> = {
    species: species.name,
    lineage,
    class: cls.name,
    level,
    background: bg.name,
    alignment: pick(ALIGNMENTS.slice(0, 6), rng),
    abilities,
  }
  const derived = derivedFields(base)
  const bgSkills = (derived.skills as string[] | undefined) ?? []
  const pool = (cls.skillList.length ? cls.skillList : SKILLS.map((s) => s.name)).filter((s) => !bgSkills.includes(s))
  const skills = [...bgSkills, ...shuffled(pool, rng).slice(0, cls.skillCount)]
  const expertise = cls.name === 'Rogue' ? shuffled(skills, rng).slice(0, 2) : []

  const personality = [`Trait: ${pick(TRAITS, rng)}`, `Ideal: ${pick(IDEALS, rng)}`, `Bond: ${pick(BONDS, rng)}`, `Flaw: ${pick(FLAWS, rng)}`].join('\n')
  const appearance = `${pick(['Tall', 'Short', 'Stocky', 'Wiry', 'Broad-shouldered', 'Slight'], rng)} ${species.name.toLowerCase()} with ${pick(LOOKS, rng)}.`
  const name = makeName(species.nameStyle, rng)

  return {
    name,
    species,
    lineage,
    cls,
    personality,
    appearance,
    fields: {
      ...base,
      ...derived,
      skills,
      expertise,
      hp: null,
      coins: { cp: 0, sp: 0, ep: 0, gp: 5 + rng(20), pp: 0 },
      notes: `${appearance}\n\n${personality}`,
    },
  }
}

/** The same person as an NPC entry for the campaign. */
export function npcFields(c: GenCharacter): Record<string, FieldValue> {
  return {
    role: `${c.cls.name} (level ${String(c.fields.level)})`,
    race: c.species.name,
    attitude: 'Indifferent',
    appearance: c.appearance,
    personality: c.personality,
    secrets: '',
  }
}

// Original twists to make a monster memorable.
export const MONSTER_TWISTS = [
  'It is wounded and desperate: it starts at half its hit points and flees when bloodied.',
  'It guards something it stole: a glittering trinket worth 25 gp lies in its lair.',
  'It is the last of its pack and wants revenge on whoever killed the rest.',
  'It is under a curse and can be calmed with a successful DC 13 Wisdom (Animal Handling or Insight) check.',
  'Someone is paying it (or feeding it) to keep travelers away.',
  'It is protecting its young, hidden nearby.',
  'It is very old and grey; it has seen this party’s ancestors before.',
  'It is hungry, not evil: food thrown its way buys a round of peace.',
  'A strange rune glows on its hide; it knows a secret about the area.',
  'It fights only at night and sleeps in the day.',
  'It is much smaller (or bigger) than usual for its kind.',
  'It is fleeing from something even worse.',
]
