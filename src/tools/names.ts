import { type Rng, pick, secureRng } from './rng'

// Original syllable tables. Names are built from a start, optional middles and an end.
interface Style {
  label: string
  start: string[]
  middle: string[]
  end: string[]
  /** Chance (0–1) of adding a middle syllable. */
  middleChance: number
  surname?: (rng: Rng) => string
}

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

const HUMAN_SURNAME_A = ['Ash', 'Black', 'Bright', 'Cold', 'Dun', 'Fair', 'Green', 'Hart', 'Iron', 'Long', 'Marsh', 'Oak', 'Red', 'Salt', 'Stone', 'Thorn', 'White', 'Wolf']
const HUMAN_SURNAME_B = ['brook', 'by', 'croft', 'field', 'ford', 'hall', 'hill', 'ley', 'mere', 'ridge', 'shaw', 'ton', 'well', 'wick', 'wood', 'water']
const DWARF_CLAN_A = ['Anvil', 'Copper', 'Deep', 'Flint', 'Forge', 'Gold', 'Granite', 'Hammer', 'Iron', 'Rock', 'Stone', 'Under']
const DWARF_CLAN_B = ['beard', 'brow', 'delve', 'fist', 'hand', 'heart', 'helm', 'mantle', 'shield', 'vein']
const HALFLING_A = ['Apple', 'Barley', 'Bramble', 'Butter', 'Clover', 'Good', 'Honey', 'Kettle', 'Merry', 'Tea', 'Thistle', 'Under']
const HALFLING_B = ['barrel', 'bottom', 'bough', 'brook', 'burrow', 'foot', 'hill', 'leaf', 'pot', 'wick']
const ELF_SURNAME_A = ['Amber', 'Dawn', 'Dusk', 'Moon', 'Silver', 'Star', 'Summer', 'Wind', 'Willow', 'Mist']
const ELF_SURNAME_B = ['blossom', 'brook', 'gleam', 'leaf', 'song', 'whisper', 'shade', 'petal', 'glade']
const DRAGON_CLAN_A = ['Ash', 'Brass', 'Cinder', 'Ember', 'Flame', 'Frost', 'Scale', 'Storm', 'Thunder', 'Venom', 'Wyrm']
const DRAGON_CLAN_B = ['born', 'claw', 'crest', 'fang', 'heart', 'scale', 'tongue', 'wing']
const GOLIATH_NICK_A = ['Bear', 'Cloud', 'Far', 'High', 'Long', 'Rock', 'Sky', 'Snow', 'Steady', 'True']
const GOLIATH_NICK_B = ['climber', 'eye', 'hand', 'leaper', 'runner', 'stride', 'thrower', 'walker']
const ORC_EPITHET = ['the Loud', 'Skullsplitter', 'the Grim', 'Tuskbreaker', 'Ironjaw', 'the Patient', 'Bonechewer', 'One-Eye', 'the Red']

export const NAME_STYLES = {
  human: {
    label: 'Human',
    start: ['al', 'bren', 'cor', 'da', 'ed', 'el', 'gar', 'hal', 'is', 'jo', 'ka', 'lor', 'ma', 'ner', 'os', 'ri', 'se', 'tam', 'wil', 'ya'],
    middle: ['a', 'e', 'i', 'o', 'ri', 'la', 'de'],
    end: ['bert', 'da', 'den', 'dric', 'ene', 'eth', 'ia', 'lin', 'mund', 'na', 'ric', 'ron', 'sa', 'son', 'th', 'win'],
    middleChance: 0.2,
    surname: (rng) => pick(HUMAN_SURNAME_A, rng) + pick(HUMAN_SURNAME_B, rng),
  },
  elf: {
    label: 'Elf',
    start: ['ae', 'cael', 'el', 'fae', 'gal', 'il', 'ith', 'lae', 'lir', 'mae', 'nai', 'ry', 'sael', 'tha', 'vae', 'yl'],
    middle: ['a', 'an', 'ara', 'e', 'el', 'i', 'ith', 'or', 'ri', 'tha'],
    end: ['dil', 'driel', 'iel', 'is', 'lan', 'lith', 'nor', 'rae', 'ren', 'riel', 'ros', 'sar', 'thas', 'wyn'],
    middleChance: 0.6,
    surname: (rng) => pick(ELF_SURNAME_A, rng) + pick(ELF_SURNAME_B, rng),
  },
  dwarf: {
    label: 'Dwarf',
    start: ['ba', 'bor', 'da', 'dur', 'fa', 'gim', 'gro', 'har', 'kil', 'mor', 'no', 'or', 'thor', 'ul', 'vor'],
    middle: ['a', 'i', 'o', 'ra', 'un'],
    end: ['din', 'dra', 'grim', 'gun', 'li', 'na', 'ric', 'rim', 'rin', 'rum', 'thra', 'vi'],
    middleChance: 0.15,
    surname: (rng) => pick(DWARF_CLAN_A, rng) + pick(DWARF_CLAN_B, rng),
  },
  halfling: {
    label: 'Halfling',
    start: ['bel', 'cal', 'cor', 'el', 'fin', 'jil', 'lav', 'mer', 'mil', 'per', 'ros', 'tob', 'wel'],
    middle: ['a', 'i', 'o'],
    end: ['by', 'die', 'do', 'la', 'lo', 'ly', 'na', 'ny', 'pin', 'ric', 'sy', 'wise'],
    middleChance: 0.1,
    surname: (rng) => pick(HALFLING_A, rng) + pick(HALFLING_B, rng),
  },
  orc: {
    label: 'Orc',
    start: ['bru', 'dra', 'gash', 'gor', 'gro', 'kar', 'krag', 'mog', 'nar', 'ruk', 'shag', 'thok', 'ug', 'vor', 'zug'],
    middle: ['a', 'u', 'o'],
    end: ['ash', 'dak', 'gar', 'gul', 'mak', 'nak', 'rag', 'rok', 'ruk', 'sh', 'tha', 'zog'],
    middleChance: 0.2,
    surname: (rng) => pick(ORC_EPITHET, rng),
  },
  gnome: {
    label: 'Gnome',
    start: ['al', 'bim', 'dim', 'fen', 'fiz', 'gim', 'nim', 'or', 'pip', 'quil', 'sni', 'tink', 'wren', 'zan'],
    middle: ['a', 'ble', 'i', 'li', 'o', 'wi'],
    end: ['ble', 'bo', 'dle', 'gin', 'kin', 'na', 'ni', 'pip', 'sy', 'wick', 'zle'],
    middleChance: 0.35,
    surname: (rng) => pick(['Cog', 'Fizz', 'Gear', 'Spark', 'Tumble', 'Whistle', 'Bright', 'Pocket'], rng) + pick(['bottle', 'button', 'spring', 'sprocket', 'top', 'wit', 'wig', 'nose'], rng),
  },
  draconic: {
    label: 'Dragonborn',
    start: ['ar', 'bal', 'dar', 'ghe', 'hes', 'kri', 'me', 'nad', 'pan', 'rho', 'sha', 'tor', 'vy', 'zor'],
    middle: ['a', 'ar', 'e', 'ja', 'or', 'ra', 'zi'],
    end: ['ash', 'doth', 'gar', 'jhan', 'kas', 'nar', 'rinn', 'thar', 'vax', 'xis', 'zith'],
    middleChance: 0.45,
    surname: (rng) => pick(DRAGON_CLAN_A, rng) + pick(DRAGON_CLAN_B, rng),
  },
  giant: {
    label: 'Goliath',
    start: ['au', 'eg', 'gae', 'ka', 'keo', 'lo', 'ma', 'nal', 'or', 'pa', 'tha', 'va'],
    middle: ['a', 'e', 'i', 'o'],
    end: ['ak', 'al', 'gan', 'kath', 'la', 'lo', 'nak', 'ri', 'than', 'vi'],
    middleChance: 0.3,
    surname: (rng) => `${pick(GOLIATH_NICK_A, rng)}${pick(GOLIATH_NICK_B, rng)}`,
  },
  infernal: {
    label: 'Fiendish',
    start: ['ak', 'bar', 'dam', 'ek', 'ka', 'lev', 'mal', 'mor', 'nem', 'or', 'ska', 'zar'],
    middle: ['a', 'e', 'i', 'ru', 'ze'],
    end: ['akos', 'ys', 'ia', 'ith', 'mon', 'nos', 'ra', 'reth', 'tos', 'zel'],
    middleChance: 0.4,
  },
} satisfies Record<string, Style>

export type NameStyle = keyof typeof NAME_STYLES

export function makeName(style: NameStyle, rng: Rng = secureRng): string {
  const s: Style = NAME_STYLES[style]
  let first = pick(s.start, rng)
  if (rng(100) <= s.middleChance * 100) first += pick(s.middle, rng)
  first = cap(first + pick(s.end, rng))
  return s.surname ? `${first} ${s.surname(rng)}` : first
}

const TAVERN_ADJ = ['Brass', 'Crooked', 'Drowsy', 'Gilded', 'Golden', 'Hungry', 'Laughing', 'Leaky', 'Lucky', 'Merry', 'Prancing', 'Rusty', 'Salty', 'Silver', 'Sleeping', 'Wandering', 'Wicked', 'Winking']
const TAVERN_NOUN = ['Badger', 'Barrel', 'Boar', 'Candle', 'Cauldron', 'Dragon', 'Flagon', 'Goose', 'Griffon', 'Hound', 'Kettle', 'Lantern', 'Mermaid', 'Owl', 'Pony', 'Stag', 'Tankard', 'Wyvern']
const PLACE_A = ['Ash', 'Black', 'Briar', 'Cold', 'Crow', 'Elder', 'Fen', 'Frost', 'Gold', 'Grey', 'High', 'Mill', 'Raven', 'Red', 'Shadow', 'Thorn', 'West', 'Wolf']
const PLACE_B = ['bridge', 'brook', 'by', 'combe', 'dale', 'fall', 'ford', 'gate', 'haven', 'hollow', 'march', 'mere', 'moor', 'reach', 'stead', 'vale', 'watch', 'wick']

export function tavernName(rng: Rng = secureRng): string {
  const adj = pick(TAVERN_ADJ, rng)
  const noun = pick(TAVERN_NOUN, rng)
  return rng(4) === 1 ? `The ${noun} & ${pick(TAVERN_NOUN.filter((n) => n !== noun), rng)}` : `The ${adj} ${noun}`
}

export function placeName(rng: Rng = secureRng): string {
  return pick(PLACE_A, rng) + pick(PLACE_B, rng)
}
