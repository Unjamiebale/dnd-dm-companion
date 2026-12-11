import { type AbilityName, SKILLS, modOf, proficiencyBonus } from './character'
import type { Abilities, FieldValue } from './types'

/**
 * Character creation choices from the SRD 5.2 (CC-BY-4.0), with short summaries in this app's own words.
 * Anything not listed can still be typed in with "Other".
 */

export interface SpeciesDef {
  name: string
  size: string
  speed: number
  /** One line for the picker. */
  blurb: string
  /** Traits at level 1 (and later, noted). */
  traits: string[]
  /** Lineages, ancestries or legacies to choose from, if any. */
  lineages?: { label: string; options: string[] }
  darkvision?: number
  /** Extra HP per level (Dwarven Toughness). */
  hpPerLevel?: number
  nameStyle: 'human' | 'elf' | 'dwarf' | 'halfling' | 'orc' | 'gnome' | 'infernal' | 'draconic' | 'giant'
}

export const DRAGON_ANCESTRY: Record<string, string> = {
  Black: 'Acid',
  Blue: 'Lightning',
  Brass: 'Fire',
  Bronze: 'Lightning',
  Copper: 'Acid',
  Gold: 'Fire',
  Green: 'Poison',
  Red: 'Fire',
  Silver: 'Cold',
  White: 'Cold',
}

const GIANT_ANCESTRY: Record<string, string> = {
  "Cloud's Jaunt": 'Bonus Action: teleport 30 ft.',
  "Fire's Burn": 'When you hit, deal an extra 1d10 Fire damage.',
  "Frost's Chill": 'When you hit, deal an extra 1d6 Cold damage and cut speed by 10 ft.',
  "Hill's Tumble": 'When you hit a Large or smaller creature, knock it Prone.',
  "Stone's Endurance": 'Reaction: reduce damage taken by 1d12 + Con modifier.',
  "Storm's Thunder": 'Reaction: deal 1d8 Thunder damage to a creature that damaged you within 60 ft.',
}

const FIENDISH_LEGACY: Record<string, string> = {
  Abyssal: 'Resistance to Poison; Poison Spray cantrip.',
  Chthonic: 'Resistance to Necrotic; Chill Touch cantrip.',
  Infernal: 'Resistance to Fire; Fire Bolt cantrip.',
}

const ELF_LINEAGE: Record<string, string> = {
  Drow: 'Darkvision 120 ft.; Dancing Lights cantrip.',
  'High Elf': 'Prestidigitation cantrip (swap after a Long Rest).',
  'Wood Elf': 'Speed 35 ft.; Druidcraft cantrip.',
}

const GNOME_LINEAGE: Record<string, string> = {
  'Forest Gnome': 'Minor Illusion cantrip; Speak with Animals a few times a day.',
  'Rock Gnome': 'Mending and Prestidigitation cantrips; build tiny clockwork devices.',
}

export const LINEAGE_NOTES: Record<string, Record<string, string>> = {
  Dragonborn: Object.fromEntries(Object.entries(DRAGON_ANCESTRY).map(([k, v]) => [k, `Breath Weapon and resistance: ${v}.`])),
  Elf: ELF_LINEAGE,
  Gnome: GNOME_LINEAGE,
  Goliath: GIANT_ANCESTRY,
  Tiefling: FIENDISH_LEGACY,
}

export const SPECIES: SpeciesDef[] = [
  {
    name: 'Dragonborn',
    size: 'Medium',
    speed: 30,
    blurb: 'Dragon-blooded, breathes elemental energy.',
    darkvision: 60,
    lineages: { label: 'Draconic ancestry', options: Object.keys(DRAGON_ANCESTRY) },
    traits: [
      'Breath Weapon: in place of one attack, a 15 ft. cone or 30 ft. line; Dex save (DC 8 + Con mod + PB), 1d10 damage of your ancestry type (2d10 at level 5, 3d10 at 11, 4d10 at 17), half on a success. Uses = PB per Long Rest.',
      'Damage Resistance to your ancestry’s damage type.',
      'Darkvision 60 ft.',
      'Draconic Flight (level 5): Bonus Action to sprout wings for 10 minutes, fly speed equal to your speed. Once per Long Rest.',
    ],
    nameStyle: 'draconic',
  },
  {
    name: 'Dwarf',
    size: 'Medium',
    speed: 30,
    blurb: 'Tough and stone-wise, sees far in the dark.',
    darkvision: 120,
    hpPerLevel: 1,
    traits: [
      'Darkvision 120 ft.',
      'Dwarven Resilience: resistance to Poison damage; Advantage on saves against Poisoned.',
      'Dwarven Toughness: +1 HP maximum per level.',
      'Stonecunning: Bonus Action, Tremorsense 60 ft. for 10 minutes while on stone. Uses = PB per Long Rest.',
    ],
    nameStyle: 'dwarf',
  },
  {
    name: 'Elf',
    size: 'Medium',
    speed: 30,
    blurb: 'Graceful and long-lived, touched by the Feywild.',
    darkvision: 60,
    lineages: { label: 'Elven lineage', options: Object.keys(ELF_LINEAGE) },
    traits: [
      'Darkvision 60 ft.',
      'Elven Lineage: cantrip now, more spells at levels 3 and 5.',
      'Fey Ancestry: Advantage on saves against Charmed.',
      'Keen Senses: training in Insight, Perception or Survival.',
      'Trance: a Long Rest takes only 4 hours.',
    ],
    nameStyle: 'elf',
  },
  {
    name: 'Gnome',
    size: 'Small',
    speed: 30,
    blurb: 'Small, clever and hard to fool with magic.',
    darkvision: 60,
    lineages: { label: 'Gnomish lineage', options: Object.keys(GNOME_LINEAGE) },
    traits: ['Darkvision 60 ft.', 'Gnomish Cunning: Advantage on Int, Wis and Cha saves.', 'Gnomish Lineage: forest or rock gnome magic.'],
    nameStyle: 'gnome',
  },
  {
    name: 'Goliath',
    size: 'Medium',
    speed: 35,
    blurb: 'Towering, with the strength of giants.',
    lineages: { label: 'Giant ancestry', options: Object.keys(GIANT_ANCESTRY) },
    traits: [
      'Giant Ancestry: a giant-given power, uses = PB per Long Rest.',
      'Large Form (level 5): Bonus Action to become Large for 10 minutes, Advantage on Strength checks, +10 ft. speed. Once per Long Rest.',
      'Powerful Build: Advantage on ending Grappled; count as one size larger for carrying.',
    ],
    nameStyle: 'giant',
  },
  {
    name: 'Halfling',
    size: 'Small',
    speed: 30,
    blurb: 'Small, brave and very lucky.',
    traits: [
      'Brave: Advantage on saves against Frightened.',
      'Halfling Nimbleness: move through the space of any creature larger than you.',
      'Luck: reroll a 1 on a d20 Test.',
      'Naturally Stealthy: can Hide behind a creature at least one size larger.',
    ],
    nameStyle: 'halfling',
  },
  {
    name: 'Human',
    size: 'Medium or Small',
    speed: 30,
    blurb: 'Adaptable and ambitious, found everywhere.',
    traits: [
      'Resourceful: gain Heroic Inspiration after each Long Rest.',
      'Skillful: training in one skill of your choice.',
      'Versatile: an extra Origin feat (such as Skilled or Alert).',
    ],
    nameStyle: 'human',
  },
  {
    name: 'Orc',
    size: 'Medium',
    speed: 30,
    blurb: 'Fierce and enduring, hard to put down.',
    darkvision: 120,
    traits: [
      'Adrenaline Rush: Bonus Action Dash and gain temporary HP equal to PB. Uses = PB per Short or Long Rest.',
      'Darkvision 120 ft.',
      'Relentless Endurance: drop to 1 HP instead of 0, once per Long Rest.',
    ],
    nameStyle: 'orc',
  },
  {
    name: 'Tiefling',
    size: 'Medium or Small',
    speed: 30,
    blurb: 'Fiendish heritage, with a touch of infernal magic.',
    darkvision: 60,
    lineages: { label: 'Fiendish legacy', options: Object.keys(FIENDISH_LEGACY) },
    traits: ['Darkvision 60 ft.', 'Fiendish Legacy: resistance and a cantrip now, more spells at levels 3 and 5.', 'Otherworldly Presence: Thaumaturgy cantrip.'],
    nameStyle: 'infernal',
  },
]

type Ab = AbilityName

export interface ClassDef {
  name: string
  die: number
  blurb: string
  /** Best ability first: used for the standard array. */
  priority: Ab[]
  saves: Ab[]
  skillCount: number
  /** Empty means any skill. */
  skillList: string[]
  spellAbility?: 'Intelligence' | 'Wisdom' | 'Charisma'
  training: string
  /** Level 1 features. */
  features: string[]
  /** AC in starting armor, from Dex (and Con/Wis for unarmored classes). */
  ac: (a: Abilities) => number
}

const dexMod = (a: Abilities) => modOf(a.dex)
const ALL_SKILLS = SKILLS.map((s) => s.name)

export const CLASSES: ClassDef[] = [
  {
    name: 'Barbarian',
    die: 12,
    blurb: 'A furious warrior who shrugs off blows in a Rage.',
    priority: ['Strength', 'Constitution', 'Dexterity', 'Wisdom', 'Charisma', 'Intelligence'],
    saves: ['Strength', 'Constitution'],
    skillCount: 2,
    skillList: ['Animal Handling', 'Athletics', 'Intimidation', 'Nature', 'Perception', 'Survival'],
    training: 'Armor: Light, Medium, Shields. Weapons: Simple, Martial.',
    features: ['Rage (2 per Long Rest): resistance to Bludgeoning, Piercing and Slashing; +2 Strength damage.', 'Unarmored Defense: AC 10 + Dex + Con.', 'Weapon Mastery (2 weapons).'],
    ac: (a) => 10 + dexMod(a) + modOf(a.con),
  },
  {
    name: 'Bard',
    die: 8,
    blurb: 'A performer whose music and words work magic.',
    priority: ['Charisma', 'Dexterity', 'Constitution', 'Wisdom', 'Intelligence', 'Strength'],
    saves: ['Dexterity', 'Charisma'],
    skillCount: 3,
    skillList: [],
    spellAbility: 'Charisma',
    training: 'Armor: Light. Weapons: Simple. Tools: three musical instruments.',
    features: ['Bardic Inspiration: Bonus Action, give an ally a d6 to add to a failed d20 Test. Uses = Cha mod per Long Rest.', 'Spellcasting: 2 cantrips, 4 spells, two 1st-level slots.'],
    ac: (a) => 11 + dexMod(a),
  },
  {
    name: 'Cleric',
    die: 8,
    blurb: 'A priest who channels the power of a god.',
    priority: ['Wisdom', 'Constitution', 'Strength', 'Charisma', 'Dexterity', 'Intelligence'],
    saves: ['Wisdom', 'Charisma'],
    skillCount: 2,
    skillList: ['History', 'Insight', 'Medicine', 'Persuasion', 'Religion'],
    spellAbility: 'Wisdom',
    training: 'Armor: Light, Medium, Shields. Weapons: Simple.',
    features: ['Spellcasting: 3 cantrips, 4 prepared spells, two 1st-level slots.', 'Divine Order: Protector (heavy armor, martial weapons) or Thaumaturge (extra cantrip).'],
    ac: (a) => 13 + Math.min(2, dexMod(a)) + 2,
  },
  {
    name: 'Druid',
    die: 8,
    blurb: 'A keeper of the wild who can take animal shapes.',
    priority: ['Wisdom', 'Constitution', 'Dexterity', 'Intelligence', 'Charisma', 'Strength'],
    saves: ['Intelligence', 'Wisdom'],
    skillCount: 2,
    skillList: ['Arcana', 'Animal Handling', 'Insight', 'Medicine', 'Nature', 'Perception', 'Religion', 'Survival'],
    spellAbility: 'Wisdom',
    training: 'Armor: Light, Shields. Weapons: Simple. Tools: Herbalism Kit.',
    features: ['Spellcasting: 2 cantrips, 4 prepared spells, two 1st-level slots.', 'Druidic: secret language; Speak with Animals always prepared.', 'Primal Order: Magician (extra cantrip) or Warden (medium armor, martial weapons).'],
    ac: (a) => 11 + dexMod(a) + 2,
  },
  {
    name: 'Fighter',
    die: 10,
    blurb: 'A master of weapons and armor.',
    priority: ['Strength', 'Constitution', 'Dexterity', 'Wisdom', 'Charisma', 'Intelligence'],
    saves: ['Strength', 'Constitution'],
    skillCount: 2,
    skillList: ['Acrobatics', 'Animal Handling', 'Athletics', 'History', 'Insight', 'Intimidation', 'Persuasion', 'Perception', 'Survival'],
    training: 'Armor: Light, Medium, Heavy, Shields. Weapons: Simple, Martial.',
    features: ['Fighting Style feat (e.g. Defense, Great Weapon Fighting).', 'Second Wind: Bonus Action, regain 1d10 + level HP. 2 uses, one back on a Short Rest.', 'Weapon Mastery (3 weapons).'],
    ac: () => 16,
  },
  {
    name: 'Monk',
    die: 8,
    blurb: 'A martial artist who fights with fists and focus.',
    priority: ['Dexterity', 'Wisdom', 'Constitution', 'Strength', 'Intelligence', 'Charisma'],
    saves: ['Strength', 'Dexterity'],
    skillCount: 2,
    skillList: ['Acrobatics', 'Athletics', 'History', 'Insight', 'Religion', 'Stealth'],
    training: 'Armor: none. Weapons: Simple, and Martial with the Light property. Tools: one artisan’s tool or instrument.',
    features: ['Martial Arts: unarmed strikes deal 1d6, use Dex, and a Bonus Action unarmed strike.', 'Unarmored Defense: AC 10 + Dex + Wis.'],
    ac: (a) => 10 + dexMod(a) + modOf(a.wis),
  },
  {
    name: 'Paladin',
    die: 10,
    blurb: 'A holy warrior bound by a sacred oath.',
    priority: ['Strength', 'Charisma', 'Constitution', 'Wisdom', 'Dexterity', 'Intelligence'],
    saves: ['Wisdom', 'Charisma'],
    skillCount: 2,
    skillList: ['Athletics', 'Insight', 'Intimidation', 'Medicine', 'Persuasion', 'Religion'],
    spellAbility: 'Charisma',
    training: 'Armor: Light, Medium, Heavy, Shields. Weapons: Simple, Martial.',
    features: ['Lay On Hands: a pool of 5 × level HP to heal by touch.', 'Spellcasting: 2 prepared spells, two 1st-level slots.', 'Weapon Mastery (2 weapons).'],
    ac: () => 18,
  },
  {
    name: 'Ranger',
    die: 10,
    blurb: 'A wilderness hunter with a touch of nature magic.',
    priority: ['Dexterity', 'Wisdom', 'Constitution', 'Strength', 'Intelligence', 'Charisma'],
    saves: ['Strength', 'Dexterity'],
    skillCount: 3,
    skillList: ['Animal Handling', 'Athletics', 'Insight', 'Investigation', 'Nature', 'Perception', 'Stealth', 'Survival'],
    spellAbility: 'Wisdom',
    training: 'Armor: Light, Medium, Shields. Weapons: Simple, Martial.',
    features: ['Spellcasting: 2 prepared spells, two 1st-level slots.', 'Favored Enemy: Hunter’s Mark always prepared, cast free twice per Long Rest.', 'Weapon Mastery (2 weapons).'],
    ac: (a) => 12 + dexMod(a),
  },
  {
    name: 'Rogue',
    die: 8,
    blurb: 'A sneaky expert who strikes where it hurts.',
    priority: ['Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma', 'Strength'],
    saves: ['Dexterity', 'Intelligence'],
    skillCount: 4,
    skillList: ['Acrobatics', 'Athletics', 'Deception', 'Insight', 'Intimidation', 'Investigation', 'Perception', 'Persuasion', 'Sleight of Hand', 'Stealth'],
    training: 'Armor: Light. Weapons: Simple, and Martial with Finesse or Light. Tools: Thieves’ Tools.',
    features: ['Expertise in 2 skills.', 'Sneak Attack: +1d6 damage once per turn with Advantage or an ally nearby.', 'Thieves’ Cant.', 'Weapon Mastery (2 weapons).'],
    ac: (a) => 11 + dexMod(a),
  },
  {
    name: 'Sorcerer',
    die: 6,
    blurb: 'A spellcaster with magic in the blood.',
    priority: ['Charisma', 'Constitution', 'Dexterity', 'Wisdom', 'Intelligence', 'Strength'],
    saves: ['Constitution', 'Charisma'],
    skillCount: 2,
    skillList: ['Arcana', 'Deception', 'Insight', 'Intimidation', 'Persuasion', 'Religion'],
    spellAbility: 'Charisma',
    training: 'Armor: none. Weapons: Simple.',
    features: ['Spellcasting: 4 cantrips, 2 spells, two 1st-level slots.', 'Innate Sorcery: Bonus Action, for 1 minute +1 spell save DC and Advantage on spell attacks. Twice per Long Rest.'],
    ac: (a) => 10 + dexMod(a),
  },
  {
    name: 'Warlock',
    die: 8,
    blurb: 'A caster who made a pact with a powerful patron.',
    priority: ['Charisma', 'Constitution', 'Dexterity', 'Wisdom', 'Intelligence', 'Strength'],
    saves: ['Wisdom', 'Charisma'],
    skillCount: 2,
    skillList: ['Arcana', 'Deception', 'History', 'Intimidation', 'Investigation', 'Nature', 'Religion'],
    spellAbility: 'Charisma',
    training: 'Armor: Light. Weapons: Simple.',
    features: ['Eldritch Invocations: 1 (e.g. Pact of the Blade).', 'Pact Magic: 2 cantrips, 2 spells, one 1st-level slot back on a Short Rest.'],
    ac: (a) => 11 + dexMod(a),
  },
  {
    name: 'Wizard',
    die: 6,
    blurb: 'A scholar of magic with a spellbook.',
    priority: ['Intelligence', 'Constitution', 'Dexterity', 'Wisdom', 'Charisma', 'Strength'],
    saves: ['Intelligence', 'Wisdom'],
    skillCount: 2,
    skillList: ['Arcana', 'History', 'Insight', 'Investigation', 'Medicine', 'Nature', 'Religion'],
    spellAbility: 'Intelligence',
    training: 'Armor: none. Weapons: Simple.',
    features: ['Spellcasting: 3 cantrips, spellbook of 6 spells, 4 prepared, two 1st-level slots.', 'Ritual Adept: cast rituals from your spellbook.', 'Arcane Recovery: regain some slots on a Short Rest.'],
    ac: (a) => 10 + dexMod(a),
  },
]

export interface BackgroundDef {
  name: string
  blurb: string
  /** The three abilities it can raise (+2/+1). */
  abilities: Ab[]
  skills: string[]
  tool: string
  feat: string
}

export const BACKGROUNDS: BackgroundDef[] = [
  { name: 'Acolyte', blurb: 'Raised in service to a temple.', abilities: ['Intelligence', 'Wisdom', 'Charisma'], skills: ['Insight', 'Religion'], tool: 'Calligrapher’s Supplies', feat: 'Magic Initiate (Cleric)' },
  { name: 'Criminal', blurb: 'Made a living outside the law.', abilities: ['Dexterity', 'Constitution', 'Intelligence'], skills: ['Sleight of Hand', 'Stealth'], tool: 'Thieves’ Tools', feat: 'Alert' },
  { name: 'Sage', blurb: 'Spent years among books and scholars.', abilities: ['Constitution', 'Intelligence', 'Wisdom'], skills: ['Arcana', 'History'], tool: 'Calligrapher’s Supplies', feat: 'Magic Initiate (Wizard)' },
  { name: 'Soldier', blurb: 'Trained for war in an army.', abilities: ['Strength', 'Dexterity', 'Constitution'], skills: ['Athletics', 'Intimidation'], tool: 'One gaming set', feat: 'Savage Attacker' },
]

export const ALIGNMENTS = [
  'Lawful Good',
  'Neutral Good',
  'Chaotic Good',
  'Lawful Neutral',
  'Neutral',
  'Chaotic Neutral',
  'Lawful Evil',
  'Neutral Evil',
  'Chaotic Evil',
  'Unaligned',
]

export const LANGUAGES = [
  'Common',
  'Common Sign Language',
  'Draconic',
  'Dwarvish',
  'Elvish',
  'Giant',
  'Gnomish',
  'Goblin',
  'Halfling',
  'Orc',
  'Abyssal',
  'Celestial',
  'Deep Speech',
  'Druidic',
  'Infernal',
  'Primordial',
  'Sylvan',
  "Thieves' Cant",
  'Undercommon',
]

/** Two extra languages that suit each species (the rules let players pick any two). */
const SPECIES_LANGUAGES: Record<string, string[]> = {
  Dragonborn: ['Draconic'],
  Dwarf: ['Dwarvish'],
  Elf: ['Elvish'],
  Gnome: ['Gnomish'],
  Goliath: ['Giant'],
  Halfling: ['Halfling'],
  Orc: ['Orc'],
  Tiefling: ['Infernal'],
}

export const findSpecies = (name: unknown) => SPECIES.find((s) => typeof name === 'string' && s.name.toLowerCase() === name.trim().toLowerCase())
export const findClass = (name: unknown) => CLASSES.find((c) => typeof name === 'string' && c.name.toLowerCase() === name.trim().toLowerCase())
export const findBackground = (name: unknown) =>
  BACKGROUNDS.find((b) => typeof name === 'string' && b.name.toLowerCase() === name.trim().toLowerCase())

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8]
const KEY: Record<Ab, keyof Abilities> = { Strength: 'str', Dexterity: 'dex', Constitution: 'con', Intelligence: 'int', Wisdom: 'wis', Charisma: 'cha' }

/** Hand out scores (high to low) by the class's priorities, then add the background's +2/+1. */
export function assignScores(values: number[], cls: ClassDef | undefined, bg: BackgroundDef | undefined): Abilities {
  const order: Ab[] = cls?.priority ?? ['Strength', 'Dexterity', 'Constitution', 'Intelligence', 'Wisdom', 'Charisma']
  const sorted = [...values].sort((a, b) => b - a)
  const out: Abilities = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
  order.forEach((a, i) => (out[KEY[a]] = sorted[i] ?? 10))
  if (bg) {
    const ranked = [...bg.abilities].sort((a, b) => order.indexOf(a) - order.indexOf(b))
    out[KEY[ranked[0]]] = Math.min(20, out[KEY[ranked[0]]] + 2)
    out[KEY[ranked[1]]] = Math.min(20, out[KEY[ranked[1]]] + 1)
  }
  return out
}

/** Max HP: full die at level 1, the fixed average after that, plus Con each level. */
export function suggestedMaxHp(cls: ClassDef, lvl: number, a: Abilities, species?: SpeciesDef): number {
  const con = modOf(a.con)
  const per = cls.die / 2 + 1
  const hp = cls.die + con + (lvl - 1) * (per + con) + lvl * (species?.hpPerLevel ?? 0)
  return Math.max(lvl, hp)
}

const str = (v: FieldValue | undefined) => (typeof v === 'string' ? v : '')

/**
 * The parts of a character sheet that follow from species, class, background and level.
 * The edit screen fills these into empty boxes (and keeps them up to date until changed by hand).
 */
export function derivedFields(f: Record<string, FieldValue>): Record<string, FieldValue> {
  const sp = findSpecies(f.species)
  const cls = findClass(f.class)
  const bg = findBackground(f.background)
  const lvl = typeof f.level === 'number' ? Math.min(20, Math.max(1, Math.trunc(f.level))) : 1
  const raw = f.abilities && typeof f.abilities === 'object' && !Array.isArray(f.abilities) ? (f.abilities as Abilities) : null
  const a: Abilities = raw ?? { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }
  const out: Record<string, FieldValue> = {}
  const lineage = str(f.lineage)

  if (sp) {
    out.speed = `${lineage === 'Wood Elf' ? 35 : sp.speed} ft.`
    out.languages = ['Common', ...(SPECIES_LANGUAGES[sp.name] ?? [])].join(', ')
  }
  if (cls) {
    out.hitDice = `${lvl}d${cls.die}`
    out.saves = [...cls.saves]
    out.spellAbility = cls.spellAbility ?? ''
    out.maxHp = suggestedMaxHp(cls, lvl, a, sp)
    out.ac = cls.ac(a)
  }
  if (bg) {
    out.skills = [...bg.skills]
    if (bg.feat === 'Alert') out.initBonus = proficiencyBonus(lvl)
  }
  if (cls || bg) out.proficiencies = [cls?.training, bg && `Tool: ${bg.tool}.`].filter(Boolean).join('\n')

  const features: string[] = []
  if (sp) {
    features.push(`${sp.name.toUpperCase()} (${sp.size}, speed ${sp.speed} ft.)`)
    features.push(...sp.traits.map((t) => `• ${t}`))
    const note = lineage && LINEAGE_NOTES[sp.name]?.[lineage]
    if (note) features.push(`• ${lineage}: ${note}`)
  }
  if (cls) {
    features.push(`${cls.name.toUpperCase()} (level 1 features)`)
    features.push(...cls.features.map((t) => `• ${t}`))
    features.push(`• Skills: choose ${cls.skillCount} from ${cls.skillList.length ? cls.skillList.join(', ') : 'any skill'}.`)
  }
  if (bg) {
    features.push(`${bg.name.toUpperCase()} BACKGROUND`)
    features.push(`• Feat: ${bg.feat}.`)
    features.push(`• Ability scores: +2 to one and +1 to another of ${bg.abilities.join(', ')} (or +1 to all three).`)
  }
  if (features.length) out.features = features.join('\n')
  return out
}

/** Short description shown under a species, class or background picker. */
export function optionInfo(key: string, value: string): string | null {
  if (key === 'species') {
    const s = findSpecies(value)
    return s ? `${s.blurb} ${s.size}, speed ${s.speed} ft.${s.darkvision ? `, darkvision ${s.darkvision} ft.` : ''}` : null
  }
  if (key === 'class') {
    const c = findClass(value)
    return c
      ? `${c.blurb} Hit die d${c.die}. Best at ${c.priority[0]}. Saves: ${c.saves.join(', ')}.${c.spellAbility ? ` Casts spells with ${c.spellAbility}.` : ''}`
      : null
  }
  if (key === 'background') {
    const b = findBackground(value)
    return b ? `${b.blurb} Skills: ${b.skills.join(', ')}. Feat: ${b.feat}.` : null
  }
  return null
}

export const ALL_SKILL_NAMES = ALL_SKILLS
