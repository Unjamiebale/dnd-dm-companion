import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Spring Bank Holiday campaign, level 6. */
export const greatCheeseChase: Adventure = {
  id: 'great-cheese-chase',
  holiday: 'spring-bank',
  format: 'Campaign',
  title: 'The Great Cheese Chase',
  tagline: 'It rolled down the hill. And kept rolling. For forty miles.',
  levels: '6',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'Every Spring Bank Holiday, the people of Coombe Prior throw themselves down Cooper’s Tump after a wheel of cheese, and whoever catches it keeps it. ' +
    'This year the cheese was the Old Double, a giant wheel aged for fifty years in the abbey cellar. It reached the bottom of the hill and did not stop. ' +
    'It is still going, getting bigger, and half the county is chasing it.',
  background:
    'The Old Double was made fifty years ago by the monks of Coombe Prior. When the abbey’s cheesemaker turned the wheel each spring, she rubbed it with salt and blessings. ' +
    'This year, the bank holiday leaf of the Almanac blew into the cellar and stuck to the rind. The cheese woke up.\n' +
    'Now it is rolling across the county, growing as it goes (it absorbs anything it rolls over), and attracting every hungry thing for miles: a **bulette** that follows the vibrations, ' +
    'a band of **ogres**, and finally **Big Morwen**, a **hill giant** who has always wanted the Old Double for her birthday.',
  running:
    '**The shape of it.** The cheese-rolling (Scene 1); the chase across the county, with a different trouble at every stop (Scenes 2–4); the giant’s birthday party (Scene 5); and getting the cheese home (Scene 6).\n' +
    '**The chase.** The cheese moves 6 miles an hour. The party can catch up on horses or by cutting across country (Survival DC 14 each leg). Each leg, roll a d6: on 1–2, it has grown a size.\n' +
    '**The cheese.** It is not evil, just rolling, and alive in a cheesy sort of way. It can be stopped, calmed with music, or talked to (it understands Common, and loves compliments).\n' +
    '**Scaling.** For 3 characters, remove one ogre from each fight. For 5, add an ogre.\n' +
    '**Level up.** The party reaches level 7 at the end.\n' +
    yearNote('stuck to the Old Double’s rind. Peeling it off (Strength DC 16, or ask nicely) makes the cheese go still, and just a cheese again.'),
  npcs: [
    {
      key: 'clem',
      name: 'Sister Clementine',
      role: 'Cheesemaker of Coombe Prior Abbey',
      race: 'Dwarf',
      attitude: 'Friendly',
      location: 'tump',
      appearance: 'Short and square, black habit, white apron, forearms like hams.',
      personality: 'Brisk, devout, utterly devoted to cheese.',
      secrets: 'She will ride with the party, on a donkey, and knows how to calm the cheese: a hymn she sang to it every spring.',
    },
    {
      key: 'barnaby',
      name: 'Barnaby Hook',
      role: 'Last year’s champion cheese-chaser',
      race: 'Human',
      attitude: 'Friendly',
      location: 'tump',
      appearance: 'Nineteen, bandaged from head to toe, grinning.',
      personality: 'Reckless, cheerful, completely fearless.',
      secrets: 'He insists on joining the chase. He is a liability and a delight.',
    },
    {
      key: 'morwen',
      name: 'Big Morwen',
      role: 'A hill giant',
      race: 'Giant',
      attitude: 'Indifferent',
      location: 'giant',
      appearance: 'Thirty feet of muddy giant in a party hat made from a hay cart.',
      personality: 'Greedy, sulky, sentimental. It is her birthday.',
      secrets: 'She can be bargained with: a birthday present, a song and a slice of the cheese.',
    },
  ],
  locations: [
    { key: 'county', name: 'The County of Wessmoor', type: 'County', description: 'Rolling green hills, villages, rivers and farms, with a great cheese-shaped trench across all of it.' },
    { key: 'tump', name: 'Cooper’s Tump', type: 'Hill', parent: 'county', description: 'A ridiculously steep hill above the village of Coombe Prior, with the abbey on top.' },
    { key: 'market', name: 'Stoke Wenlow Market', type: 'Market town', parent: 'county', description: 'A busy market town, now with a cheese-shaped hole through the middle of it.' },
    { key: 'river', name: 'The River Bray', type: 'River', parent: 'county', description: 'A wide slow river with a stone bridge, a mill and a lot of angry swans.' },
    { key: 'giant', name: 'Morwen’s Hill', type: 'Giant’s camp', parent: 'county', description: 'A muddy hilltop camp with a fire the size of a barn and bunting made of bedsheets.' },
  ],
  monsters: [
    { key: 'bulette', srd: 'bulette', name: 'The Landshark' },
    { key: 'ogre', srd: 'ogre' },
    { key: 'morwen', srd: 'hill-giant', name: 'Big Morwen' },
    { key: 'swans', srd: 'swarm-of-ravens', name: 'Angry Swans', notes: 'Uses Swarm of Ravens statistics. Very loud.' },
    { key: 'cheese', srd: 'gelatinous-cube', name: 'The Old Double', notes: 'Uses Gelatinous Cube statistics, but it only engulfs things by rolling over them, and anyone engulfed takes no acid damage, just gets very cheesy. It does not fight back; it just keeps rolling.' },
  ],
  items: [
    leaf('Spring Bank Holiday', 'you can never be knocked Prone by falling, rolling or tumbling, and you have Advantage on checks to run downhill.'),
    { key: 'trophy', name: 'A Slice of the Old Double', type: 'Food', rarity: 'Uncommon', description: 'The finest cheese in the land. A slice restores 2d4+2 hit points and fills you for a day.' },
    { key: 'boots', name: 'Boots of Striding and Springing', srd: 'boots-of-striding-and-springing' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'market-fight',
      name: 'The Landshark',
      location: 'market',
      difficulty: 'Hard',
      monsters: [{ m: 'bulette', count: 1 }],
      setup: 'The bulette has followed the cheese’s rumbling into the market and is bursting up through the cobbles, eating stalls.',
      tactics: 'It leaps at whatever is loudest. Stamping or drumming can lure it.',
    },
    {
      key: 'bridge',
      name: 'The Ogres’ Bridge',
      location: 'river',
      difficulty: 'Medium',
      monsters: [
        { m: 'ogre', count: 3 },
        { m: 'swans', count: 1 },
      ],
      setup: 'Three ogres have blocked the bridge to “catch the big cheese”, and the swans are furious about everything.',
      tactics: 'The ogres throw rocks and argue with each other. Bribing them with food works (Persuasion DC 13).',
      treasure: ['healing'],
    },
    {
      key: 'party',
      name: 'Morwen’s Birthday',
      location: 'giant',
      difficulty: 'Hard',
      monsters: [
        { m: 'morwen', count: 1 },
        { m: 'ogre', count: 2 },
      ],
      npcs: ['morwen'],
      setup: 'Big Morwen has dug a pit to trap the cheese and is sitting on the edge, waiting with a fork the size of a pitchfork. Her ogre cousins have been invited.',
      tactics: 'Morwen fights for the cheese, not to kill; she flees in tears when bloodied. A good present makes this a party, not a fight.',
      treasure: ['boots'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Roll',
      scenes: [
        {
          id: 'roll',
          title: 'Cooper’s Tump',
          location: 'tump',
          npcs: ['clem', 'barnaby'],
          read: [
            'The whole of Coombe Prior is on the hillside. Twenty runners crouch on the top of Cooper’s Tump, which is less a hill and more a grassy cliff. Sister Clementine raises the Old Double, a wheel of cheese as big as a cartwheel, and lets it go.',
            'It bounces. It rolls. It reaches the bottom, crosses the road, flattens a hedge, and keeps going. And going. The crowd falls silent. Somewhere in the distance, a cow moos in surprise.',
          ],
          notes: 'Let the party race down the hill (Acrobatics DC 14, or tumble for 2d6 bludgeoning). Sister Clementine, in despair, begs them to bring the Old Double home and offers the abbey’s treasure: 80 gp each and a slice each.',
          checks: [{ skill: 'Dexterity (Acrobatics)', dc: 14, text: 'Run down Cooper’s Tump without falling.' }],
          next: [{ label: 'Follow the trench', to: 'market' }],
        },
        {
          id: 'market',
          title: 'Stoke Wenlow Market',
          location: 'market',
          encounter: 'market-fight',
          read: ['A cheese-shaped tunnel runs straight through Stoke Wenlow: through a hay barn, through the town hall, through the middle of the market. Behind it, the cobbles are heaving, and something with a great armoured fin is swimming through the ground.'],
          notes: 'After the fight, the townsfolk point east: “It went thataway! It’s bigger now!”',
          next: [{ label: 'On to the river', to: 'river' }],
        },
        {
          id: 'river',
          title: 'The Bridge over the Bray',
          location: 'river',
          npcs: ['barnaby'],
          encounter: 'bridge',
          read: ['The trench ends at the river. On the far bank, the cheese, now as tall as a man, is wobbling on the shore. Between you and it, three ogres sit on the bridge, and a lot of swans are hissing.'],
          notes: 'The ogres reveal that Big Morwen has a pit dug for the cheese “for her birthday”. If Barnaby is with the party, he tries to jump the river, and needs rescuing.',
          next: [{ label: 'Morwen’s Hill', to: 'birthday' }],
        },
      ],
    },
    {
      title: 'Part 2: The Birthday Party',
      scenes: [
        {
          id: 'birthday',
          title: 'Morwen’s Birthday',
          location: 'giant',
          npcs: ['morwen', 'clem'],
          encounter: 'party',
          read: ['On a muddy hilltop, a hill giant in a party hat made of a hay cart sits beside a huge pit, sniffing. Bunting of bedsheets flaps from the trees. Below the hill, the Old Double, big as a cottage now, is rolling straight for her trap.'],
          notes:
            'Options: fight Morwen; give her a present and a slice (Persuasion DC 15); or Sister Clementine sings the hymn to the cheese (Performance DC 14 to help) and it rolls gently to a stop. Peeling off the leaf ends the magic.',
          items: ['leaf'],
          next: [{ label: 'Home', to: 'home' }],
        },
        {
          id: 'home',
          title: 'The Old Double Comes Home',
          location: 'tump',
          npcs: ['clem', 'barnaby'],
          read: ['It takes two days, eight oxen and a lot of singing to get the Old Double back up Cooper’s Tump. When it arrives, the whole village cheers, and Sister Clementine weeps into her apron.'],
          notes: 'The abbey pays up, and the party is guest of honour at the cutting of the cheese. The end. The party reaches level 7.',
          items: ['trophy'],
          next: [],
        },
      ],
    },
  ],
}

/** A seaside one-shot for level 3. */
export const wishYouWereHere: Adventure = {
  id: 'wish-you-were-here',
  holiday: 'spring-bank',
  format: 'One-shot',
  title: 'Wish You Were Here',
  tagline: 'A bank holiday at the seaside. Rain, chips, and fish-men under the pier.',
  levels: '3',
  players: '2–5',
  length: '1 session (about 3 hours)',
  pitch:
    'It is the bank holiday weekend and the whole town has gone to the seaside at Saltwick-on-Sea: donkey rides, sandcastles, a pier with a puppet show and the best chip shop in the land. ' +
    'It is also raining. And the tide has gone out further than anyone has ever seen it, and something is coming back in with it.',
  background:
    'A band of **sahuagin** raiders have been driven up the coast by a storm, and the unusual low tide has let them creep under Saltwick Pier. ' +
    'They mean to raid the town at high tide, during the fireworks, and carry off whatever they can, including the pier’s great brass bell, which their priestess believes is a god.',
  running:
    'A light, seaside adventure with a proper fight at the end. Start with the fun of the seaside, let clues pile up, then the raid.\n' +
    '**Scaling.** For 2 players, remove two sahuagin from the raid. For 5, add a reef shark.',
  npcs: [
    {
      key: 'polly',
      name: 'Polly Fryer',
      role: 'Owner of the chip shop',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'prom',
      appearance: 'Round, cheerful, smelling of vinegar, with a ladle she wields like a sword.',
      personality: 'Knows everyone, talks constantly, fiercely brave.',
      secrets: 'Fish have been vanishing from her bins every night this week, and there were wet webbed footprints on the floor.',
    },
    {
      key: 'punch',
      name: 'Mister Fitch',
      role: 'The puppet-show man',
      race: 'Gnome',
      attitude: 'Friendly',
      location: 'pier',
      appearance: 'A striped booth, a swanee whistle, and a lot of puppets.',
      personality: 'Never seen out of his booth; communicates entirely through puppets.',
      secrets: 'From under the pier, he has heard voices speaking a language like clicking and hissing.',
    },
  ],
  locations: [
    { key: 'town', name: 'Saltwick-on-Sea', type: 'Seaside town', description: 'Rows of painted guesthouses, a promenade, a beach with donkeys and a long iron pier.' },
    { key: 'prom', name: 'The Promenade', type: 'Seafront', parent: 'town', description: 'Chip shops, rock shops, a bandstand and a lot of people sheltering from the rain.' },
    { key: 'pier', name: 'Saltwick Pier', type: 'Pier', parent: 'town', description: 'A long iron pier on stilts with a puppet booth, a fortune teller and a great brass bell at the end.' },
  ],
  monsters: [
    { key: 'sahuagin', srd: 'sahuagin-warrior', name: 'Sahuagin Raider' },
    { key: 'shark', srd: 'reef-shark' },
    { key: 'priestess', srd: 'merrow', name: 'Tide-Priestess Ssarak', notes: 'Uses Merrow statistics. The raiders’ leader, decked in shells.' },
    { key: 'crab', srd: 'giant-crab' },
  ],
  items: [
    { key: 'rock', name: 'Stick of Lucky Rock', type: 'Food', rarity: 'Common', description: 'A stick of pink seaside rock with SALTWICK written all the way through. Eat it to reroll one d20, once.' },
    { key: 'cap', name: 'Ring of Swimming', srd: 'ring-of-swimming' },
  ],
  encounters: [
    {
      key: 'rockpools',
      name: 'The Rockpools',
      location: 'town',
      difficulty: 'Easy',
      monsters: [{ m: 'crab', count: 4 }],
      setup: 'Out on the wet sand at low tide, the rockpools are full of giant crabs, disturbed by something.',
      tactics: 'They pinch and scuttle. Under them, half-buried, is a sahuagin spear.',
    },
    {
      key: 'raid',
      name: 'The High Tide Raid',
      location: 'pier',
      difficulty: 'Hard',
      monsters: [
        { m: 'sahuagin', count: 4 },
        { m: 'priestess', count: 1 },
        { m: 'shark', count: 1 },
      ],
      setup: 'As the fireworks begin, the tide rushes in and sahuagin swarm up the pier stilts.',
      tactics: 'They go for the bell and anyone in the way. The priestess fights from the water; the shark circles below.',
      treasure: ['cap'],
    },
  ],
  chapters: [
    {
      title: 'Saltwick-on-Sea',
      scenes: [
        {
          id: 'arrive',
          title: 'A Day at the Seaside',
          location: 'prom',
          npcs: ['polly'],
          read: ['Saltwick-on-Sea in the rain: donkeys with their ears flat, children in oilskins building sandcastles anyway, and a queue round the block for Polly Fryer’s chips. Out past the beach, the tide has gone out so far you can barely see the sea.'],
          notes: 'Let the party have fun: donkey derby (Animal Handling DC 12), sandcastle contest (any check DC 12), a fortune teller (who predicts “fish-men”). Polly tells them about her vanishing fish.',
          items: ['rock'],
          next: [{ label: 'Explore the beach', to: 'beach' }],
        },
        {
          id: 'beach',
          title: 'The Rockpools',
          location: 'town',
          encounter: 'rockpools',
          read: ['Out on the wet sand, a mile from the prom, the rockpools are alive with crabs, big ones, very big ones, all heading inland in a hurry.'],
          notes: 'After the crabs, the party finds the sahuagin spear, and webbed footprints leading to the pier stilts.',
          checks: [{ skill: 'Intelligence (Nature)', dc: 13, text: 'Sahuagin. Sea raiders. They come in with the tide.' }],
          next: [{ label: 'The pier', to: 'pier' }],
        },
        {
          id: 'pier',
          title: 'Under the Pier',
          location: 'pier',
          npcs: ['punch'],
          read: ['Mister Fitch’s puppet booth is shut. A puppet crocodile pokes out of the curtain and whispers: “Under the pier! Clicking and hissing! At high tide!”'],
          notes: 'The party has an hour to prepare: warn the town, set traps, move the bell, get the fireworks ready to use as weapons (2d6 fire, DC 12 Dexterity save).',
          next: [{ label: 'High tide', to: 'raid' }],
        },
        {
          id: 'raid',
          title: 'High Tide',
          location: 'pier',
          encounter: 'raid',
          read: ['The first rocket bursts over the bay. And the sea comes in, fast and black, and up the pier stilts climb shapes with fins and claws and tridents.'],
          notes: 'Win, and the sahuagin flee back to the deep.',
          next: [{ label: 'The end of the weekend', to: 'chips' }],
        },
        {
          id: 'chips',
          title: 'Chips on the Prom',
          location: 'prom',
          npcs: ['polly'],
          read: ['The rain stops. The sun comes out, just as it goes down. Polly Fryer hands you each a paper of hot chips with salt and vinegar, on the house.'],
          notes: 'The town gives the party a postcard and free chips for life. The end.',
          next: [],
        },
      ],
    },
  ],
}
