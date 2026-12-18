#!/usr/bin/env node
/*
 * Picks an icon for every reference entry (monsters, spells, magic items, conditions, rules pages) from
 * the game-icons.net collection (CC BY 3.0), and writes public/srd/icons.json with only the icons used.
 *
 *   git clone https://github.com/game-icons/icons   (or download its zip)
 *   node scripts/build-ref-icons.mjs path/to/icons [--report]
 *
 * An entry gets, in order: an icon named exactly like it; an icon from the WORDS table for one of its
 * words (the main noun first: "Wand of Fireballs" is a wand); an icon whose name shares its main noun;
 * and otherwise one of a few icons for its kind (creature type, spell school, item kind…).
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const SRD = path.join(ROOT, 'public/srd')
const SRC = process.argv[2]
const REPORT = process.argv.includes('--report')
const PLACES = Number(process.argv.find((a) => a.startsWith('--places='))?.slice(9) ?? 1)

// ---------------------------------------------------------------------------------------------------------
// The icons

const AUTHOR_NAMES = {
  lorc: 'Lorc', delapouite: 'Delapouite', 'john-colburn': 'John Colburn', felbrigg: 'Felbrigg', 'john-redman': 'John Redman',
  'carl-olsen': 'Carl Olsen', sbed: 'Sbed', priorblue: 'PriorBlue', willdabeast: 'Willdabeast', 'viscious-speed': 'Viscious Speed',
  'lord-berandas': 'Lord Berandas', irongamer: 'Irongamer', heavenlydog: 'HeavenlyDog', lucasms: 'Lucas', faithtoken: 'Faithtoken',
  skoll: 'Skoll', andymeneely: 'Andy Meneely', cathelineau: 'Cathelineau', 'kier-heyl': 'Kier Heyl', aussiesim: 'Aussiesim',
  sparker: 'Sparker', zeromancer: 'Zeromancer', rihlsul: 'Rihlsul', quoting: 'Quoting', guard13007: 'Guard13007',
  darkzaitzev: 'DarkZaitzev', spencerdub: 'SpencerDub', generalace135: 'GeneralAce135', zajkonur: 'Zajkonur', catsu: 'Catsu',
  starseeker: 'Starseeker', 'pepijn-poolman': 'Pepijn Poolman', 'pierre-leducq': 'Pierre Leducq', 'caro-asercion': 'Caro Asercion',
  seregacthtuf: 'SeregaCthtuf',
}

/** Icons that don't belong in a fantasy book: guns, vehicles, flags, sports, machines… (whole words of the icon's name) */
const MODERN_WORDS = new Set(
  ('ak47 ak47u glock uzi mp5 mp5k mp p90 famas luger colt tec walther thompson m1 m1928 m1911 winchester steyr desert-eagle mac lee enfield m3 fn fal c96 ' +
    'gun guns rifle pistol revolver shotgun bullet bullets missile missiles rocket rockets nuclear radioactive laser tank jeep truck car bus airplane plane ' +
    'helicopter jet submarine satellite ufo spaceship space astronaut antennas mono vintage mecha cyborg android cpu computer phone tv radio camera video usb wifi server ' +
    'keyboard laptop console gamepad joystick controller soccer football basketball tennis golf baseball hockey rugby volleyball bowling skateboard skate ' +
    'skateboarding ski skis skier snowboard surf surfer pool flag europe america asia oceania australia subway railway train locomotive tractor bulldozer ' +
    'forklift excavator tire tyre fuel oil refinery factory elevator escalator scooter bike cycling motorcycle stealth bomber fighter cruiser dreadnought ' +
    'police ambulance hospital nurse doctor stethoscope syringe pill pills medicine medicines medical hazmat biohazard hamburger pizza hot-dog fries soda ' +
    'coffee donut cupcake sushis tacos nachos noodles noodle dumpling kebab fridge toaster blender washing vacuum shower bathtub sink desk bulb flashlight ' +
    'money cash banknote credits price shop shopping wallet piggy vending slot smartphone headphones microphone speaker boombox guitar saxophone drum-kit ' +
    'piano clapperboard film projector vhs cassette compact algeria angola bolivia brazil bulgaria cambodia colombia colombian corsica france guatemala ' +
    'hungary iceland iraq italia japan kenya latvia libya mexico moldova mongolia nigeria paraguay peru poland portugal spain sri lanka switzerland ' +
    'tanzania texas tunisia uruguay usa venezuela union jack harry potter james bond van damme klingon sherlock samus metroid saiyan mona lisa ubisoft ' +
    'rss rapidshare pokecog staryu thwomp bill warp morph triforce sheikah deku koholint snitch quidditch spock sabers tron dna1 dna2 chart histogram ' +
    'diagram organigram database files folder cloud-download upload download checkbox confirmed info pause next previous power-button plug electrical ' +
    'socket circuitry processor microchip chainsaw drill soldering i-beam concrete cement bolt-cutter stapler graduate diploma newspaper envelope mailbox ' +
    'ticket passport id key-card swipe baby-bottle t-shirt tank-top polo hoodie shorts underwear socks flip-flops high-heel sunglasses lipstick ' +
    'apc gps cctv led vr f1 rugby jersey arcade retro pc qr barcode goal digital murder crime scene boarding').split(/\s+/),
)
const MODERN_START = /^(abstract-|card-(\d|ace|jack|queen|king)|battery|logic-gate|perspective-dice|inverted-dice|dice-six|rank-|level-|traffic-|player-|podium|tally|number-|snowflake-\d$)/
const MODERN_PHRASES = [...MODERN_WORDS].filter((w) => w.includes('-'))
const modern = (name) =>
  (MODERN_START.test(name) && !/^snowflake/.test(name)) || name.split('-').some((w) => MODERN_WORDS.has(w)) || MODERN_PHRASES.some((w) => name.includes(w))

/** Shorten an icon's path: round to `places` decimals and drop needless spaces, keeping arcs' flags intact. */
export function shrinkPath(d, places = PLACES) {
  const f = 10 ** places
  const out = []
  let i = 0
  let cmd = ''
  let argIndex = 0
  let prev = '' // the last number written, or '' after a command letter
  const num = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/
  while (i < d.length) {
    const c = d[i]
    if (/[\s,]/.test(c)) {
      i++
      continue
    }
    if (/[a-zA-Z]/.test(c)) {
      cmd = c
      argIndex = 0
      out.push(c)
      prev = ''
      i++
      continue
    }
    let text
    if ((cmd === 'a' || cmd === 'A') && (argIndex % 7 === 3 || argIndex % 7 === 4)) {
      text = d[i] // an arc flag: a single 0 or 1, maybe run together with what follows
      i++
    } else {
      const m = num.exec(d.slice(i))
      if (!m) throw new Error(`Bad path near: ${d.slice(i, i + 20)}`)
      i += m[0].length
      const v = Math.round(Number(m[0]) * f) / f
      text = String(Object.is(v, -0) ? 0 : v).replace(/^(-?)0\./, '$1.')
    }
    // A separator is needed unless the minus sign, or a second decimal point, already starts a new number.
    if (prev && !text.startsWith('-') && !(text.startsWith('.') && prev.includes('.'))) out.push(' ')
    out.push(text)
    prev = text
    argIndex++
  }
  return out.join('')
}

function loadIcons() {
  /** name → { d, author } (the first author wins; Lorc and Delapouite first) */
  const icons = new Map()
  const authors = fs
    .readdirSync(SRC, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== 'badges' && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort((a, b) => (['lorc', 'delapouite'].indexOf(b) - ['lorc', 'delapouite'].indexOf(a)) || a.localeCompare(b))
  for (const author of authors) {
    for (const f of fs.readdirSync(path.join(SRC, author))) {
      if (!f.endsWith('.svg')) continue
      const name = f.slice(0, -4)
      if (icons.has(name) || modern(name)) continue
      const svg = fs.readFileSync(path.join(SRC, author, f), 'utf8')
      const paths = [...svg.matchAll(/<path([^>]*)\/?>/g)].map((m) => m[1])
      const shape = paths.find((p) => !/d="M0 0h512v512H0z"/.test(p))
      const d = shape && /\sd="([^"]+)"/.exec(shape)?.[1]
      if (!d) continue
      icons.set(name, { d, author })
    }
  }
  return icons
}

// ---------------------------------------------------------------------------------------------------------
// Words

const STOP = new Set(
  ('a an the of and or to in on at for with from by into its his her their your my our as is be this that these those any all some ' +
    'without within upon greater lesser minor major legendary mythic ancient adult young wyrmling elder old lesser improved true mass superior ' +
    'small tiny medium large huge gargantuan giant-sized form variant swarm +1 +2 +3 i ii iii iv v').split(/\s+/),
)
/** Words that describe rather than name, so they shouldn't pick the picture when a noun is there. */
const SOFT = new Set('giant dire swarm elite chief chieftain champion captain lord queen king lady mother father brood alpha horde pack red blue green black white gold golden silver brass bronze copper iron steel stone wooden shadow dark light fire frost ice storm cloud hill mountain sea deep war battle blood bone dread death dire elder ghostly'.split(' '))

export const stem = (w) =>
  w.length <= 3 ? w : w.endsWith('ies') ? `${w.slice(0, -3)}y` : w.endsWith('ves') ? `${w.slice(0, -3)}f` : /(ss|us|is)$/.test(w) ? w : w.endsWith('es') && /(ch|sh|x|s)es$/.test(w) ? w.slice(0, -2) : w.endsWith('s') ? w.slice(0, -1) : w

export const words = (name) =>
  name
    .toLowerCase()
    .replace(/\(.*?\)/g, ' ')
    .replace(/[’']s\b/g, '')
    .replace(/[^a-z0-9+\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((w) => w && !STOP.has(w))
    .map(stem)

/** The noun a name is about: "Wand of Fireballs" → wand, "Adult Red Dragon" → dragon, "Dragon, Red" → dragon. */
export function mainWord(name) {
  let n = name.toLowerCase().replace(/\(.*?\)/g, ' ')
  if (n.includes(',')) n = n.split(',')[0]
  if (/ of | from /.test(n)) n = n.split(/ of | from /)[0]
  const w = words(n)
  return w.length ? w[w.length - 1] : words(name).at(-1)
}

// word (stemmed) → icon, or several to vary by entry
const WORDS = {
  // phrases and fixes
  wall_fire: 'firewall', wall_ice: 'frozen-block', wall_thorn: 'thorny-vine', wall_force: 'energy-shield', wall_stone: 'stone-wall', wall_water: 'big-wave',
  wall_wind: 'whirlwind', wall_sand: 'sandstorm', wall_light: 'sunbeams', experience_point: 'progression', pass_trace: 'footsteps', hit_point: 'health-normal', band: 'linked-rings',
  shirt: 'mail-shirt', chain_shirt: 'mail-shirt', tiefling: 'horned-skull', aasimar: 'angel-wings', goliath: 'giant', genasi: 'fire-silhouette', firbolg: 'giant',
  tabaxi: 'feline', tortle: 'turtle', triton: 'triton-head', kitsune: 'fox-head', bearfolk: 'bear-head', ravenfolk: 'raven', gearforged: 'clockwork',
  derro: 'bad-gnome', mandrake: 'carnivorous-plant', catfolk: 'feline', erina: 'hedgehog', alseid: 'deer-head', darakhul: 'shambling-zombie', mushroomfolk: 'mushroom-gills', dhampir: 'vampire-dracula', shell: 'bubble-field', kit: 'toolbox', pack: 'knapsack', instrument_: 'lyre', moth: 'butterfly',
  // creatures
  dragon: 'dragon-head', wyrm: 'dragon-head', drake: 'spiked-dragon-head', wyvern: 'wyvern', dragonet: 'spiked-dragon-head', pseudodragon: 'spiked-dragon-head',
  dracolich: 'dragon-head', dragonborn: 'dragon-head', kobold: 'lizardman', lizardfolk: 'lizardman', lizard: 'gecko', crocodile: 'croc-jaws', alligator: 'croc-jaws',
  goblin: 'goblin-head', hobgoblin: 'goblin-head', bugbear: 'goblin', orc: 'orc-head', ogre: 'ogre', troll: 'troll', giant: 'giant', ettin: 'giant', cyclops: 'cyclops',
  gnoll: 'hyena-head', hyena: 'hyena-head', kenku: 'kenku-head', yuan: 'snake', naga: 'snake-spiral', medusa: 'medusa-head', gorgon: 'bull', minotaur: 'minotaur',
  centaur: 'centaur', harpy: 'harpy', sphinx: 'greek-sphinx', griffon: 'griffin-symbol', griffin: 'griffin-symbol', hippogriff: 'griffin-symbol', pegasus: 'pegasus',
  unicorn: 'unicorn', chimera: 'lion', manticore: 'lion', lion: 'lion', tiger: 'tiger-head', panther: 'feline', leopard: 'feline', cat: 'cat', lynx: 'lynx-head',
  wolf: 'wolf-head', werewolf: 'werewolf', worg: 'direwolf', dog: 'hound', hound: 'hound', jackal: 'fox-head', fox: 'fox-head', coyote: 'fox-head', mastiff: 'hound',
  bear: 'bear-head', werebear: 'bear-head', owlbear: 'owl', owl: 'owl', boar: 'boar', wereboar: 'boar', rat: 'rat', wererat: 'rat', mouse: 'mouse', weasel: 'ermine',
  badger: 'badger', bat: 'bat', vampire: 'vampire-dracula', vampiric: 'vampire-dracula', spawn: 'resting-vampire', ghoul: 'shambling-zombie', ghast: 'shambling-zombie',
  zombie: 'shambling-zombie', skeleton: 'skeleton', lich: 'crowned-skull', demilich: 'crowned-skull', mummy: 'mummy-head', ghost: 'ghost', specter: 'spectre',
  spectre: 'spectre', wraith: 'spectre', banshee: 'spectre', shadow: 'shadow-follower', wight: 'dread-skull', revenant: 'half-dead', poltergeist: 'floating-ghost',
  'will-o': 'ball-glow', wisp: 'ball-glow', skull: 'skull-crossed-bones', bone: 'crossed-bones', corpse: 'half-dead', undead: 'raise-zombie',
  demon: 'daemon-skull', devil: 'devil-mask', fiend: 'devil-mask', imp: 'imp', quasit: 'imp-laugh', balor: 'daemon-skull', pit: 'diablo-skull', succubus: 'evil-wings',
  incubus: 'evil-wings', hag: 'witch-face', witch: 'witch-face', night: 'evil-moon', nightmare: 'horse-head', hell: 'hell-crosses', rakshasa: 'tiger-head',
  angel: 'angel-wings', deva: 'angel-wings', planetar: 'angel-wings', solar: 'sun', celestial: 'angel-wings', couatl: 'feathered-wing', empyrean: 'giant',
  elemental: 'fire-silhouette', djinni: 'djinn', djinn: 'djinn', efreeti: 'ifrit', ifrit: 'ifrit', genie: 'magic-lamp', marid: 'water-splash', dao: 'rock-golem',
  golem: 'rock-golem', construct: 'robot-golem', automaton: 'clockwork', clockwork: 'clockwork', gargoyle: 'gargoyle', homunculus: 'imp', animated: 'magic-broom',
  armor: 'breastplate', mimic: 'mimic-chest', ooze: 'transparent-slime', slime: 'slime', pudding: 'gloop', jelly: 'jellyfish', cube: 'cube', blob: 'acid-blob',
  beholder: 'eyestalk', spectator: 'eyestalk', gazer: 'eyeball', eye: 'eyeball', mind: 'brain-tentacle', illithid: 'brain-tentacle', flayer: 'brain-tentacle',
  aboleth: 'fish-monster', otyugh: 'carnivore-mouth', chuul: 'crab-claw', gibbering: 'infested-mass', mouther: 'infested-mass', cloaker: 'bat-wing',
  tentacle: 'curled-tentacle', kraken: 'kraken-tentacle', octopus: 'octopus', squid: 'giant-squid', shark: 'shark-jaws', whale: 'sperm-whale', fish: 'fish-monster',
  eel: 'eel', merfolk: 'mermaid', mermaid: 'mermaid', sahuagin: 'fish-monster', kuo: 'fish-monster', crab: 'crab', turtle: 'turtle', tortoise: 'tortoise',
  dragon_turtle: 'turtle-shell', frog: 'frog', toad: 'frog', snake: 'snake', serpent: 'sea-serpent', viper: 'cobra', cobra: 'cobra', python: 'snake',
  constrictor: 'snake', basilisk: 'horned-reptile', behir: 'horned-reptile', hydra: 'hydra', salamander: 'salamander', remorhaz: 'centipede', purple: 'purple-tentacle',
  worm: 'earth-worm', purple_worm: 'worm-mouth', bulette: 'shark-fin', ankheg: 'mite', spider: 'long-legged-spider', drider: 'spider-face', ettercap: 'spider-web',
  phase: 'spider-alt', scorpion: 'scorpion', wasp: 'wasp-sting', bee: 'bee', beetle: 'beetle-shell', centipede: 'centipede', ant: 'ant', fly: 'fly', insect: 'long-antennae-bug',
  mosquito: 'amber-mosquito', stirge: 'amber-mosquito', locust: 'long-antennae-bug', tick: 'tick', mite: 'mite',
  bird: 'raven', raven: 'raven', crow: 'raven', eagle: 'eagle-head', hawk: 'hawk-emblem', falcon: 'hawk-emblem', vulture: 'vulture', roc: 'eagle-emblem',
  phoenix: 'fire-tail', parrot: 'parrot-head', penguin: 'penguin', swan: 'swan', duck: 'duck', goose: 'goose', chicken: 'rooster', cockatrice: 'rooster',
  horse: 'horse-head', pony: 'horse-head', warhorse: 'horse-head', mule: 'donkey', donkey: 'donkey', camel: 'camel', elephant: 'elephant-head', mammoth: 'mammoth',
  mastodon: 'mammoth', rhinoceros: 'rhinoceros-horn', elk: 'deer-head', deer: 'deer-head', stag: 'stag-head', goat: 'goat', ram: 'ram', sheep: 'sheep', ox: 'bull',
  bull: 'bull', cow: 'cow', bison: 'bison', buffalo: 'buffalo-head', pig: 'pig', ape: 'gorilla', gorilla: 'gorilla', baboon: 'mandrill-head', monkey: 'monkey',
  dinosaur: 'dinosaur-rex', tyrannosaurus: 'dinosaur-rex', allosaurus: 'dinosaur-rex', triceratops: 'triceratops-head', pteranodon: 'pterodactylus',
  plesiosaurus: 'plesiosaurus', ankylosaurus: 'stegosaurus-scales', velociraptor: 'velociraptor', raptor: 'velociraptor', hadrosaurus: 'parasaurolophus',
  sabertooth: 'saber-toothed-cat-head', saber: 'saber-toothed-cat-head', walrus: 'walrus-head', seal: 'juggling-seal', polar: 'polar-bear', panda: 'panda',
  hedgehog: 'hedgehog', porcupine: 'porcupine', squirrel: 'squirrel', rabbit: 'rabbit-head', hare: 'rabbit-head', beaver: 'beaver', raccoon: 'raccoon-head',
  vine: 'vines', blight: 'evil-tree', treant: 'tree-face', tree: 'tree-face', shrub: 'berry-bush', plant: 'carnivorous-plant', fungus: 'mushrooms', fungi: 'mushrooms',
  shrieker: 'mushroom', myconid: 'mushroom-gills', mushroom: 'mushroom', mold: 'spotted-mushroom', moss: 'grass', shambling: 'shambling-mound', mound: 'shambling-mound',
  dryad: 'woman-elf-face', nymph: 'woman-elf-face', satyr: 'goat', sprite: 'fairy', pixie: 'fairy', fairy: 'fairy', faerie: 'fairy', fey: 'fairy-wings', redcap: 'goblin-head',
  sea_hag: 'witch-face', siren: 'siren', harpy_: 'harpy', gnome: 'bad-gnome', dwarf: 'dwarf-face', duergar: 'dwarf-helmet', elf: 'woman-elf-face', drow: 'woman-elf-face',
  halfling: 'hobbit-dwelling', human: 'person', person: 'person', commoner: 'farmer', peasant: 'farmer', noble: 'crown', king: 'king', queen: 'queen-crown',
  knight: 'black-knight-helm', soldier: 'swordman', guard: 'guards', warrior: 'swordman', veteran: 'swordman', gladiator: 'spartan-helmet', champion: 'champions',
  berserker: 'barbarian', barbarian: 'barbarian', bandit: 'bandit', thug: 'brute', brute: 'brute', pirate: 'pirate-hat', captain: 'pirate-captain', sailor: 'pirate-hat',
  scout: 'bowman', archer: 'archer', spy: 'spy', assassin: 'hooded-assassin', rogue: 'rogue', thief: 'robber', cultist: 'cultist', cult: 'cultist', fanatic: 'cultist',
  priest: 'monk-face', acolyte: 'monk-face', cleric: 'holy-symbol', druid: 'oak-leaf', mage: 'wizard-face', wizard: 'wizard-face', sorcerer: 'pointy-hat',
  warlock: 'warlock-hood', archmage: 'wizard-face', apprentice: 'pointy-hat', necromancer: 'skull-staff', monk: 'monk-face', bard: 'lyre', paladin: 'templar-shield',
  ranger: 'bow-arrow', fighter: 'swordman', merchant: 'trade', tribal: 'tribal-mask', hunter: 'bowman', executioner: 'executioner-hood', cyclopes: 'cyclops',
  sasquatch: 'sasquatch', yeti: 'sasquatch', troglodyte: 'troglodyte', grimlock: 'troglodyte', caveman: 'caveman', fomorian: 'fomorian', oni: 'oni', ninja: 'ninja-head',
  samurai: 'samurai-helmet', viking: 'viking-head', mummy_lord: 'pharoah', pharaoh: 'pharoah', scarecrow: 'scarecrow', doppelganger: 'two-shadows',
  changeling: 'duality-mask', invisible: 'invisible', stalker: 'invisible', wind: 'whirlwind', air: 'whirlwind', earth: 'rock-golem', water: 'water-splash',
  mephit: 'imp', magmin: 'fire-silhouette', azer: 'fire-silhouette', xorn: 'rock', galeb: 'rock', grick: 'curled-tentacle', roper: 'stalagtite', piercer: 'stalactites',
  darkmantle: 'bat-wing', hook_horror: 'claws', umber: 'claws', hulk: 'claws', rust: 'beetle-shell', carrion: 'carrion', crawler: 'centipede', displacer: 'feline',
  blink: 'hound', hell_hound: 'hound', winter: 'snowing', frost: 'snowflake-1', ice: 'ice-golem', storm: 'lightning-storm', cloud: 'fluffy-cloud', fire: 'fire-silhouette',
  stone: 'rock-golem', hill: 'hills', iron: 'metal-golem-head', flesh: 'frankenstein-creature', clay: 'rock-golem', helmed: 'visored-helm', shield_guardian: 'robot-golem',
  modron: 'cube', slaad: 'frog', githyanki: 'rune-sword', githzerai: 'meditation', thri: 'mantrap', mantis: 'praying-mantis', kraken_: 'kraken-tentacle', tarrasque: 'dinosaur-rex',
  swarm: 'ants', crawling: 'severed-hand', claw: 'severed-hand', hand: 'severed-hand', head: 'decapitation', brain: 'brain', heart: 'heart-organ', vampire_spawn: 'resting-vampire',
  gelatinous: 'cube', black_pudding: 'gloop', gray: 'gloop', ochre: 'gloop', homunculi: 'imp', quaggoth: 'sasquatch', minion: 'evil-minion', lemure: 'gloop',
  // magic & spells
  fireball: 'fireball', fire_bolt: 'fire-ray', flame: 'flame', flaming: 'flame', fiery: 'flame', burn: 'burn', burning: 'burning-embers', heat: 'heat-haze', inferno: 'inferno-bomb',
  scorching: 'fire-ray', meteor: 'burning-meteor', sun: 'sun', sunbeam: 'sunbeams', sunburst: 'sun-radiations', daylight: 'sun', light: 'sunbeams', dancing: 'candle-light',
  lightning: 'lightning-arc', thunder: 'thunder-struck', thunderwave: 'sonic-boom', shock: 'lightning-electron', shocking: 'lightning-electron', electric: 'electric',
  cold: 'frozen-orb', freezing: 'frozen-orb', frozen: 'frozen-block', chill: 'thermometer-cold', snow: 'snowflake-2', sleet: 'snowing', hail: 'snowing', blizzard: 'person-in-blizzard',
  acid: 'acid', poison: 'poison-bottle', poisonous: 'poison-bottle', toxic: 'poison-gas', venom: 'snake-bite', cloudkill: 'poison-cloud', stinking: 'poison-gas', disease: 'virus',
  contagion: 'virus', plague: 'virus', rot: 'dripping-goo', necrotic: 'death-skull', death: 'death-skull', kill: 'death-skull', finger: 'smoking-finger',
  heal: 'healing', healing: 'healing', cure: 'healing', wound: 'healing', health: 'health-increase', regenerate: 'regeneration', revivify: 'heart-plus', resurrection: 'heart-wings',
  raise: 'raise-skeleton', reincarnate: 'cycle', life: 'heart-plus', restoration: 'health-normal', aid: 'healing-shield', heroism: 'strong', bless: 'holy-symbol',
  bane: 'cursed-star', curse: 'cursed-star', hex: 'hexes', protection: 'magic-shield', protect: 'magic-shield', shield: 'magic-shield', ward: 'magic-shield', sanctuary: 'slumbering-sanctuary',
  armor_of: 'heart-armor', mage_armor: 'magic-shield', barkskin: 'tree-roots', stoneskin: 'stone-block', globe: 'glass-ball', resilient: 'glass-ball', sphere: 'glass-ball',
  wall: 'stone-wall', prismatic: 'prism', rainbow: 'prism', color: 'prism', colour: 'prism', spray: 'prism', web: 'spider-web', entangle: 'vine-whip', thorn: 'thorny-vine',
  thorns: 'thorny-vine', spike: 'spikes', spikes: 'spikes', growth: 'tree-growth', grow: 'sprout', plant_growth: 'tree-growth', goodberry: 'berries-bowl', berry: 'berries-bowl',
  missile: 'magic-swirl', magic: 'magic-swirl', arcane: 'magic-swirl', eldritch: 'warlock-eye', blast: 'bright-explosion', burst: 'spiky-explosion', explosion: 'spiky-explosion',
  bolt: 'bolt-spell-cast', ray: 'ringed-beam', beam: 'bubbling-beam', orb: 'unstable-orb', chromatic: 'unstable-orb', spirit: 'spark-spirit', spiritual: 'spark-spirit',
  guardian: 'guarded-tower', guardians: 'spark-spirit', weapon: 'shining-sword', blade: 'shining-sword', sword: 'shining-sword', smite: 'fulguro-punch', strike: 'fulguro-punch',
  hammer: 'thor-hammer', hand_: 'magic-palm', mage_hand: 'magic-palm', grasp: 'shadow-grasp', touch: 'magic-palm', fist: 'fist', punch: 'fist',
  teleport: 'teleport', teleportation: 'teleport', misty: 'fog', step: 'footsteps', dimension: 'portal', door: 'magic-portal', gate: 'magic-gate', portal: 'magic-portal',
  plane: 'portal', shift: 'portal', banish: 'portal', banishment: 'portal', blink_: 'teleport', fly: 'feathered-wing', flight: 'feathered-wing', feather: 'feather',
  fall: 'feather', levitate: 'falling-ovoid', jump: 'jump-across', haste: 'sprint', speed: 'sprint', longstrider: 'walking-boot', slow: 'snail', time: 'hourglass', stop: 'stopwatch',
  invisibility: 'invisible', invisible_: 'invisible', blur: 'two-shadows', mirror: 'mirror-mirror', image: 'mirror-mirror', illusion: 'magick-trick', illusory: 'magick-trick',
  disguise: 'domino-mask', mask: 'domino-mask', seeming: 'duality-mask', silent: 'silence', silence: 'silence', sound: 'sound-waves', minor: 'magick-trick', phantasmal: 'ghost-ally',
  phantom: 'ghost-ally', fear: 'terror', cause: 'terror', terror: 'terror', charm: 'charm', hypnotic: 'psychic-waves', pattern: 'spiral-bloom', suggestion: 'convince',
  command: 'shouting', dominate: 'puppet', hold: 'imprisoned', sleep: 'night-sleep', confusion: 'uncertainty', calm: 'meditation', emotion: 'drama-masks', friends: 'shaking-hands',
  friend: 'shaking-hands', compulsion: 'puppet', geas: 'contract', laughter: 'imp-laugh', crown: 'crown', madness: 'potion-of-madness', feeblemind: 'brain-leak', mind_: 'brain',
  detect: 'magnifying-glass', identify: 'magnifying-glass', locate: 'compass', find: 'compass', scry: 'crystal-ball', scrying: 'crystal-ball', clairvoyance: 'crystal-ball',
  see: 'eyeball', sight: 'eyeball', vision: 'extra-vision', seeing: 'third-eye', true_seeing: 'third-eye', truesight: 'third-eye', divination: 'crystal-ball', augury: 'rune-stone',
  commune: 'prayer', contact: 'telepathy', telepathy: 'telepathy', telepathic: 'telepathy', message: 'chat-bubble', sending: 'chat-bubble', tongues: 'conversation',
  comprehend: 'conversation', language: 'conversation', legend: 'open-book', lore: 'open-book', knowledge: 'book-aura', guidance: 'north-star-shuriken', foresight: 'third-eye',
  dream: 'dream-catcher', animate: 'raise-zombie', create: 'raise-skeleton', undead_: 'raise-zombie', summon: 'pentacle', conjure: 'pentacle', find_steed: 'horse-head', find_familiar: 'raven',
  familiar: 'raven', steed: 'horse-head', mount: 'horse-head', elemental_: 'fire-silhouette', minor_illusion: 'magick-trick', prestidigitation: 'sparkles', thaumaturgy: 'sparkles',
  druidcraft: 'oak-leaf', shillelagh: 'wood-club', mending: 'sewing-needle', light_: 'candle-light', alarm: 'ringing-bell', lock: 'padlock', knock: 'padlock-open',
  arcane_lock: 'padlock', unseen: 'invisible', servant: 'invisible', polymorph: 'transform', shapechange: 'transform', alter: 'transform', enlarge: 'expand', reduce: 'expand',
  transform: 'transform', flesh_to_stone: 'stone-bust', petrify: 'stone-bust', disintegrate: 'disintegrate', dispel: 'interdiction', counterspell: 'interdiction',
  antimagic: 'interdiction', remove: 'interdiction', wish: 'star-swirl', miracle: 'star-swirl', power: 'power-lightning', word: 'shouting', symbol: 'rune-stone', glyph: 'rune-stone',
  rune: 'rune-stone', sigil: 'rune-stone', circle: 'pentacle', magic_circle: 'pentacle', forbiddance: 'interdiction', hallow: 'holy-symbol', holy: 'holy-symbol', divine: 'holy-symbol',
  radiant: 'sun-radiations', sacred: 'holy-symbol', flame_strike: 'fire-zone', earthquake: 'earth-crack', quake: 'earth-crack', tremor: 'earth-crack', tsunami: 'big-wave', wave: 'big-wave',
  whirlwind: 'whirlwind', tornado: 'tornado', gust: 'wind-slap', wind_: 'whirlwind', fog: 'fog', cloud_: 'fluffy-cloud', darkness: 'night-sky', dark: 'night-sky', moon: 'moon',
  moonbeam: 'moon-orbit', star: 'star-formation', starry: 'star-formation', meteor_swarm: 'burning-meteor', water_: 'water-splash', breathing: 'drowning', create_food: 'meal',
  food: 'meal', feast: 'meal', purify: 'chalice-drops', rope: 'rope-coil', trick: 'rope-coil', hut: 'hut', mansion: 'castle', tower: 'stone-tower', fortress: 'castle', castle: 'castle',
  shelter: 'hut', tiny_hut: 'hut', chest: 'chest', secret: 'secret-door', passwall: 'doorway', wall_of: 'stone-wall', blade_barrier: 'spinning-blades', barrier: 'barrier',
  cage: 'cage', prison: 'imprisoned', imprisonment: 'imprisoned', binding: 'crossed-chains', bind: 'crossed-chains', chain: 'crossed-chains', maze: 'maze',
  enhance: 'upgrade', ability: 'upgrade', strength: 'strong', bull_: 'bull', cat_: 'cat', eagle_: 'eagle-head', owl_: 'owl', fox_: 'fox-head', beast: 'beast-eye', animal: 'paw',
  speak: 'conversation', blindness: 'blindfold', deafness: 'hearing-disabled', vampiric_touch: 'neck-bite', drain: 'life-tap', life_transference: 'transfuse', harm: 'internal-injury',
  inflict: 'internal-injury', toll: 'ringing-bell', chill_touch: 'skeletal-hand', sacred_flame: 'candle-flame', word_of: 'shouting', spare: 'heart-plus', dying: 'heart-plus',
  booming: 'sonic-boom', green_flame: 'fire-ray', thorn_whip: 'vine-whip', vicious: 'terror', mockery: 'imp-laugh', infestation: 'worms', mold_earth: 'earth-spit',
  shape: 'stone-crafting', control: 'puppet', weather: 'lightning-storm', storm_of: 'lightning-storm', call_lightning: 'lightning-storm', sunlight: 'sunbeams', sickening: 'radiations',
  eyebite: 'evil-eyes', glibness: 'lips', mislead: 'misdirection', nondetection: 'hidden', sequester: 'locked-box', clone: 'two-shadows', simulacrum: 'ice-golem',
  magic_jar: 'soul-vessel', soul: 'soul', astral: 'galaxy', etherealness: 'ghost', ethereal: 'ghost', planar: 'portal', demiplane: 'portal', contingency: 'time-trap',
  trap: 'time-trap', snare: 'wolf-trap', zone: 'circle-cage', truth: 'scales', speak_with: 'conversation', dead: 'tombstone', gentle: 'coffin', repose: 'coffin',
  // items
  potion: ['health-potion', 'round-potion', 'standing-potion', 'magic-potion', 'potion-ball'], elixir: 'bubbling-flask', philter: 'heart-bottle', oil: 'drop',
  ointment: 'honey-jar', salve: 'honey-jar', dust: 'powder-bag', powder: 'powder-bag', ring: ['ring', 'power-ring', 'diamond-ring', 'skull-ring', 'big-diamond-ring'],
  amulet: 'gem-pendant', necklace: 'gem-necklace', pendant: 'gem-pendant', periapt: 'gem-pendant', medallion: 'medal', brooch: 'swirl-ring', talisman: 'tribal-pendant',
  scarab: 'gold-scarab', stone_: 'rune-stone', ioun: 'floating-crystal', gem: 'gems', jewel: 'gems', crystal: 'crystal-cluster', pearl: 'oyster-pearl', orb_: 'crystal-ball',
  cloak: 'cloak', cape: 'cape', mantle: 'cape', robe: 'robe', vestment: 'robe', boot: 'boots', slipper: 'slippers', glove: 'gloves', gauntlet: 'gauntlet', bracer: 'bracers',
  bracers: 'bracers', belt: 'belt', girdle: 'belt', helm: 'visored-helm', helmet: 'visored-helm', hat: 'pointy-hat', cap: 'pointy-hat', circlet: 'tiara', diadem: 'tiara',
  headband: 'headband-knot', goggles: 'steampunk-goggles', lens: 'spectacle-lenses', eyes: 'spectacle-lenses', spectacles: 'spectacles', mask_: 'cracked-mask',
  bag: 'swap-bag', sack: 'swap-bag', pouch: 'pouch-with-beads', purse: 'shiny-purse', backpack: 'backpack', haversack: 'knapsack', quiver: 'quiver', box: 'locked-box',
  chest_: 'open-treasure-chest', coffer: 'locked-chest', jar: 'snake-jar', jug: 'jug', decanter: 'jug', bottle: 'corked-tube', flask: 'round-bottom-flask', vial: 'vial',
  horn: 'hunting-horn', drum: 'drum', pipe: 'pan-flute', pipes: 'pan-flute', flute: 'flute', lyre: 'lyre', harp: 'harp', lute: 'lyre', instrument: 'lyre', bell: 'ringing-bell',
  chime: 'windchimes', candle: 'candle-light', lantern: 'lantern-flame', lamp_: 'magic-lamp', torch: 'torch', mirror_: 'mirror-mirror', carpet: 'rolled-cloth', broom: 'magic-broom',
  book: 'spell-book', tome: 'spell-book', manual: 'black-book', libram: 'book-cover', grimoire: 'evil-book', scroll: 'scroll-unfurled', map: 'treasure-map', deck: 'card-random',
  card: 'card-random', figurine: 'stone-bust', statuette: 'stone-bust', idol: 'totem-head', feather_: 'feather', token: 'token', coin: 'coins', key: 'key', rod: 'lunar-wand',
  sceptre: 'winged-scepter', scepter: 'winged-scepter', staff: ['wizard-staff', 'crescent-staff', 'skull-staff'], wand: ['crystal-wand', 'fairy-wand', 'orb-wand', 'lunar-wand'],
  stick: 'wood-stick', rope_: 'rope-coil', ladder: 'ladder', net: 'fishing-net', anchor: 'anchor', boat: 'sailboat', ship: 'galleon', apparatus: 'clockwork', well: 'well',
  cube_: 'cube', bowl: 'bowl-spiral', brazier: 'brasero', censer: 'incense', cauldron: 'cauldron', chalice: 'jeweled-chalice', cup: 'jeweled-chalice', grail: 'holy-grail',
  throne: 'stone-throne', crown_: 'crown', tiara: 'tiara', saddle: 'saddle', horseshoe: 'horseshoe', shoe: 'winged-leg', sandal: 'sandal', wing: 'wing-cloak', wings: 'wing-cloak',
  sword_: 'broadsword', longsword: 'broadsword', shortsword: 'gladius', greatsword: 'two-handed-sword', scimitar: 'crescent-blade', rapier: 'fencer', sabre: 'crossed-sabres',
  dagger: 'plain-dagger', knife: 'bowie-knife', sickle: 'sickle', axe: 'battle-axe', handaxe: 'hatchet', greataxe: 'sharp-axe', battleaxe: 'battle-axe', mace: 'flanged-mace',
  morningstar: 'spiked-mace', flail: 'flail', club: 'wood-club', greatclub: 'wood-club', quarterstaff: 'bo', maul: 'warhammer', warhammer: 'warhammer', pick: 'war-pick',
  spear: 'spears', javelin: 'thrown-spear', lance: 'spears', pike: 'pikeman', halberd: 'halberd', glaive: 'glaive', trident: 'trident', whip: 'whip', scourge: 'whip',
  bow: 'bow-arrow', longbow: 'bow-arrow', shortbow: 'pocket-bow', crossbow: 'crossbow', sling: 'sling', dart: 'dart', arrow: 'arrow-cluster', bolt_: 'crossbow',
  ammunition: 'arrow-cluster', net_: 'fishing-net', blowgun: 'dart', breastplate: 'breastplate', plate: 'breastplate', mail: 'chain-mail', chain_mail: 'chain-mail',
  scale: 'scale-mail', leather: 'leather-armor', hide: 'animal-hide', studded: 'leather-vest', padded: 'leather-vest', splint: 'lamellar', half: 'breastplate', armour: 'breastplate',
  buckler: 'round-shield', shield_: 'round-shield', ammo: 'arrow-cluster', bullet_: 'cannon-ball', vorpal: 'decapitation', holy_avenger: 'winged-sword', luck: 'clover', luckstone: 'clover',
  fortune: 'clover', trinket: 'swirl-ring', instant: 'hut', portable: 'hole', hole: 'hole', bag_of: 'swap-bag', folding: 'sailboat', apparatus_: 'clockwork', ink: 'quill-ink',
  quill: 'quill', pen: 'quill', sovereign: 'crown', glue: 'drop', solvent: 'drop', ale: 'beer-stein', wine: 'wine-bottle', water_skin: 'waterskin', sending_stones: 'rune-stone',
  heward: 'swap-bag', keoghtom: 'honey-jar', nolzur: 'paint-brush', marvelous: 'paint-brush', pigment: 'paint-brush', paint: 'paint-brush', bead: 'pouch-with-beads',
  necklace_of_fireballs: 'fireball', javelin_of_lightning: 'lightning-bow', trident_of: 'trident', mace_of: 'flanged-mace', berserker_: 'barbarian', giant_slayer: 'giant',
  dragon_slayer: 'dragon-head', dwarven: 'dwarf-helmet', elven: 'elf-helmet', elvenkind: 'elf-ear', mithral: 'chain-mail', adamantine: 'breastplate', glamoured: 'breastplate',
  // rules words
  ability: 'muscle-up', abilities: 'muscle-up', check: 'rolling-dices', checks: 'rolling-dices', test: 'rolling-dices', d20: 'rolling-dices', roll: 'rolling-dices', dice: 'rolling-dices',
  advantage: 'upgrade', disadvantage: 'armor-downgrade', inspiration: 'inspiration', proficiency: 'skills', skill: 'skills', saving: 'dodge', save: 'dodge', attack: 'crossed-swords',
  combat: 'crossed-swords', initiative: 'sprint', action: 'run', actions: 'run', reaction: 'riposte', bonus: 'upgrade', damage: 'bleeding-wound', hit: 'health-normal', point: 'health-normal',
  rest: 'campfire', resting: 'campfire', exploration: 'compass', travel: 'journey', journey: 'journey', social: 'conversation', interaction: 'conversation', vision_: 'eyeball',
  cover: 'stone-wall', mounted: 'mounted-knight', underwater: 'drowning', falling: 'falling', suffocating: 'drowning', hiding: 'hidden', hide_: 'hidden', stealth: 'hidden',
  level: 'progression', experience: 'progression', multiclassing: 'meeple-group', class: 'meeple', species: 'vitruvian-man', race: 'vitruvian-man', background: 'scroll-quill',
  feat: 'medal', feats: 'medal', origin: 'family-tree', alignment: 'scales', language: 'conversation', languages: 'conversation', equipment: 'knapsack', gear: 'knapsack',
  tool: 'toolbox', tools: 'toolbox', weapons: 'crossed-swords', mastery: 'master-of-arms', armour_: 'breastplate', spellcasting: 'spell-book', spell: 'spell-book', spells: 'spell-book',
  cantrip: 'sparkles', slot: 'spell-book', ritual: 'pentacle', concentration: 'concentration-orb', component: 'pouch-with-beads', components: 'pouch-with-beads', school: 'spell-book',
  trap_: 'spiky-pit', traps: 'spiky-pit', poison_: 'poison-bottle', curse_: 'cursed-star', disease_: 'virus', madness_: 'brain-leak', fear_: 'terror', environment: 'mountains',
  weather_: 'raining', wilderness: 'forest', dungeon: 'dungeon-gate', city: 'castle', downtime: 'campfire', crafting: 'crafting', craft: 'crafting', buying: 'coins',
  selling: 'coins', treasure: 'open-treasure-chest', coins: 'coins', wealth: 'coins', lifestyle: 'house', service: 'trade', services: 'trade', food_: 'meal', mount_: 'horse-head',
  vehicle: 'old-wagon', vehicles: 'old-wagon', siege: 'catapult', hireling: 'shaking-hands', retainer: 'shaking-hands', legendary_: 'crown', lair: 'cave-entrance',
  challenge: 'skull-crossed-bones', rating: 'skull-crossed-bones', size: 'body-height', speed_: 'sprint', sense: 'eyeball', senses: 'eyeball', darkvision: 'night-vision',
  blindsight: 'bat', tremorsense: 'earth-crack', truesight_: 'third-eye', immunity: 'checked-shield', resistance: 'shield', vulnerability: 'cracked-shield', creature: 'beast-eye',
  monster: 'beast-eye', monsters: 'beast-eye', npc: 'person', villain: 'evil-minion', glossary: 'open-book', rule: 'rule-book', rules: 'rule-book', playing: 'tabletop-players',
  game: 'tabletop-players', table: 'round-table', dm: 'tabletop-players', example: 'scroll-quill', grapple: 'grapple', grappling: 'grapple', shove: 'push', dash: 'sprint',
  disengage: 'run', dodge_: 'dodge', help_: 'shaking-hands', influence: 'convince', magic_: 'magic-swirl', ready: 'stopwatch', search: 'magnifying-glass', study: 'read',
  utilize: 'hand', opportunity: 'riposte', critical: 'deadly-strike', unarmed: 'fist', improvised: 'broken-bottle', two_weapon: 'crossed-swords', heavily: 'breastplate',
  obscured: 'fog', lightly: 'fog', bright: 'sun', dim: 'moon', difficult: 'quicksand', terrain: 'mountains', jumping: 'jump-across', climbing: 'mountain-climbing', swimming: 'wave-crest',
  breaking: 'hammer-break', object: 'wooden-crate', objects: 'wooden-crate', fire_: 'campfire', heroic: 'laurels', temporary: 'temporary-shield', death_saving: 'tombstone',
  incapacitated: 'knockout', concentration_: 'concentration-orb', attunement: 'glowing-artifact', attune: 'glowing-artifact', magic_item: 'glowing-artifact', sentient: 'brain',
  artifact: 'glowing-artifact', cursed: 'cursed-star', consumable: 'standing-potion', charge: 'lightning-helix', charges: 'lightning-helix', rarity: 'gems', crafting_: 'anvil',
}

const FILLER = new Set(['head', 'face', 'profile', 'silhouette', 'emblem', 'alt', 'symbol', 'icon'])

// Fallbacks by kind, several each so a long list doesn't repeat one picture.
const BY_TYPE = {
  aberration: ['eyestalk', 'brain-tentacle', 'curled-tentacle', 'tentacle-strike', 'infested-mass', 'all-seeing-eye'],
  beast: ['paw', 'wolf-head', 'bear-head', 'boar', 'beast-eye', 'claw-slashes', 'deer-head', 'raven'],
  celestial: ['angel-wings', 'holy-symbol', 'sun-radiations', 'feathered-wing', 'winged-emblem'],
  construct: ['robot-golem', 'clockwork', 'rock-golem', 'metal-golem-head', 'gears', 'golem-head'],
  dragon: ['dragon-head', 'spiked-dragon-head', 'dragon-breath', 'wyvern', 'sea-dragon'],
  elemental: ['fire-silhouette', 'whirlwind', 'rock-golem', 'water-splash', 'ice-golem', 'flame'],
  fey: ['fairy', 'fairy-wings', 'woman-elf-face', 'butterfly', 'clover', 'mushroom-house'],
  fiend: ['devil-mask', 'daemon-skull', 'imp', 'horned-skull', 'evil-wings', 'diablo-skull'],
  giant: ['giant', 'ogre', 'troll', 'cyclops', 'fomorian'],
  humanoid: ['person', 'hooded-figure', 'swordman', 'cowled', 'bandit', 'bowman', 'wizard-face', 'monk-face'],
  monstrosity: ['beast-eye', 'claws', 'fangs', 'horned-reptile', 'saw-claw', 'triple-claws', 'monster-grasp'],
  ooze: ['transparent-slime', 'gloop', 'slime', 'acid-blob', 'dripping-goo'],
  plant: ['carnivorous-plant', 'vines', 'tree-face', 'mushrooms', 'thorny-vine', 'evil-tree'],
  undead: ['skull-crossed-bones', 'shambling-zombie', 'ghost', 'raise-skeleton', 'spectre', 'dread-skull'],
  swarm: ['ants', 'bee', 'bat', 'raven', 'rat'],
}
const BY_SCHOOL = {
  abjuration: ['magic-shield', 'energy-shield', 'interdiction', 'surrounded-shield', 'shield-reflect'],
  conjuration: ['magic-portal', 'pentacle', 'magic-gate', 'teleport', 'portal'],
  divination: ['crystal-ball', 'third-eye', 'all-seeing-eye', 'extra-vision', 'rune-stone'],
  enchantment: ['psychic-waves', 'charm', 'puppet', 'psychic-waves', 'convince'],
  evocation: ['bolt-spell-cast', 'fire-spell-cast', 'lightning-arc', 'bright-explosion', 'unstable-orb'],
  illusion: ['magick-trick', 'domino-mask', 'mirror-mirror', 'two-shadows', 'invisible'],
  necromancy: ['death-skull', 'raise-skeleton', 'skull-staff', 'life-tap', 'grim-reaper'],
  transmutation: ['transform', 'cauldron', 'magic-swirl', 'stone-crafting', 'fizzing-flask'],
}
const BY_DAMAGE = {
  fire: ['fire-ray', 'flame', 'fire-spell-cast'], cold: ['frozen-orb', 'ice-spell-cast', 'snowflake-1'], lightning: ['lightning-arc', 'lightning-electron'],
  thunder: ['sonic-boom', 'thunder-struck'], acid: ['acid', 'acid-blob'], poison: ['poison-bottle', 'poison-gas'], necrotic: ['death-skull', 'life-tap'],
  radiant: ['sun-radiations', 'sunbeams'], psychic: ['psychic-waves', 'brain'], force: ['magic-swirl', 'implosion'],
}
const BY_KIND = {
  'wondrous item': ['glowing-artifact', 'swirl-ring', 'crystal-ball', 'magic-lamp', 'gem-pendant', 'pouch-with-beads', 'rune-stone', 'cloak'],
  weapon: ['broadsword', 'battle-axe', 'flanged-mace', 'spears', 'bow-arrow', 'plain-dagger', 'warhammer'],
  armor: ['breastplate', 'chain-mail', 'leather-armor', 'scale-mail', 'lamellar'],
  potion: ['health-potion', 'round-potion', 'standing-potion', 'magic-potion', 'potion-ball'],
  ring: ['ring', 'power-ring', 'diamond-ring', 'skull-ring'],
  staff: ['wizard-staff', 'crescent-staff', 'skull-staff'],
  wand: ['crystal-wand', 'fairy-wand', 'orb-wand', 'lunar-wand'],
  rod: ['lunar-wand', 'winged-scepter', 'bird-scepter'],
  scroll: ['scroll-unfurled', 'tied-scroll', 'scroll-quill'],
  ammunition: ['arrow-cluster', 'broadhead-arrow', 'flaming-arrow'],
  shield: ['round-shield', 'checked-shield', 'griffin-shield', 'bordered-shield'],
}
const CONDITIONS = {
  blinded: 'blindfold', charmed: 'charm', deafened: 'hearing-disabled', exhaustion: 'tired-eye', frightened: 'terror', grappled: 'grapple',
  incapacitated: 'knockout', invisible: 'invisible', paralyzed: 'frozen-body', petrified: 'stone-bust', poisoned: 'poison-bottle', prone: 'fall-down',
  restrained: 'crossed-chains', stunned: 'knocked-out-stars', unconscious: 'night-sleep',
}
const BY_CHAPTER = {
  playing: ['tabletop-players', 'rolling-dices', 'round-table'], glossary: ['open-book', 'rule-book', 'read'], creation: ['vitruvian-man', 'meeple', 'quill-ink'],
  classes: ['meeple-group', 'swordman', 'wizard-face', 'master-of-arms'], origins: ['family-tree', 'vitruvian-man'], feats: ['medal', 'laurels'],
  equipment: ['knapsack', 'crossed-swords', 'toolbox', 'backpack'], spellcasting: ['spell-book', 'magic-swirl', 'pentacle'], 'magic-items': ['glowing-artifact', 'gems'],
  monsters: ['beast-eye', 'dragon-head', 'claws'], toolbox: ['toolbox', 'dungeon-gate', 'spiky-pit', 'treasure-map'], 'more-feats': ['medal', 'laurels', 'ribbon-medal'],
  'more-species': ['vitruvian-man', 'person', 'hooded-figure'], 'more-backgrounds': ['scroll-quill', 'quill-ink', 'family-tree'],
}
/** Words that mean something else on an item than on a creature ("Ioun Stone" isn't a stone golem). */
const ITEM_WORDS = { stone: 'rune-stone', ioun_stone: 'floating-crystal', heart: 'heart-necklace', eye: 'eyeball', skull: 'skull-crossed-bones', iron: 'metal-bar', bone: 'crossed-bones', hand: 'severed-hand', claw: 'claw' }

/** Weapon and armour words → icon, for drawing magic weapons and armour as what they are. */
const GEAR = new Map(
  Object.entries({
    longsword: 'broadsword', sword: 'broadsword', shortsword: 'gladius', greatsword: 'two-handed-sword', scimitar: 'crescent-blade', rapier: 'fencer',
    dagger: 'plain-dagger', sickle: 'sickle', handaxe: 'hatchet', axe: 'battle-axe', battleaxe: 'battle-axe', greataxe: 'sharp-axe', mace: 'flanged-mace',
    morningstar: 'spiked-mace', flail: 'flail', club: 'wood-club', greatclub: 'wood-club', quarterstaff: 'bo', staff: 'bo', maul: 'warhammer', warhammer: 'warhammer',
    hammer: 'warhammer', pick: 'war-pick', warpick: 'war-pick', spear: 'spears', javelin: 'thrown-spear', lance: 'spears', pike: 'pikeman', halberd: 'halberd',
    glaive: 'glaive', trident: 'trident', whip: 'whip', bow: 'bow-arrow', longbow: 'bow-arrow', shortbow: 'pocket-bow', crossbow: 'crossbow', sling: 'sling',
    dart: 'dart', blowgun: 'dart', net: 'fishing-net', arrow: 'arrow-cluster', bolt: 'crossbow', plate: 'breastplate', breastplate: 'breastplate',
    mail: 'chain-mail', shirt: 'mail-shirt', scale: 'scale-mail', leather: 'leather-armor', studded: 'leather-vest', padded: 'leather-vest', hide: 'animal-hide',
    splint: 'lamellar', ring: 'chain-mail', shield: 'round-shield', armor: 'breastplate', weapon: 'shining-sword',
  }).map(([k, v]) => [stem(k), v]),
)
const ACTIONS = {
  attack: 'crossed-swords', dash: 'sprint', disengage: 'run', dodge: 'dodging', help: 'shaking-hands', hide: 'hidden', influence: 'convince', magic: 'magic-swirl',
  ready: 'stopwatch', search: 'magnifying-glass', study: 'read', utilize: 'hand',
}
const CLASSES = {
  barbarian: 'barbarian', bard: 'lyre', cleric: 'holy-symbol', druid: 'oak-leaf', fighter: 'swordman', monk: 'monk-face', paladin: 'templar-shield',
  ranger: 'bow-arrow', rogue: 'rogue', sorcerer: 'pointy-hat', warlock: 'warlock-hood', wizard: 'wizard-face', artificer: 'gear-hammer',
}

// ---------------------------------------------------------------------------------------------------------
// Matching

const hash = (s) => {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
const choose = (list, id) => (Array.isArray(list) ? list[hash(id) % list.length] : list)

/** Icon-name words too vague to decide a picture on their own ("life-bar", "drum-kit", "card-play"). */
const WEAK = new Set('bar play kit block sheet driver shot mass next sign coat steel the of and life ball cream bed bomb lamp mug box line board point heart wing hand foot face eye force mark trace support stare cone down keeper boss cube member tape broth disk heel pass'.split(' '))
const ELEMENTS = new Set('fire flame flaming fiery burning frost ice icy cold freezing frozen snow lightning thunder storm acid poison toxic necrotic death radiant sun light holy shadow darkness'.split(' '))

export function makeMatcher(names) {
  const has = (n) => names.has(n)
  /** stem → icons whose name ends with that word (an icon's last word is what it shows), plainest first */
  const byWord = new Map()
  for (const n of names) {
    const real = n.split('-').filter((p) => !FILLER.has(p))
    for (const [i, p] of real.entries()) {
      if (i !== real.length - 1) continue
      const k = stem(p)
      if (WEAK.has(k) || k.length < 4) continue
      if (!byWord.has(k)) byWord.set(k, [])
      byWord.get(k).push({ n, extra: real.length - 1 })
    }
  }
  for (const list of byWord.values()) list.sort((a, b) => a.extra - b.extra || a.n.length - b.n.length)
  const stemmed = new Map(Object.entries(WORDS).map(([k, v]) => [k.split('_').map((w) => (w ? stem(w) : w)).join('_'), v]))

  const baseTable = (key, id) => {
    const v = stemmed.get(key)
    if (!v) return null
    const pick = choose(v, id)
    return has(pick) ? pick : null
  }
  /** An icon that is just this word ("seahorse", "goblin-head"). */
  const plain = (w) => byWord.get(w)?.find((x) => x.extra === 0)?.n ?? null
  const direct = (w) => byWord.get(w)?.[0]?.n ?? null
  const compound = [...stemmed.keys()].filter((k) => k.length >= 5 && /^[a-z]+$/.test(k)).sort((a, b) => b.length - a.length)

  /** Find an icon for a name; null if nothing in it matches. */
  const itemTable = new Map(Object.entries(ITEM_WORDS).map(([k, v]) => [k.split('_').map(stem).join('_'), v]))
  return function match(name, id, { spell = false, item = false } = {}) {
    const table = (key, i) => (item && itemTable.has(key) && has(itemTable.get(key)) ? itemTable.get(key) : baseTable(key, i))
    const clean = name.replace(/\[.*?\]/g, ' ')
    const slug = clean.toLowerCase().replace(/\(.*?\)/g, '').replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    if (has(slug)) return { icon: slug, how: 'name' }
    for (const f of FILLER) if (has(`${slug}-${f}`)) return { icon: `${slug}-${f}`, how: 'name' }
    const ws = words(clean)
    if (!ws.length) return null
    // Two-word phrases ("chain lightning", "fire shield", "wall of fire") in the table or as icons.
    for (let i = 0; i + 1 < ws.length; i++) {
      const t = table(`${ws[i]}_${ws[i + 1]}`, id)
      if (t) return { icon: t, how: 'phrase' }
      const p = `${ws[i]}-${ws[i + 1]}`
      if (has(p)) return { icon: p, how: 'phrase' }
    }
    if (spell) {
      // Spells: what they're made of first ("Wall of Fire"), then the last word ("Summon Dragon", "Arcane Eye").
      const order = [...ws.filter((w) => ELEMENTS.has(w)), ...[...ws].reverse()]
      for (const w of order) {
        const t = table(w, id) ?? plain(w)
        if (t) return { icon: t, how: 'word' }
      }
      for (const w of order) {
        const d = direct(w)
        if (d) return { icon: d, how: 'icon-word' }
      }
      return null
    }
    // Creatures, items, rules: the main noun decides ("Giant Moth" is a moth, "Fire Giant" a giant).
    const head = mainWord(clean)
    const t = table(head, id) ?? plain(head)
    if (t) return { icon: t, how: 'head' }
    const others = ws.filter((w) => w !== head && !SOFT.has(w)).reverse()
    for (const w of others) {
      const o = table(w, id) ?? plain(w)
      if (o) return { icon: o, how: 'word' }
    }
    for (const w of [head, ...others]) {
      const d = direct(w)
      if (d) return { icon: d, how: 'icon-word' }
    }
    // Run-together names: "Androsphinx", "Necrohydra", "Scorpionfolk".
    for (const w of [head, ...others]) {
      const key = compound.find((k) => k.length < w.length && (w.startsWith(k) || w.endsWith(k)))
      const c = key && table(key, id)
      if (c) return { icon: c, how: 'compound' }
    }
    return null
  }
}

// ---------------------------------------------------------------------------------------------------------
// Entries

function readJson(f) {
  return JSON.parse(fs.readFileSync(path.join(SRD, f), 'utf8'))
}
function load(kind) {
  const index = readJson('library/index.json')
  const own = kind === 'rules' ? readJson('rules.json').sections : readJson({ monsters: 'monsters.json', spells: 'spells.json', items: 'magic-items.json', conditions: 'conditions.json' }[kind])
  const extra = kind === 'conditions' ? [] : index.files[kind].flatMap((f) => readJson(`library/${f}`))
  return [...own, ...(kind === 'items' ? readJson('artifacts.json') : []), ...extra]
}

const typeOf = (t) => {
  const k = t.toLowerCase()
  return Object.keys(BY_TYPE).find((x) => k.includes(x)) ?? 'monstrosity'
}
const damageIn = (text) => {
  const m = /(\bfire|cold|lightning|thunder|acid|poison|necrotic|radiant|psychic|force) damage/i.exec(text ?? '')
  return m ? m[1].toLowerCase() : null
}
const kindOf = (k) => {
  const x = k.toLowerCase()
  return Object.keys(BY_KIND).find((n) => x.startsWith(n)) ?? 'wondrous item'
}

function main() {
  if (!SRC || !fs.existsSync(SRC)) {
    console.error('Usage: node scripts/build-ref-icons.mjs path/to/game-icons [--report]')
    process.exit(1)
  }
  const icons = loadIcons()
  const names = new Set(icons.keys())
  for (const list of [WORDS, ITEM_WORDS, BY_TYPE, BY_SCHOOL, BY_DAMAGE, BY_KIND, CONDITIONS, BY_CHAPTER, CLASSES, ACTIONS, Object.fromEntries(GEAR)])
    for (const v of Object.values(list)) for (const n of [v].flat()) if (!names.has(n)) console.warn(`No icon called ${n}`)
  const match = makeMatcher(names)
  const used = new Map()
  const pick = { monsters: {}, spells: {}, items: {}, conditions: {}, rules: {} }
  const stats = {}
  const samples = {}
  const note = (section, how, name, icon) => {
    stats[section] ??= {}
    stats[section][how] = (stats[section][how] ?? 0) + 1
    samples[`${section}:${how}`] ??= []
    samples[`${section}:${how}`].push(`${name} → ${icon}`)
  }
  const set = (section, entry, icon, how) => {
    if (!names.has(icon)) throw new Error(`${section}/${entry.id}: no icon ${icon}`)
    if (!used.has(icon)) used.set(icon, used.size)
    pick[section][entry.id] = used.get(icon)
    note(section, how, entry.name ?? entry.t, icon)
  }

  for (const m of load('monsters')) {
    const found = match(m.name, m.id)
    if (found) set('monsters', m, found.icon, found.how)
    else set('monsters', m, choose(BY_TYPE[typeOf(m.type)], m.id), 'type')
  }
  for (const s of load('spells')) {
    const found = match(s.name, s.id, { spell: true })
    if (found) set('spells', s, found.icon, found.how)
    else {
      const dmg = damageIn(s.desc)
      if (dmg) set('spells', s, choose(BY_DAMAGE[dmg], s.id), 'damage')
      else set('spells', s, choose(BY_SCHOOL[s.school.toLowerCase()] ?? BY_SCHOOL.evocation, s.id), 'school')
    }
  }
  for (const i of load('items')) {
    const kind = kindOf(i.kind)
    // A magic weapon or armour is drawn as the weapon or armour it is: "Flame Tongue (any sword)" is a sword.
    let gear = null
    if (kind === 'weapon' || kind === 'armor') {
      const kindWords = (/\((.*?)\)/.exec(i.kind)?.[1] ?? '').split(/\b(?:but|not|except)\b/)[0]
      const text = `${i.name} ${kindWords}`.replace(/[()]/g, ' ')
      const w = words(text).find((x) => GEAR.has(x))
      if (w) gear = { icon: GEAR.get(w), how: 'gear' }
    }
    const found = gear ?? match(i.name, i.id, { item: true })
    if (found) set('items', i, found.icon, found.how)
    else set('items', i, choose(BY_KIND[kind], i.id), 'kind')
  }
  for (const c of load('conditions')) set('conditions', c, CONDITIONS[c.id] ?? CONDITIONS[c.name.toLowerCase()] ?? 'knockout', 'condition')
  for (const r of load('rules')) {
    const cls = Object.keys(CLASSES).find((c) => r.t.toLowerCase().startsWith(c) || r.p?.toLowerCase().startsWith(c))
    if (r.ch === 'classes' && cls) {
      set('rules', r, CLASSES[cls], 'class')
      continue
    }
    const tag = /\[(\w+)/.exec(r.t)?.[1]?.toLowerCase()
    const bare = r.t.replace(/\s*\[.*?\]/g, '').trim().toLowerCase()
    if (tag === 'condition' && CONDITIONS[bare]) {
      set('rules', r, CONDITIONS[bare], 'tag')
      continue
    }
    if (tag === 'action' && ACTIONS[bare]) {
      set('rules', r, ACTIONS[bare], 'tag')
      continue
    }
    const found = match(r.t, r.id)
    if (found) set('rules', r, found.icon, found.how)
    else set('rules', r, choose(BY_CHAPTER[r.ch] ?? BY_CHAPTER.glossary, r.id), 'chapter')
  }

  const authors = [...new Set([...used.keys()].map((n) => icons.get(n).author))].sort()
  const list = [...used.keys()].map((n) => [n, shrinkPath(icons.get(n).d), authors.indexOf(icons.get(n).author)])
  const out = {
    about: 'Icons from game-icons.net (CC BY 3.0), made by the authors listed. Built by scripts/build-ref-icons.mjs.',
    authors: authors.map((a) => AUTHOR_NAMES[a] ?? a),
    icons: list,
    pick,
  }
  const json = JSON.stringify(out)
  fs.writeFileSync(path.join(SRD, 'icons.json'), json)
  console.log(`${used.size} icons for ${Object.values(pick).reduce((n, p) => n + Object.keys(p).length, 0)} entries, ${(json.length / 1024).toFixed(0)} KiB, by ${authors.length} authors`)
  console.log(JSON.stringify(stats))
  if (REPORT) {
    for (const [k, v] of Object.entries(samples)) {
      const step = Math.max(1, Math.floor(v.length / 25))
      console.log(`\n== ${k} (${v.length})\n${v.filter((_, i) => i % step === 0).slice(0, 25).join(' | ')}`)
    }
    const top = [...Object.values(pick).flatMap((p) => Object.values(p)).reduce((m, i) => m.set(i, (m.get(i) ?? 0) + 1), new Map())].sort((a, b) => b[1] - a[1]).slice(0, 25)
    console.log('\nMost used:', top.map(([i, n]) => `${list[i][0]}:${n}`).join(' '))
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) main()
