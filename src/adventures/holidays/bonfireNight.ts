import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Bonfire Night campaign, levels 8–9. */
export const powderPlot: Adventure = {
  id: 'powder-plot',
  holiday: 'bonfire-night',
  format: 'Campaign',
  title: 'Remember, Remember',
  tagline: 'Thirty barrels under the Moot Hall. A bonfire that walks. And four days to stop it.',
  levels: '8–9',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'In the city of Lanmouth, the fifth of November is Bonfire Night: the night, two hundred years ago, when a plot to blow up the Moot Hall was foiled, and the plotters’ straw effigies are burned on great bonfires every year. ' +
    'This year, a city watchman dragged from the river gasped one word before he died: “Again.”',
  background:
    'A secret society called the **Embers**, led by the fire-mage **Thomas Ashfall**, believe the Moot Hall council is corrupt (they are not entirely wrong) and plan to finish what the old plotters started: ' +
    'thirty barrels of alchemist’s powder under the Moot Hall, lit during the Bonfire Night council feast.\n' +
    'Ashfall has gone further than the old plotters. Using the Bonfire Night leaf of the Almanac, he has bound **fire elementals** into the straw effigies of the city’s bonfires. ' +
    'When the bonfires are lit, the effigies will walk, and march on the Moot Hall to light the powder. Ashfall himself is turning into fire: he is half **salamander** now.',
  running:
    '**The shape of it.** The dead watchman (Scene 1); the Embers’ trail (Scene 2); the effigy-makers’ yard (Scene 3); the tunnels under the Moot Hall (Scene 4); ' +
    'Bonfire Night (Scene 5); Ashfall’s last stand (Scene 6); and the fireworks (Scene 7).\n' +
    '**The clock.** Four days until Bonfire Night. Each day, the party can follow one lead. If they run out of time, the powder is in place and the effigies are ready.\n' +
    '**The council.** The council is corrupt (they have been taking bribes over the city’s grain), and the party may sympathise with the Embers’ grievance. The Embers’ violence is still the wrong answer. Let the party decide how to handle the council afterwards.\n' +
    '**Scaling.** For 3 characters, remove one fire elemental from each fight. For 5, add a magmin swarm.\n' +
    '**Level up.** The party reaches level 9 after the tunnels (if they began at 8), and level 10 at the end.\n' +
    yearNote('sewn into the chest of the great effigy that will be burned in the Market Square. Ashfall bound the elementals with it.'),
  npcs: [
    {
      key: 'ashfall',
      name: 'Thomas Ashfall',
      role: 'Leader of the Embers (villain)',
      race: 'Human',
      attitude: 'Hostile',
      location: 'tunnels',
      appearance: 'A thin man with a burn scar across his face, his hair smouldering, his eyes like coals.',
      personality: 'Passionate, intelligent, certain he is right.',
      secrets: 'His family starved when the council sold the city’s grain. He wants justice, and has confused it with burning.',
    },
    {
      key: 'kit',
      name: 'Captain Kit Hallam',
      role: 'Captain of the Watch',
      race: 'Half-Elf',
      attitude: 'Friendly',
      location: 'city',
      appearance: 'A tall woman in a watch coat, a sword at her hip, tired eyes.',
      personality: 'Honest, cynical, overworked. Suspects the council more than the Embers.',
      secrets: 'She has a list of Embers, and a spy among them: a young woman called Poppy.',
    },
    {
      key: 'poppy',
      name: 'Poppy Vane',
      role: 'An Ember (the watch’s spy)',
      race: 'Human',
      attitude: 'Friendly',
      location: 'yard',
      appearance: 'Eighteen, a cap pulled down, soot on her face.',
      personality: 'Nervous, brave, torn.',
      secrets: 'She believes in the cause but not the killing. She knows where the powder is.',
    },
    {
      key: 'mayor',
      name: 'Lord Mayor Bellamy',
      role: 'Head of the council',
      race: 'Human',
      attitude: 'Indifferent',
      location: 'hall',
      appearance: 'Fat, gold chain, a fur collar in all weathers.',
      personality: 'Pompous, greedy, a coward.',
      secrets: 'He sold the grain. There is a ledger in his desk to prove it.',
    },
  ],
  locations: [
    { key: 'city', name: 'Lanmouth', type: 'City', description: 'A big river city of timber and stone, getting ready for Bonfire Night: great bonfires being built in every square.' },
    { key: 'yard', name: 'The Effigy Yard', type: 'Workshop', parent: 'city', description: 'A big yard where the guild of effigy-makers build the straw guys for every bonfire. Something is wrong with this year’s.' },
    { key: 'tunnels', name: 'The Old Cellars', type: 'Tunnels', parent: 'city', description: 'Ancient cellars and tunnels under the city, running right under the Moot Hall.' },
    { key: 'hall', name: 'The Moot Hall', type: 'Council hall', parent: 'city', description: 'A great timber hall on the Market Square, where the council feasts every Bonfire Night.' },
  ],
  monsters: [
    { key: 'ashfall', srd: 'salamander', name: 'Thomas Ashfall' },
    { key: 'elemental', srd: 'fire-elemental', name: 'Burning Guy' },
    { key: 'ember', srd: 'cultist-fanatic', name: 'Ember Zealot' },
    { key: 'magmin', srd: 'magmin' },
    { key: 'mage', srd: 'mage', name: 'Ember Firecaller' },
    { key: 'hound', srd: 'hell-hound', name: 'Cinder Hound' },
  ],
  items: [
    leaf('Bonfire Night', 'you have Resistance to Fire damage, and once per day you can cast Pyrotechnics.'),
    { key: 'ledger', name: 'The Mayor’s Ledger', type: 'Book', rarity: 'Mundane', description: 'Proof that the Lord Mayor sold the city’s grain for profit while people starved.' },
    { key: 'necklace', name: 'Necklace of Fireballs', srd: 'necklace-of-fireballs' },
    { key: 'resistance', name: 'Potion of Resistance', srd: 'potion-of-resistance' },
  ],
  encounters: [
    {
      key: 'yard-fight',
      name: 'The Effigy Yard',
      location: 'yard',
      difficulty: 'Hard',
      monsters: [
        { m: 'ember', count: 3 },
        { m: 'hound', count: 2 },
      ],
      npcs: ['poppy'],
      setup: 'Embers are carving fire runes into the effigies when the party arrives. Cinder hounds sleep among the straw.',
      tactics: 'The zealots fight to protect the effigies; the hounds breathe fire, which they must not do near the straw (every fire risks setting off an effigy early).',
      treasure: ['resistance'],
    },
    {
      key: 'tunnel-fight',
      name: 'The Powder Cellar',
      location: 'tunnels',
      difficulty: 'Hard',
      monsters: [
        { m: 'mage', count: 1 },
        { m: 'magmin', count: 4 },
      ],
      setup: 'Thirty barrels under the Moot Hall. A firecaller guards them with magmins.',
      tactics: 'Any fire near the barrels is a disaster: each fire damage dealt in the cellar has a 1 in 6 chance of lighting a barrel (10d6 fire, 30-foot radius). The magmins love to explode.',
      treasure: ['necklace'],
    },
    {
      key: 'march',
      name: 'The Burning Guys',
      location: 'city',
      difficulty: 'Deadly',
      monsters: [
        { m: 'elemental', count: 2 },
        { m: 'ashfall', count: 1 },
        { m: 'ember', count: 2 },
      ],
      npcs: ['ashfall'],
      setup: 'The bonfires are lit. Burning effigies climb off their pyres and march on the Moot Hall. Ashfall leads them, wreathed in flame.',
      tactics: 'The elementals set everything alight; Ashfall aims for the Hall. Tearing the leaf from the great effigy (Athletics DC 17, fire damage each attempt) releases every elemental at once.',
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Plot',
      scenes: [
        {
          id: 'watchman',
          title: '“Again”',
          location: 'city',
          npcs: ['kit'],
          read: [
            'The watchman’s body lies on the quay under a sheet, river water dripping from it. Captain Kit Hallam pulls back the sheet. His hands are burned black, and there is a smell of powder on him.',
            '“He was following a group called the Embers,” she says. “He said one word before he died: again. Four days to Bonfire Night. I think someone means to finish the old plot.”',
          ],
          notes: 'Captain Hallam hires the party quietly (500 gp from the watch’s own funds; she does not trust the council). She gives them her list and tells them about her spy, Poppy.',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 14, text: 'Alchemist’s powder on his hands, and straw in his boots.' }],
          next: [{ label: 'Follow the leads', to: 'leads' }],
        },
        {
          id: 'leads',
          title: 'Four Days',
          location: 'city',
          npcs: ['kit', 'mayor'],
          read: ['Lanmouth is building its bonfires. In every square, great heaps of wood rise, and on top of each, a straw guy with a painted face. In the Market Square, the biggest bonfire of all rises beside the Moot Hall.'],
          notes:
            'Leads (one per day): the alchemists’ guild (thirty barrels sold to a false name); the effigy yard (strange runes on the guys, Poppy works there); the old cellars (Kit has a map); the Mayor (rude, defensive, hiding something: the ledger).',
          checks: [
            { skill: 'Charisma (Persuasion)', dc: 15, text: 'Get the alchemists to talk.' },
            { skill: 'Wisdom (Insight)', dc: 15, text: 'The Lord Mayor is hiding something.' },
          ],
          items: ['ledger'],
          next: [
            { label: 'The effigy yard', to: 'yard' },
            { label: 'The old cellars', to: 'tunnels' },
          ],
        },
        {
          id: 'yard',
          title: 'The Effigy Yard',
          location: 'yard',
          npcs: ['poppy'],
          encounter: 'yard-fight',
          read: ['In the effigy yard, a hundred straw guys hang from hooks like coats. Their painted faces are all the same: the Lord Mayor’s. Under their straw, something glows red, like coals.'],
          notes: 'Poppy, if she trusts the party (Persuasion DC 14, or Kit’s name), tells them about the powder under the Moot Hall and the effigies. She knows the great effigy is the key.',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 16, text: 'Fire elementals bound into the straw, by a single powerful anchor.' }],
          next: [{ label: 'The old cellars', to: 'tunnels' }],
        },
      ],
    },
    {
      title: 'Part 2: Bonfire Night',
      scenes: [
        {
          id: 'tunnels',
          title: 'Under the Moot Hall',
          location: 'tunnels',
          encounter: 'tunnel-fight',
          read: ['The old cellars run under the city like the roots of a tree. Under the Moot Hall, behind a bricked-up arch, thirty barrels are stacked to the ceiling, and a fuse runs out of sight.'],
          notes: 'Disarming the powder: Intelligence DC 15 or Sleight of Hand DC 15 per stack (three stacks). A chalked map on the wall shows the plan: the burning guys will march on the Hall at 9 o’clock.',
          next: [{ label: 'Bonfire Night', to: 'night' }],
        },
        {
          id: 'night',
          title: 'Bonfire Night',
          location: 'city',
          npcs: ['ashfall', 'kit'],
          encounter: 'march',
          read: ['Nine o’clock. The bonfires are lit across the city. And from every one, a burning figure climbs down off its pyre, and turns toward the Market Square. In front of them walks a man made of fire.'],
          notes: 'Stop the march. Ashfall can be talked down (Persuasion DC 18, with the Mayor’s ledger as proof that the party will expose the truth).',
          items: ['leaf'],
          next: [{ label: 'Ashfall', to: 'ashfall' }],
        },
        {
          id: 'ashfall',
          title: 'Embers',
          location: 'hall',
          npcs: ['ashfall', 'mayor'],
          read: ['In the ruin of the great bonfire, Thomas Ashfall kneels, his flames dying. Behind him the Lord Mayor peers out of the Moot Hall doors. “Arrest him!” he squeaks. Ashfall laughs. “Of course. Arrest me. Never him.”'],
          notes: 'The party decides: arrest Ashfall, let him go, or expose the Mayor too (the ledger). Captain Hallam will back whatever is just.',
          next: [{ label: 'The fireworks', to: 'fireworks' }],
        },
        {
          id: 'fireworks',
          title: 'Fireworks',
          location: 'city',
          npcs: ['kit', 'poppy'],
          read: ['At midnight, the fireworks go up over Lanmouth: red, gold and green, bursting over the river. Down in the Market Square, people are dancing round the ashes.'],
          notes: 'Captain Hallam pays. If the Mayor was exposed, the city holds a new election, and remembers this Bonfire Night for two hundred years. The end. The party reaches level 10.',
          next: [],
        },
      ],
    },
  ],
}

/** A spooky one-shot for level 5. */
export const pennyForTheGuy: Adventure = {
  id: 'penny-for-the-guy',
  holiday: 'bonfire-night',
  format: 'One-shot',
  title: 'Penny for the Guy',
  tagline: 'The children made a guy for the bonfire. It got up and walked away.',
  levels: '5',
  players: '3–5',
  length: '1 session (about 3 hours)',
  pitch:
    'In the village of Ashcombe, the children make a straw guy every year and wheel it round in a barrow asking for “a penny for the guy”. This year they dressed it in an old coat from the church jumble sale. ' +
    'That night, it climbed out of the barrow, and walked off toward the old powder mill.',
  background:
    'The coat belonged to **Jonas Pike**, one of the plotters of the old Powder Plot two hundred years ago, who was hanged at Ashcombe. His **ghost** was bound to the coat. ' +
    'Now, in the straw guy, he walks again, and means to finish his work: there are still barrels of ancient powder in the old powder mill, enough to blow the village off the map at the bonfire.',
  running:
    'A spooky, fun one-shot. The guy is a straw man possessed by a ghost; destroy the coat, or lay the ghost to rest by telling him his plot failed long ago (he does not know).\n' +
    '**Scaling.** For 3 characters, remove two magmins. For 5, add a specter.',
  npcs: [
    {
      key: 'tilly',
      name: 'Tilly Barrow',
      role: 'A child who made the guy',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'Ten, freckles, wellies, holding an empty wheelbarrow.',
      personality: 'Indignant, brave, wants her guy back.',
      secrets: 'She saw the guy’s face move. It said “Remember”.',
    },
    {
      key: 'pike',
      name: 'Jonas Pike',
      role: 'A ghost in a straw guy',
      race: 'Undead',
      attitude: 'Hostile',
      location: 'mill',
      appearance: 'A straw man in a long black coat and a tall hat, its painted face moving.',
      personality: 'Grim, determined, stuck two hundred years in the past.',
      secrets: 'He does not know his plot failed and that he was hanged. Shown his own grave (Persuasion DC 15), he gives up.',
    },
  ],
  locations: [
    { key: 'village', name: 'Ashcombe', type: 'Village', description: 'A small village round a green with a great bonfire ready to light.' },
    { key: 'mill', name: 'The Old Powder Mill', type: 'Ruined mill', description: 'A ruined mill by the river, closed for two hundred years, with a powder store still sealed in its cellar.' },
  ],
  monsters: [
    { key: 'guy', srd: 'ghost', name: 'The Guy' },
    { key: 'magmin', srd: 'magmin', name: 'Spark Imp' },
    { key: 'scarecrow', srd: 'awakened-shrub', name: 'Straw Helper' },
  ],
  items: [
    { key: 'sparkler', name: 'Everlasting Sparkler', type: 'Wondrous item', rarity: 'Common', description: 'A sparkler that never burns out. Sheds bright light in a 10-foot radius.' },
    { key: 'bracers', name: 'Bracers of Defense', srd: 'bracers-of-defense' },
  ],
  encounters: [
    {
      key: 'mill-fight',
      name: 'The Powder Mill',
      location: 'mill',
      difficulty: 'Hard',
      monsters: [
        { m: 'guy', count: 1 },
        { m: 'magmin', count: 3 },
        { m: 'scarecrow', count: 3 },
      ],
      npcs: ['pike'],
      setup: 'The Guy is rolling barrels out of the cellar. Spark imps dance round the mill wheel; straw helpers carry the barrels.',
      tactics: 'The Guy possesses heroes to make them carry barrels; the magmins want to explode near the powder (any fire within 10 feet of a barrel lights it: 6d6 fire, DC 15 Dexterity for half).',
      treasure: ['bracers'],
    },
  ],
  chapters: [
    {
      title: 'Bonfire Night',
      scenes: [
        {
          id: 'missing',
          title: 'Penny for the Guy',
          location: 'village',
          npcs: ['tilly'],
          read: ['A small girl in wellies stands on the village green with an empty wheelbarrow, glaring. “Somebody stole our guy,” she says. Then, quieter: “Or our guy stole itself.”'],
          notes: 'Tilly explains. The jumble-sale lady remembers the coat came from the old church vestry: it was Jonas Pike’s, the hanged plotter.',
          checks: [{ skill: 'Intelligence (History)', dc: 13, text: 'Jonas Pike, the plotter hanged here two hundred years ago. His grave is outside the churchyard wall.' }],
          next: [{ label: 'Follow the trail', to: 'trail' }],
        },
        {
          id: 'trail',
          title: 'A Trail of Straw',
          location: 'village',
          read: ['A trail of straw leads out of the village and down the river path toward the ruins of the old powder mill.'],
          notes: 'On the way, the party can visit Pike’s grave; a rubbing of the gravestone is proof that will lay him to rest.',
          next: [{ label: 'The powder mill', to: 'mill' }],
        },
        {
          id: 'mill',
          title: 'The Old Powder Mill',
          location: 'mill',
          npcs: ['pike'],
          encounter: 'mill-fight',
          read: ['The mill is lit by dancing sparks. A straw man in a long black coat and tall hat is rolling a barrel up from the cellar. Its painted face turns to you. “Remember,” it hisses.'],
          notes: 'Fight, or show him his grave. Either way, the powder must be made safe (pour water in the barrels).',
          next: [{ label: 'The bonfire', to: 'bonfire' }],
        },
        {
          id: 'bonfire',
          title: 'The Bonfire',
          location: 'village',
          npcs: ['tilly'],
          read: ['The bonfire roars on the green, and on top of it, a new guy made of straw, wearing nothing but an old sack. Tilly gives you each a sparkler.'],
          notes: 'The village gives the party a pot of pennies (50 gp) and toffee. The end.',
          items: ['sparkler'],
          next: [],
        },
      ],
    },
  ],
}
