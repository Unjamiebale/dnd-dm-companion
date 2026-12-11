import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Easter campaign, levels 4–5. */
export const eggOfDawn: Adventure = {
  id: 'egg-of-dawn',
  holiday: 'easter',
  format: 'Campaign',
  title: 'The Egg of Dawn',
  tagline: 'Spring is late. Someone has stolen it.',
  levels: '4–5',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'It is Easter week and snow is still falling. The lambs are dying in the fields, the blossom has not come, and the rivers are still frozen. In the village of Highcombe ' +
    'they whisper that the Moon Hare has not laid the Egg of Dawn this year, and without it, spring will never come. The village elder has a different theory. Someone has stolen it.',
  background:
    'Each spring the **Moon Hare**, a great silver hare spirit, lays the Egg of Dawn on the top of Highcombe Tor, and as it hatches, spring spreads across the land. ' +
    'This year the Easter leaf of the Almanac fell onto the Tor, and the Hollow King’s grey magic crept in with it. The leaf drew a hungry winter spirit, **Old Rime**, ' +
    'a **winter wolf** who rules a pack of worgs and wants winter to last for ever.\n' +
    'Rime stole the Egg and carried it to his ice cave in the Fells, guarded by his pack and by ice mephits. The Moon Hare is hurt and hiding. ' +
    'If the Egg is not back on the Tor by Easter Sunday dawn, it goes cold, and spring is lost for a year.',
  running:
    '**The shape of it.** The frozen village (Scene 1); finding the Moon Hare (Scene 2); the egg trail through the snow (Scene 3); the frozen river and the pack (Scene 4); ' +
    'Old Rime’s ice cave (Scenes 5–6); and the race to the Tor by dawn (Scene 7).\n' +
    '**The clock.** The party has three days before Easter Sunday dawn. Each long rest uses a day. Make them feel it.\n' +
    '**Cold.** Out on the Fells, each character without warm clothes makes a DC 10 Constitution save at each long rest or gains a level of Exhaustion.\n' +
    '**Scaling.** For 3 characters, remove one worg from each fight. For 5, add a winter wolf to the ice cave.\n' +
    '**Level up.** The party reaches level 5 after the ice cave (if they began at 4), and level 6 at the end.\n' +
    yearNote('frozen into the ice around the Egg in Old Rime’s cave. It is what drew him, and it comes free when the Egg does.'),
  npcs: [
    {
      key: 'martha',
      name: 'Elder Martha Combe',
      role: 'The village elder',
      race: 'Human',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'Eighty, tiny, wrapped in six shawls, with sharp black eyes.',
      personality: 'Practical, stubborn, believes in the old ways without being soft about them.',
      secrets: 'She has seen wolf tracks on the Tor, bigger than any wolf’s, and frost on stones that should be warm.',
    },
    {
      key: 'hare',
      name: 'The Moon Hare',
      role: 'A spirit of spring',
      race: 'Fey',
      attitude: 'Friendly',
      location: 'tor',
      appearance: 'A silver hare the size of a deer, with eyes like moons and a wounded leg.',
      personality: 'Gentle, ancient, speaks in a voice like wind in grass.',
      secrets: 'She can bless the party: each gets Resistance to Cold damage until Easter Sunday.',
    },
    {
      key: 'rime',
      name: 'Old Rime',
      role: 'A winter wolf (villain)',
      race: 'Winter wolf',
      attitude: 'Hostile',
      location: 'cave',
      appearance: 'A huge white wolf with icicles in his fur and breath like a blizzard.',
      personality: 'Proud, ancient, bitter. Speaks slowly, loves the silence of snow.',
      secrets: 'He is old and tired. If the party offers him a deal (the high Fells stay wintry always, and nobody hunts there), he might let the Egg go (Persuasion DC 17).',
    },
    {
      key: 'shepherd',
      name: 'Jory Penn',
      role: 'A young shepherd',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'Sixteen, wrapped in fleece, a crook and a lamb in his coat.',
      personality: 'Earnest and brave. Knows the Fells.',
      secrets: 'He saw the wolves carry something glowing up toward the Fells.',
    },
  ],
  locations: [
    { key: 'village', name: 'Highcombe', type: 'Hill village', description: 'A grey stone village under a high tor, its fields white with snow that should have melted weeks ago.' },
    { key: 'tor', name: 'Highcombe Tor', type: 'Hilltop', parent: 'village', description: 'A crown of granite rocks on the hilltop, with a hollow in the middle where the Egg of Dawn is laid each year.' },
    { key: 'fells', name: 'The High Fells', type: 'Moorland', description: 'Bleak, windswept hills above the snowline, cut by frozen streams.' },
    { key: 'river', name: 'The Frozen Tumble', type: 'River', parent: 'fells', description: 'A river frozen in mid-flow, its waterfalls hanging like glass.' },
    { key: 'cave', name: 'Rime’s Hollow', type: 'Ice cave', parent: 'fells', description: 'A cave of blue ice under a glacier, glittering, freezing, and silent.' },
  ],
  monsters: [
    { key: 'worg', srd: 'worg', name: 'Rime’s Pack Wolf' },
    { key: 'rime', srd: 'winter-wolf', name: 'Old Rime' },
    { key: 'mephit', srd: 'ice-mephit' },
    { key: 'wolf', srd: 'dire-wolf' },
    { key: 'polar', srd: 'polar-bear', name: 'Snow Bear' },
  ],
  items: [
    leaf('Eastertide', 'once per day, you can touch a dying plant or a creature at 0 hit points and give it 1 hit point and a spark of spring.'),
    { key: 'egg', name: 'The Egg of Dawn', type: 'Wondrous item', rarity: 'Legendary', description: 'A golden egg as big as a child, warm as sunlight. It must be laid on Highcombe Tor by Easter Sunday dawn.' },
    { key: 'boots', name: 'Boots of the Winterlands', srd: 'boots-of-the-winterlands' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'tor-fight',
      name: 'Wolves on the Tor',
      location: 'tor',
      difficulty: 'Medium',
      monsters: [{ m: 'worg', count: 3 }],
      npcs: ['hare'],
      setup: 'Three of Rime’s pack circle the rocks where the Moon Hare lies hidden.',
      tactics: 'They try to drag the Hare out. They flee when two are down.',
    },
    {
      key: 'river-fight',
      name: 'The Frozen Tumble',
      location: 'river',
      difficulty: 'Hard',
      monsters: [
        { m: 'wolf', count: 2 },
        { m: 'polar', count: 1 },
      ],
      setup: 'The only crossing is over the frozen waterfall. A snow bear dens beneath it; two dire wolves wait on the far side.',
      tactics: 'The wolves wait until the party is on the ice. A heavy fall (Strength check 15 or a thunder spell) cracks the ice: DC 13 Dexterity save or fall into freezing water.',
      treasure: ['healing'],
    },
    {
      key: 'cave-fight',
      name: 'Rime’s Hollow',
      location: 'cave',
      difficulty: 'Deadly',
      monsters: [
        { m: 'rime', count: 1 },
        { m: 'mephit', count: 3 },
        { m: 'worg', count: 2 },
      ],
      npcs: ['rime'],
      setup: 'The Egg of Dawn lies frozen in a pillar of ice at the back of the cave. Old Rime lies before it. Mephits flit in the icicles above.',
      tactics: 'The mephits blind and harass; the worgs flank; Rime breathes on the biggest group. Fire melts the Egg free (30 fire damage, or 3 rounds of torch-work).',
      treasure: ['egg', 'boots'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Endless Winter',
      scenes: [
        {
          id: 'village',
          title: 'Snow at Easter',
          location: 'village',
          npcs: ['martha', 'shepherd'],
          read: [
            'Snow lies thick on Highcombe’s roofs. In the churchyard, the daffodils are frozen in bud, and in the fields, shepherds dig sheep out of drifts. It is Easter week. It should be spring.',
            'Elder Martha Combe meets you at the well, a hot brick wrapped in her shawl. “The Moon Hare hasn’t laid her Egg,” she says. “Or she has, and somebody’s taken it.”',
          ],
          notes: 'Martha tells the legend, and offers 40 gp each and the village’s thanks. Jory saw wolves carrying something glowing toward the Fells, and the Hare’s silver tracks up on the Tor.',
          checks: [{ skill: 'Intelligence (Nature)', dc: 13, text: 'This cold is not natural; it centres on the Tor.' }],
          next: [{ label: 'Climb the Tor', to: 'tor' }],
        },
        {
          id: 'tor',
          title: 'The Moon Hare',
          location: 'tor',
          npcs: ['hare'],
          encounter: 'tor-fight',
          read: ['The Tor is a ring of frosted granite against the grey sky. In its hollow, the snow is spattered silver, and a great hare lies among the rocks, hurt, ringed by wolves.'],
          notes: 'Saved, the Moon Hare tells the party about Old Rime and the Egg, blesses them (see her secrets) and tells them the deadline: Easter Sunday dawn.',
          next: [{ label: 'Follow the trail', to: 'trail' }],
        },
        {
          id: 'trail',
          title: 'Into the Fells',
          location: 'fells',
          npcs: ['shepherd'],
          read: ['The Fells are white and silent. The wind cuts through every coat. Far ahead, a golden glow is fading over the next ridge.'],
          notes: 'Navigation: Survival DC 13 (Jory gives Advantage). Failure costs half a day. At night, wolves howl all round the camp.',
          checks: [{ skill: 'Wisdom (Survival)', dc: 13, text: 'Follow the pack’s trail across the Fells.' }],
          next: [{ label: 'The frozen river', to: 'river' }],
        },
      ],
    },
    {
      title: 'Part 2: Rime’s Hollow',
      scenes: [
        {
          id: 'river',
          title: 'The Frozen Tumble',
          location: 'river',
          encounter: 'river-fight',
          read: ['A river frozen mid-fall hangs down a cliff like a curtain of glass. The only way across the gorge is over the ice at its top.'],
          notes: 'Past the river, the ice cave is visible: a blue gleam under the glacier.',
          next: [{ label: 'Rime’s Hollow', to: 'cave' }],
        },
        {
          id: 'cave',
          title: 'Rime’s Hollow',
          location: 'cave',
          npcs: ['rime'],
          encounter: 'cave-fight',
          read: ['The cave glitters blue in every direction. Deep inside, a pillar of ice holds something golden, and before it lies a white wolf the size of a horse. He lifts his head. “Spring,” he says, “is overrated.”'],
          notes: 'Fight Rime, or bargain (see his secrets). The leaf is frozen into the ice with the Egg.',
          items: ['leaf'],
          next: [{ label: 'Race for the Tor', to: 'dawn' }],
        },
        {
          id: 'dawn',
          title: 'Easter Dawn',
          location: 'tor',
          npcs: ['hare', 'martha'],
          read: ['You reach the Tor in the last grey hour before dawn, the Egg heavy and warm in your arms. The Moon Hare is waiting. As you lay the Egg in the hollow, the sun comes up over the hills, and the Egg cracks.'],
          notes:
            'Light pours out of it. The snow melts in a great wave across the land; the daffodils open; the lambs bleat. If the party is late, the Egg is cold, and spring comes a month later, weak and sad.\n' +
            'The village feasts. The end. The party reaches level 6.',
          next: [],
        },
      ],
    },
  ],
}

/** A cheerful one-shot for level 2. */
export const greatEggHunt: Adventure = {
  id: 'great-egg-hunt',
  holiday: 'easter',
  format: 'One-shot',
  title: 'The Great Egg Hunt',
  tagline: 'A wizard’s garden, a hundred hidden eggs, and some very competitive rivals.',
  levels: '2',
  players: '2–5',
  length: '1 session (about 3 hours)',
  pitch:
    'Every Easter the wizard Prunella Thistlewood opens her magical garden for the Great Egg Hunt. A hundred painted eggs are hidden among the hedges, ' +
    'and the team who finds the golden one wins a wish (a small one). This year the hunt is open to adventurers. So are the Bramblebacks, the meanest team in the county.',
  background:
    'Prunella’s garden is enchanted: the topiary moves, the hedges shift, and the flowers have opinions. The **Brambleback Gang** (a family of bandits) mean to win by cheating: ' +
    'they have stolen a map of the hiding places and brought along a trained giant weasel to sniff out eggs.\n' +
    'The golden egg has been hidden in the maze, guarded by Prunella’s pet **cockatrice**, Sweetpea (whose gaze she has charmed to only make people sleepy, not stone).',
  running:
    'A cheerful competitive one-shot. Track eggs found: each scene has eggs to find with checks. The team with the most eggs plus the golden egg wins. ' +
    'The Bramblebacks are rivals, not murderers: they use tricks, not swords, unless the party starts it.\n' +
    '**Scaling.** For 2 players, use two Bramblebacks. For 5, add the weasel’s sibling.',
  npcs: [
    {
      key: 'prunella',
      name: 'Prunella Thistlewood',
      role: 'A wizard and host',
      race: 'Gnome',
      attitude: 'Friendly',
      location: 'garden',
      appearance: 'Very small, very old, a hat covered in real flowers, and a watering can she uses as a wand.',
      personality: 'Mischievous, delighted by cleverness, hates cheats.',
      secrets: 'She knows the Bramblebacks have her map. She wants to see if anyone stops them honestly.',
    },
    {
      key: 'ma',
      name: 'Ma Brambleback',
      role: 'Leader of the rival team',
      race: 'Half-Orc',
      attitude: 'Hostile',
      location: 'garden',
      appearance: 'Huge, cheerful, a basket the size of a barrel, and three sons in matching jumpers.',
      personality: 'Loud, cheating, oddly likeable.',
      secrets: 'She wants the wish to fix her son’s broken leg. Find out (Insight DC 13) and the party might help instead.',
    },
  ],
  locations: [
    { key: 'garden', name: 'Thistlewood Garden', type: 'Magical garden', description: 'Hedges, topiary animals, a lake, a glasshouse and a great maze, all of it slightly alive.' },
    { key: 'maze', name: 'The Maze', type: 'Hedge maze', parent: 'garden', description: 'A hedge maze whose walls shuffle every few minutes, with a fountain in the middle.' },
  ],
  monsters: [
    { key: 'bandit', srd: 'bandit', name: 'Brambleback Boy' },
    { key: 'weasel', srd: 'giant-weasel', name: 'Snuffles the Weasel' },
    { key: 'sweetpea', srd: 'cockatrice', name: 'Sweetpea', notes: 'Uses Cockatrice statistics, but its petrifying bite only puts a creature to sleep for 1 minute instead.' },
    { key: 'topiary', srd: 'awakened-shrub', name: 'Topiary Rabbit' },
  ],
  items: [
    { key: 'golden', name: 'The Golden Egg', type: 'Wondrous item', rarity: 'Rare', description: 'Crack it to cast a small wish: Prunella will grant any harmless favour, or 100 gp.' },
    { key: 'feather', name: 'Feather Token', srd: 'feather-token' },
  ],
  encounters: [
    {
      key: 'topiary-fight',
      name: 'The Topiary Rabbits',
      location: 'garden',
      difficulty: 'Easy',
      monsters: [{ m: 'topiary', count: 4 }],
      setup: 'Four hedge-rabbits guard a cluster of eggs on the lawn and take a dim view of trampling.',
      tactics: 'They thump and bounce. Watering them makes them happy and still.',
    },
    {
      key: 'rivals',
      name: 'The Bramblebacks',
      location: 'garden',
      difficulty: 'Medium',
      monsters: [
        { m: 'bandit', count: 3 },
        { m: 'weasel', count: 1 },
      ],
      npcs: ['ma'],
      setup: 'The Bramblebacks catch up with the party at the glasshouse, and try to grab their basket.',
      tactics: 'They try to steal eggs, not kill: a hit can snatch an egg instead of dealing damage.',
    },
    {
      key: 'maze-fight',
      name: 'Sweetpea',
      location: 'maze',
      difficulty: 'Medium',
      monsters: [{ m: 'sweetpea', count: 1 }],
      setup: 'Sweetpea sits on the golden egg at the fountain, fluffed up and cross.',
      tactics: 'It pecks anyone who comes close. A worm, a seed or a kind word (Animal Handling DC 13) shifts it off the egg.',
      treasure: ['golden', 'feather'],
    },
  ],
  chapters: [
    {
      title: 'The Hunt',
      scenes: [
        {
          id: 'start',
          title: 'Ready, Steady, Hunt!',
          location: 'garden',
          npcs: ['prunella', 'ma'],
          read: ['Prunella Thistlewood stands on an upturned flowerpot and raises her watering can. “A hundred eggs! One golden! No cheating!” She glares at a very large woman in a jumper, who waves. “Ready, steady, HUNT!”'],
          notes: 'Each scene gives chances to find eggs (Perception or Investigation DC 12; each success finds 1d4 eggs).',
          checks: [{ skill: 'Wisdom (Perception)', dc: 12, text: 'Spot hidden eggs (1d4 per success).' }],
          next: [{ label: 'The lawn', to: 'lawn' }],
        },
        {
          id: 'lawn',
          title: 'The Lawn',
          location: 'garden',
          encounter: 'topiary-fight',
          read: ['A big lawn ringed with topiary animals. In the middle, a cluster of painted eggs. The hedge-rabbits turn their leafy heads toward you.'],
          notes: 'After the rabbits, the party spots the Bramblebacks reading a map and finding eggs suspiciously fast.',
          next: [{ label: 'The glasshouse', to: 'glasshouse' }],
        },
        {
          id: 'glasshouse',
          title: 'The Glasshouse',
          location: 'garden',
          npcs: ['ma'],
          encounter: 'rivals',
          read: ['The glasshouse is steamy and full of giant flowers. Behind a banana plant, the Bramblebacks are waiting, with their weasel.'],
          notes: 'Win the scuffle, or talk: if the party learns why Ma wants the wish, they can team up. Taking the map gives Advantage on finding the golden egg.',
          checks: [{ skill: 'Wisdom (Insight)', dc: 13, text: 'Ma wants the wish for her son’s broken leg.' }],
          next: [{ label: 'The maze', to: 'maze' }],
        },
        {
          id: 'maze',
          title: 'The Maze',
          location: 'maze',
          encounter: 'maze-fight',
          read: ['The maze shuffles as you walk. Somewhere in the middle, a fountain tinkles, and something squawks.'],
          notes: 'Finding the centre: three successes (Survival, Investigation, Athletics to climb over a hedge, all DC 13) before three failures.',
          next: [{ label: 'The prize', to: 'prize' }],
        },
        {
          id: 'prize',
          title: 'The Golden Egg',
          location: 'garden',
          npcs: ['prunella', 'ma'],
          read: ['Prunella counts the baskets twice, very carefully, and declares the winner.'],
          notes: 'If the party shares the wish with Ma (for her son), Prunella is delighted and gives them a second prize: the feather token. The end.',
          next: [],
        },
      ],
    },
  ],
}
