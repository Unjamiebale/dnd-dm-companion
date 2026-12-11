import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Pancake Day campaign, levels 2–3. */
export const greatFlapjackRace: Adventure = {
  id: 'great-flapjack-race',
  holiday: 'pancake-day',
  format: 'Campaign',
  title: 'The Great Flapjack Race',
  tagline: 'Run, flip, and find out who stole all the butter.',
  levels: '2–3',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'Every Shrove Tuesday the town of Batterby holds the Great Flapjack Race: runners dash down the high street tossing pancakes in frying pans, and the winner ' +
    'gets a golden skillet and a year of free bread. This year the prize is bigger than ever, but there are no eggs, no butter, and barely any flour to be had in town, ' +
    'and the race is in two days.',
  background:
    'Shrove Tuesday is the day to use up the rich foods before the lean weeks. The Shrove Tuesday leaf of the Almanac fell into the hands of **Baroness Agatha Crumb**, ' +
    'owner of Batterby’s mill, who has always resented the feast (“Waste!”). The leaf made her greedy: she is quietly buying, stealing and hoarding every egg, ' +
    'pat of butter and sack of flour in the district so that Batterby must buy from her at ten times the price.\n' +
    'Her thugs raid the farms by night. She has also bought the eggs of a **cockatrice** farm (a foolish idea) to replace the hens’ eggs she has cornered, and the ' +
    'cockatrices have hatched and escaped. Her vault under the mill is crammed with food, guarded by a **mimic** she bought as a strongbox.',
  running:
    '**The shape of it.** Arrive and learn of the shortage (Scene 1); the farms and the cockatrices (Scenes 2–3); the mill and its secrets (Scenes 4–5); ' +
    'the race itself, which Crumb’s thugs will try to sabotage (Scene 6); and the feast (Scene 7).\n' +
    '**The race.** Each runner makes three checks (Athletics or Acrobatics to run, Dexterity to toss the pancake, DC 12, 13 and 14). Sabotage adds hazards. ' +
    'A character who wins gets the golden skillet; the town cheers whatever happens, as long as there are pancakes.\n' +
    '**Scaling.** For 3 characters use one fewer thug or cockatrice in each fight. For 5, add one.\n' +
    '**Level up.** The party reaches level 3 after the mill (if they began at 2), and level 4 at the end.\n' +
    yearNote('locked in Baroness Crumb’s strongbox, which is the mimic.'),
  npcs: [
    {
      key: 'nell',
      name: 'Nell Griddle',
      role: 'Race organiser and cook',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'street',
      appearance: 'Small and fierce, a frying pan on her belt like a sword, a rolling pin in her hand.',
      personality: 'Lives for the race. Talks very fast. Treats the party like new runners.',
      secrets: 'She has been told by Crumb that the race should be cancelled. She will pay 25 gp each to find out where the food went.',
    },
    {
      key: 'crumb',
      name: 'Baroness Agatha Crumb',
      role: 'Owner of the mill (villain)',
      race: 'Human',
      attitude: 'Hostile',
      location: 'mill',
      appearance: 'Tall and thin as a breadstick, black silk, a pince-nez on a chain, a ledger always in her hand.',
      personality: 'Polite, cold, contemptuous of “frivolity”. Says “waste” as if it were a curse.',
      secrets: 'The leaf, in her strongbox, has made her mean far beyond her nature. If it is taken from her, she slowly softens, and may even run the race next year.',
    },
    {
      key: 'farmer',
      name: 'Farmer Joss Hedley',
      role: 'Egg farmer',
      race: 'Human',
      attitude: 'Friendly',
      location: 'farm',
      appearance: 'Huge, red-faced, in an egg-stained smock, with two very small chickens in his arms.',
      personality: 'Furious and slow to trust strangers, but a good man.',
      secrets: 'Masked men took his hens two nights ago. He found a sack stamped CRUMB’S MILL by the gate.',
    },
    {
      key: 'brack',
      name: 'Brack',
      role: 'Leader of Crumb’s thugs',
      race: 'Half-Orc',
      attitude: 'Hostile',
      location: 'mill',
      appearance: 'Broad, scarred, flour all over his black coat.',
      personality: 'Tired of the job. Can be bribed (25 gp) or scared (DC 14 Intimidation) into talking.',
      secrets: 'He knows about the vault, the cockatrice eggs and the plan to sabotage the race by greasing the hill.',
    },
  ],
  locations: [
    { key: 'town', name: 'Batterby', type: 'Market town', description: 'A steep high street of bakeries and tearooms, with a church at the bottom and the mill at the top.' },
    { key: 'street', name: 'Batterby High Street', type: 'Street', parent: 'town', description: 'The race course: a quarter mile of steep cobbles from the mill to the church door.' },
    { key: 'farm', name: 'Hedley Farm', type: 'Farm', parent: 'town', description: 'Empty henhouses, a broken fence, and something scratching in the barn.' },
    { key: 'mill', name: 'Crumb’s Mill', type: 'Mill', parent: 'town', description: 'A tall brick mill on the hilltop with a great waterwheel, locked gates and thugs in floury coats.' },
    { key: 'vault', name: 'The Mill Vault', type: 'Cellar', parent: 'mill', description: 'A long cellar stacked to the roof with flour sacks, butter crocks and crates of eggs, all of it guarded.' },
  ],
  monsters: [
    { key: 'cockatrice', srd: 'cockatrice' },
    { key: 'thug', srd: 'tough', name: 'Mill Thug' },
    { key: 'brack', srd: 'bandit-captain', name: 'Brack' },
    { key: 'box', srd: 'mimic', name: 'The Baroness’s Strongbox' },
    { key: 'rats', srd: 'swarm-of-rats' },
  ],
  items: [
    leaf('Shrove Tuesday', 'once per day, you can turn one meal’s worth of plain food into a feast for up to ten people.'),
    { key: 'skillet', name: 'The Golden Skillet', type: 'Trophy', rarity: 'Common', description: 'A gilded frying pan. Anything cooked in it is perfectly done. It works as a club that deals 1d6 bludgeoning damage, and a satisfying noise.' },
    { key: 'ledger', name: 'Crumb’s Ledger', type: 'Book', rarity: 'Mundane', description: 'Every egg, sack and crock she has hoarded, and what she paid the thugs to steal them.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'barn',
      name: 'Something in the Barn',
      location: 'farm',
      difficulty: 'Medium',
      monsters: [{ m: 'cockatrice', count: 3 }],
      setup: 'Three cockatrices, newly hatched and very cross, have taken over Hedley’s barn. Stone mice litter the floor.',
      tactics: 'They peck at whoever is nearest. A Petrified character turns back to flesh after 24 hours (or sooner with magic).',
    },
    {
      key: 'gates',
      name: 'The Mill Gates',
      location: 'mill',
      difficulty: 'Medium',
      monsters: [
        { m: 'thug', count: 2 },
        { m: 'brack', count: 1 },
      ],
      npcs: ['brack'],
      setup: 'Brack and two thugs guard the gates by lantern light, playing cards on a flour sack.',
      tactics: 'They fight to scare, not kill. Brack surrenders when bloodied.',
    },
    {
      key: 'vault-fight',
      name: 'The Vault',
      location: 'vault',
      difficulty: 'Hard',
      monsters: [
        { m: 'box', count: 1 },
        { m: 'rats', count: 1 },
      ],
      setup: 'The strongbox sits at the end of the vault on a plinth. The rats are fat on stolen flour.',
      tactics: 'The rats swarm first. The strongbox waits until someone tries to open it.',
      treasure: ['ledger', 'healing'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Shortage',
      scenes: [
        {
          id: 'arrive',
          title: 'No Eggs in Batterby',
          location: 'street',
          npcs: ['nell'],
          read: [
            'Batterby smells of nothing. That is the strange thing. A town of bakeries, two days before Pancake Day, and the ovens are cold. A sign in a tearoom window reads: NO EGGS. NO BUTTER. NO SORRY.',
            'A small woman with a frying pan on her belt marches up to you. “You lot look like runners. You’re entered. Now, how are you at finding butter?”',
          ],
          notes: 'Nell explains the race and the shortage. Crumb’s mill is the only place with flour left, at ten times the price. Farmers say they have been robbed.',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 12, text: 'The tearoom owner admits Crumb bought her whole stock of butter at night, with thugs.' }],
          next: [
            { label: 'Visit the farm', to: 'farm' },
            { label: 'Go up to the mill', to: 'mill' },
          ],
        },
        {
          id: 'farm',
          title: 'Hedley Farm',
          location: 'farm',
          npcs: ['farmer'],
          encounter: 'barn',
          read: ['Hedley Farm is silent. The henhouses stand open and empty. From the barn comes a strange sound: scratching, and something like a rooster crowing backwards.'],
          notes: 'After the barn fight, Farmer Hedley shows them the CRUMB’S MILL sack. The cockatrice eggshells in the barn are stamped with a merchant’s mark: sold to the mill.',
          checks: [{ skill: 'Intelligence (Nature)', dc: 12, text: 'Cockatrices. Their eggs are sometimes sold as “golden eggs” by crooks.' }],
          next: [{ label: 'Go up to the mill', to: 'mill' }],
        },
      ],
    },
    {
      title: 'Part 2: The Mill',
      scenes: [
        {
          id: 'mill',
          title: 'Crumb’s Mill',
          location: 'mill',
          npcs: ['crumb', 'brack'],
          encounter: 'gates',
          read: ['The mill stands on the hilltop, its great wheel turning slowly. Its gates are locked, and floury men with clubs lean on them. Behind a lit window, a tall thin woman is writing in a ledger.'],
          notes:
            'The party can ask nicely (Crumb refuses them: “Frivolity is waste”), sneak in (Stealth DC 13), or fight at the gates. Brack, captured or bribed, tells them about the vault and the plan to grease the race hill.',
          checks: [{ skill: 'Dexterity (Stealth)', dc: 13, text: 'Slip past the gates by the waterwheel.' }],
          next: [{ label: 'Down into the vault', to: 'vault' }],
        },
        {
          id: 'vault',
          title: 'The Vault',
          location: 'vault',
          encounter: 'vault-fight',
          read: ['The cellar goes on and on: sacks to the ceiling, crocks of butter in rows, crates of eggs packed in straw. At the far end, on a stone plinth, sits a heavy iron strongbox with a gold lock.'],
          notes: 'The strongbox is a mimic. Inside its “lid” when defeated: the leaf, Crumb’s deeds, and 120 gp. With the ledger, Nell and the town can reclaim everything. Crumb, confronted with the leaf gone, sits down and cries, and is never quite so mean again.',
          items: ['leaf'],
          next: [{ label: 'Race day', to: 'race' }],
        },
        {
          id: 'race',
          title: 'The Great Flapjack Race',
          location: 'street',
          npcs: ['nell'],
          read: ['The bell rings. Forty runners in aprons hurtle down Batterby High Street, frying pans held high, pancakes leaping into the air. The crowd roars.'],
          notes:
            'Run the race (see How to run it). If the party did not stop the grease plan, the steepest stretch is slick: DC 14 Acrobatics or fall Prone and drop your pancake. Any remaining thugs try to trip leaders.\n' +
            'The winner gets the Golden Skillet.',
          checks: [
            { skill: 'Strength (Athletics)', dc: 12, text: 'Sprint down the hill.' },
            { skill: 'Dexterity (Acrobatics)', dc: 13, text: 'Toss the pancake and catch it, running.' },
          ],
          items: ['skillet'],
          next: [{ label: 'The feast', to: 'feast' }],
        },
        {
          id: 'feast',
          title: 'Pancakes for Everyone',
          location: 'town',
          npcs: ['nell', 'farmer'],
          read: ['By evening, every oven in Batterby is lit, and the smell of butter and lemon fills the street. Nell piles pancakes on your plates until you beg for mercy.'],
          notes: 'Nell pays the reward. The end. The party reaches level 4.',
          next: [],
        },
      ],
    },
  ],
}

/** A silly one-shot for level 1, good for young players. */
export const flip: Adventure = {
  id: 'flip',
  holiday: 'pancake-day',
  format: 'One-shot',
  title: 'Flip!',
  tagline: 'A magic frying pan, a kitchen full of batter, and one very big pancake.',
  levels: '1',
  players: '2–5',
  length: '1 short session (about 2–3 hours)',
  pitch:
    'Granny Maple’s Pancake House is the best in the village, and on Pancake Day she always needs helpers. You are this year’s helpers. ' +
    'But Granny has bought a new frying pan from a travelling pedlar, and when she flipped the first pancake this morning, it did not come down.',
  background:
    'The pedlar’s pan is a wizard’s lost enchanted skillet that brings food to life. The batter is now crawling around the kitchen as blobs, and the first pancake, ' +
    'flipped too high, landed in the attic, soaked up all the magic, and grew into **the Great Golden Pancake**: a huge, buttery, smothering pancake that wants to be eaten by nobody.',
  running:
    'A short, silly adventure for new or young players. Nobody needs to die: knocked-out characters wake up covered in syrup. Lemon juice and sugar hurt batter creatures (1d4 extra damage).\n' +
    '**Scaling.** For 2 players, use two Batter Blobs in each fight and give the Great Golden Pancake half its hit points.',
  npcs: [
    {
      key: 'maple',
      name: 'Granny Maple',
      role: 'Owner of the Pancake House',
      race: 'Gnome',
      attitude: 'Friendly',
      location: 'house',
      appearance: 'Tiny, round glasses, an apron covered in jam, and a wooden spoon she uses to point at things.',
      personality: 'Kind, chatty, unflappable. Calls everyone “my little crumpets”.',
      secrets: 'She will give each helper a jar of her famous lemon curd (acts as a Potion of Healing if eaten) and a free pancake every Tuesday forever.',
    },
  ],
  locations: [
    { key: 'house', name: 'Granny Maple’s Pancake House', type: 'Café', description: 'A crooked little café with checked tablecloths, a huge stove, and stairs up to a dusty attic.' },
    { key: 'kitchen', name: 'The Kitchen', type: 'Room', parent: 'house', description: 'Pots, pans, flour everywhere, and batter dripping off the ceiling.' },
    { key: 'attic', name: 'The Attic', type: 'Room', parent: 'house', description: 'Low beams, old trunks, and something huge, golden and steaming.' },
  ],
  monsters: [
    { key: 'blob', srd: 'gray-ooze', name: 'Batter Blob', notes: 'Uses Gray Ooze statistics, but instead of corroding metal it makes things sticky: a hit creature’s speed is halved until it washes.' },
    { key: 'pancake', srd: 'animated-rug-of-smothering', name: 'The Great Golden Pancake', notes: 'Uses Rug of Smothering statistics. Lemon juice deals it 1d6 extra damage.' },
  ],
  items: [
    { key: 'pan', name: 'The Lively Skillet', type: 'Wondrous item', rarity: 'Uncommon', description: 'Once a day, a pancake flipped in this pan becomes a friendly little pancake creature for 1 hour. It can fetch small things and is very cheerful.' },
    { key: 'curd', name: 'Potion of Healing (Lemon Curd)', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'kitchen-fight',
      name: 'Batter Everywhere',
      location: 'kitchen',
      difficulty: 'Easy',
      monsters: [{ m: 'blob', count: 3 }],
      setup: 'Three blobs of batter slither across the kitchen floor, gobbling up spoons.',
      tactics: 'They wobble toward whoever is nearest. Sugar thrown on them makes them stop for a turn.',
    },
    {
      key: 'attic-fight',
      name: 'The Great Golden Pancake',
      location: 'attic',
      difficulty: 'Hard',
      monsters: [{ m: 'pancake', count: 1 }],
      setup: 'The pancake hangs from the rafters like a golden blanket, dripping butter.',
      tactics: 'It drops on the biggest hero and wraps them up. Lemon juice hurts it.',
      treasure: ['pan', 'curd'],
    },
  ],
  chapters: [
    {
      title: 'Pancake Day',
      scenes: [
        {
          id: 'morning',
          title: 'Good Morning, Helpers',
          location: 'house',
          npcs: ['maple'],
          read: ['Granny Maple meets you at the door with a wooden spoon. “There you are, my little crumpets! Now, don’t be alarmed, but my kitchen is alive.” Behind her, something goes splat.'],
          notes: 'Granny explains the pan. She gives each helper a lemon and a bag of sugar “just in case”.',
          next: [{ label: 'Into the kitchen', to: 'kitchen' }],
        },
        {
          id: 'kitchen',
          title: 'The Kitchen',
          location: 'kitchen',
          encounter: 'kitchen-fight',
          read: ['Batter drips from the ceiling. Three wobbly blobs are eating the spoons. A trail of golden butter leads up the stairs.'],
          notes: 'After the fight, the party finds the pan on the stove, still glowing. Picking it up (DC 10 Wisdom save) makes the holder hear a happy little voice: “Flip me!”',
          next: [{ label: 'Up to the attic', to: 'attic' }],
        },
        {
          id: 'attic',
          title: 'The Attic',
          location: 'attic',
          encounter: 'attic-fight',
          read: ['The attic is warm and smells of butter. Hanging from the rafters is the biggest pancake you have ever seen, golden and steaming, and it is looking at you.'],
          notes: 'Win the fight, or calm it: flipping it with the magic pan (DC 13 Strength) turns it back into a normal (enormous) pancake.',
          next: [{ label: 'The feast', to: 'feast' }],
        },
        {
          id: 'feast',
          title: 'The Biggest Pancake in the World',
          location: 'house',
          npcs: ['maple'],
          read: ['That afternoon the whole village sits down to share the biggest pancake in the world, with lemon and sugar. Granny Maple makes a speech and cries a bit.'],
          notes: 'Granny gives the helpers the lively skillet. The end.',
          next: [],
        },
      ],
    },
  ],
}
