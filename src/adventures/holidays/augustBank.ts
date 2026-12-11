import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** August Bank Holiday campaign, levels 7–8. */
export const carnivalOfLostThings: Adventure = {
  id: 'carnival-of-lost-things',
  holiday: 'august-bank',
  format: 'Campaign',
  title: 'The Carnival of Lost Things',
  tagline: 'Roll up, roll up. Ride the carousel. Lose something you will never get back.',
  levels: '7–8',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'For the last bank holiday of summer, a funfair has come to the city of Bramford: Mister Marvel’s Carnival of Wonders, with a golden carousel, a hall of mirrors and a strongman who can lift a horse. ' +
    'It is the best fair anyone has ever seen. But people who ride the carousel come off it a little less themselves. A girl has forgotten her mother. A soldier has forgotten fear. And a city councillor has forgotten how to say no.',
  background:
    '**Mister Marvel** is a **mage** who found the summer’s-end leaf of the Almanac and built his carousel around it. Each ride takes a small thing from the rider (a memory, a feeling, a habit) ' +
    'and stores it in the carousel’s mirrors. Marvel sells the lost things to collectors, and keeps the best for himself: he has not felt fear or guilt in thirty years.\n' +
    'Behind the mirrors lies the **Lost Hall**, a pocket world where stolen pieces of people wander like ghosts. Marvel’s carnival folk are the first riders, emptied out long ago: ' +
    'doppelgangers that wear their old faces, and the strongman, a **clay golem** built around a man’s stolen courage.\n' +
    'Marvel’s real plan: on the bank holiday Monday night, every councillor in Bramford will ride the carousel, and forget how to refuse him. He will own the city.',
  running:
    '**The shape of it.** The fair (Scene 1); the victims (Scene 2); the carnival folk at night (Scene 3); the hall of mirrors and the Lost Hall (Scenes 4–5); ' +
    'the councillors’ ride (Scene 6); and the fair shut down (Scene 7).\n' +
    '**Lost things.** If a hero rides the carousel, they lose something: roll a d6. 1: a skill proficiency. 2: their name. 3: fear (immune to Frightened, but cannot run away). 4: a friendship. 5: their favourite memory. 6: nothing (lucky). It can be found in the Lost Hall.\n' +
    '**Scaling.** For 3 characters, the golem starts at half hit points. For 5, add a cloaker in the Lost Hall.\n' +
    '**Level up.** The party reaches level 8 after the Lost Hall (if they began at 7), and level 9 at the end.\n' +
    yearNote('the heart of the carousel, set in its central mirror. Taking it out stops the carousel, and every lost thing flies home.'),
  npcs: [
    {
      key: 'marvel',
      name: 'Mister Marvel',
      role: 'Owner of the carnival (villain)',
      race: 'Human',
      attitude: 'Hostile',
      location: 'fair',
      appearance: 'A tall man in a striped suit and a gold top hat, with a smile that never reaches his eyes.',
      personality: 'Charming, generous, utterly without conscience. He literally cannot feel guilt.',
      secrets: 'His own lost things (fear and guilt) are in the Lost Hall. Returning them to him breaks him.',
    },
    {
      key: 'dora',
      name: 'Dora Finch',
      role: 'A girl who forgot her mother',
      race: 'Human',
      attitude: 'Friendly',
      location: 'city',
      appearance: 'Twelve, a straw hat, a candyfloss stick, a puzzled frown.',
      personality: 'Bright, polite, not at all upset. That is the worst part.',
      secrets: 'Her mother, Agnes Finch, hired the party. Dora’s memory is in the Lost Hall.',
    },
    {
      key: 'agnes',
      name: 'Agnes Finch',
      role: 'Dora’s mother',
      race: 'Human',
      attitude: 'Friendly',
      location: 'city',
      appearance: 'A tired seamstress in her Sunday best, eyes red.',
      personality: 'Quiet, determined.',
      secrets: 'She pays everything she has (40 gp), and the city council later adds 200 gp each.',
    },
    {
      key: 'brann',
      name: 'Brann the Strong',
      role: 'The carnival strongman',
      race: 'Golem',
      attitude: 'Hostile',
      location: 'fair',
      appearance: 'A man eight feet tall, bald, moustached, in a leopard leotard, with skin like fired clay.',
      personality: 'Silent and obedient.',
      secrets: 'He is a clay golem built around the courage of a man named Brann Holder, who still sits in the Lost Hall, terrified. Reunite them and the golem crumbles.',
    },
  ],
  locations: [
    { key: 'city', name: 'Bramford', type: 'City', description: 'A busy river city of brick and smoke, its common turned over to the fair for the bank holiday.' },
    { key: 'fair', name: 'The Carnival of Wonders', type: 'Funfair', parent: 'city', description: 'Tents and rides and lights on Bramford Common, with a golden carousel at the centre.' },
    { key: 'mirrors', name: 'The Hall of Mirrors', type: 'Attraction', parent: 'fair', description: 'A maze of mirrors in a striped tent. Some reflections do not quite match.' },
    { key: 'lost', name: 'The Lost Hall', type: 'Pocket world', parent: 'mirrors', description: 'A grey, endless fairground behind the mirrors where stolen memories and feelings wander like ghosts.' },
  ],
  monsters: [
    { key: 'marvel', srd: 'mage', name: 'Mister Marvel' },
    { key: 'golem', srd: 'clay-golem', name: 'Brann the Strong' },
    { key: 'double', srd: 'doppelganger', name: 'Carnival Hand' },
    { key: 'cloaker', srd: 'cloaker', name: 'The Shadow Tent' },
    { key: 'mouther', srd: 'gibbering-mouther', name: 'Lost Voices' },
    { key: 'mimic', srd: 'mimic', name: 'Prize Stall' },
  ],
  items: [
    leaf('August Bank Holiday', 'you can never be robbed of a memory or a feeling by magic, and you have Advantage on saves against being Charmed.'),
    { key: 'hat', name: 'Marvel’s Gold Top Hat', type: 'Wondrous item', rarity: 'Rare', description: 'Once per day, pull from it any ordinary object worth 5 gp or less. Or a rabbit.' },
    { key: 'deck', name: 'Deck of Illusions', srd: 'deck-of-illusions' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'night',
      name: 'The Carnival at Night',
      location: 'fair',
      difficulty: 'Hard',
      monsters: [
        { m: 'double', count: 3 },
        { m: 'mimic', count: 1 },
      ],
      setup: 'After closing, the carnival hands catch the party snooping. Their faces slide and change.',
      tactics: 'The doppelgangers take the party’s own faces to confuse them. The prize stall eats whoever reaches for a prize.',
      treasure: ['healing'],
    },
    {
      key: 'lost-fight',
      name: 'The Lost Hall',
      location: 'lost',
      difficulty: 'Hard',
      monsters: [
        { m: 'mouther', count: 2 },
        { m: 'cloaker', count: 1 },
      ],
      setup: 'Stolen voices have fused into babbling masses; a cloaker hangs as a tent flap over the exit.',
      tactics: 'The mouthers babble (confusing heroes); the cloaker swoops on anyone who tries to leave with a lost thing.',
      treasure: ['deck'],
    },
    {
      key: 'carousel',
      name: 'The Last Ride',
      location: 'fair',
      difficulty: 'Deadly',
      monsters: [
        { m: 'marvel', count: 1 },
        { m: 'golem', count: 1 },
      ],
      npcs: ['marvel', 'brann'],
      setup: 'The councillors are mounting the golden horses. Mister Marvel stands at the controls; the strongman blocks the way.',
      tactics: 'Marvel casts from the carousel roof; the golem smashes. Pulling the leaf from the central mirror (Athletics or Sleight of Hand DC 16) stops the carousel and weakens Marvel.',
      treasure: ['hat'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: Roll Up!',
      scenes: [
        {
          id: 'fair',
          title: 'The Carnival of Wonders',
          location: 'fair',
          npcs: ['marvel'],
          read: [
            'Bramford Common is ablaze with lights. A steam organ wheezes, candyfloss spins, and in the middle of it all, a golden carousel turns, its painted horses rising and falling, its central mirror flashing like the sun.',
            'A tall man in a gold top hat tips it to you. “Welcome, welcome! One free ride for every guest. You’ll never forget it,” he says, and laughs.',
          ],
          notes: 'Let the party enjoy the fair: the strongman, the coconut shy, the hall of mirrors. Anyone who rides the carousel loses something (see How to run it).',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 16, text: 'The carousel’s mirror is the centre of a powerful enchantment.' }],
          next: [{ label: 'The victims', to: 'victims' }],
        },
        {
          id: 'victims',
          title: 'Something Missing',
          location: 'city',
          npcs: ['agnes', 'dora'],
          read: ['Agnes Finch twists her handkerchief in her lap. Beside her, a girl in a straw hat smiles politely at you. “Dora,” Agnes says, very carefully, “who am I?” The girl thinks about it. “I’m sorry,” she says. “I don’t know.”'],
          notes: 'Other victims: a soldier who forgot fear, a baker who forgot how to bake, and two councillors who forgot how to say no. All rode the carousel. The council ride is on Monday night.',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 14, text: 'Every victim rode the carousel. Every councillor has been offered a private ride on Monday.' }],
          next: [{ label: 'Sneak in at night', to: 'night' }],
        },
        {
          id: 'night',
          title: 'After Closing',
          location: 'fair',
          encounter: 'night',
          read: ['At midnight the fair is dark and silent. But the carnival folk are not asleep. They are standing round the carousel in a ring, perfectly still, staring at the mirror.'],
          notes: 'After the fight, a dying doppelganger whispers: “Behind the mirrors… everything we lost…”',
          next: [{ label: 'The hall of mirrors', to: 'mirrors' }],
        },
      ],
    },
    {
      title: 'Part 2: Behind the Mirrors',
      scenes: [
        {
          id: 'mirrors',
          title: 'The Hall of Mirrors',
          location: 'mirrors',
          read: ['A thousand of you look back from a thousand mirrors. In one, your reflection does not move when you do. It beckons.'],
          notes: 'Stepping through the beckoning mirror takes the party to the Lost Hall. Finding it: Perception DC 15 or a lot of trial and error (and bruised noses).',
          checks: [{ skill: 'Wisdom (Perception)', dc: 15, text: 'Find the reflection that does not match.' }],
          next: [{ label: 'Step through', to: 'lost' }],
        },
        {
          id: 'lost',
          title: 'The Lost Hall',
          location: 'lost',
          npcs: ['brann'],
          encounter: 'lost-fight',
          read: ['Beyond the mirror is the same fairground, but grey, silent and endless. Pale shapes wander between the rides: a woman’s face that keeps saying “Dora”, a soldier’s fear crouched under a stall, a big man sitting alone on a bench, weeping.'],
          notes: 'Gather the lost things (each is a small ghostly figure that follows whoever calls it). The big man is Brann Holder; bring him back and the golem crumbles. Marvel’s fear and guilt are here too, locked in a cage.',
          next: [{ label: 'The last ride', to: 'ride' }],
        },
        {
          id: 'ride',
          title: 'The Last Ride',
          location: 'fair',
          npcs: ['marvel', 'brann'],
          encounter: 'carousel',
          read: ['Monday night. The whole council of Bramford, in their chains of office, is climbing onto the golden horses, smiling. Mister Marvel reaches for the lever.'],
          notes: 'Stop the ride. If Marvel is given back his fear and guilt, he falls to his knees, howling, and surrenders. Taking the leaf stops the carousel for good, and every lost thing in the Hall flies home.',
          items: ['leaf'],
          next: [{ label: 'The fair packs up', to: 'end' }],
        },
        {
          id: 'end',
          title: 'Roll Up, Roll Out',
          location: 'city',
          npcs: ['agnes', 'dora'],
          read: ['By Tuesday morning the Common is empty but for flattened grass and a single gold top hat. In a little house by the river, a girl in a straw hat runs into her mother’s arms.'],
          notes: 'The council pays 200 gp each (once they remember how to say yes). The end. The party reaches level 9.',
          next: [],
        },
      ],
    },
  ],
}

/** A village show one-shot for level 2. */
export const prizeMarrow: Adventure = {
  id: 'prize-marrow',
  holiday: 'august-bank',
  format: 'One-shot',
  title: 'The Prize Marrow',
  tagline: 'Giant vegetables, a bitter rivalry, and something nasty in the compost.',
  levels: '2',
  players: '2–5',
  length: '1 session (about 3 hours)',
  pitch:
    'The Nettlebury Village Show is the highlight of the bank holiday: jam, cakes, prize pigs and giant vegetables. For thirty years the prize marrow has been won by either ' +
    'Mrs Plum or Mr Parsnip, the bitterest rivals in the county. This year both their marrows have vanished overnight, and both are blaming each other.',
  background:
    'Neither stole anything. The show’s organiser, **Mr Crabbe**, has been secretly feeding his own marrow a potion bought from a dodgy alchemist to make it grow. ' +
    'It worked too well: his marrow ate the others, then the compost heap, and has now crawled under the show tent. It is the size of a cow, and very hungry.',
  running:
    'A cosy mystery with a vegetable monster. Interview the suspects, follow the clues, find the culprit. The marrow is a big but silly fight.\n' +
    '**Scaling.** For 2 players, the marrow has half hit points. For 5, add a second swarm of insects.',
  npcs: [
    {
      key: 'plum',
      name: 'Mrs Agatha Plum',
      role: 'Champion grower',
      race: 'Human',
      attitude: 'Indifferent',
      location: 'show',
      appearance: 'Tweed, pearls, a hat with fruit on it.',
      personality: 'Haughty, sharp, secretly kind.',
      secrets: 'She once fed Mr Parsnip’s cat when he was ill. She has never told him.',
    },
    {
      key: 'parsnip',
      name: 'Mr Ebenezer Parsnip',
      role: 'Champion grower',
      race: 'Dwarf',
      attitude: 'Indifferent',
      location: 'show',
      appearance: 'Wellies, braces, a beard with soil in it.',
      personality: 'Grumpy, honest, secretly in love with Mrs Plum.',
      secrets: 'He saw Crabbe carrying buckets to his shed at midnight.',
    },
    {
      key: 'crabbe',
      name: 'Mr Crabbe',
      role: 'Show organiser (culprit)',
      race: 'Human',
      attitude: 'Friendly',
      location: 'show',
      appearance: 'A thin man with a clipboard and a nervous twitch.',
      personality: 'Fussy, anxious, desperate to win once in his life.',
      secrets: 'Green stains on his hands; an empty potion bottle in his shed.',
    },
  ],
  locations: [
    { key: 'show', name: 'Nettlebury Village Show', type: 'Village fete', description: 'A field of marquees, bunting, a brass band and a lot of very large vegetables.' },
  ],
  monsters: [
    { key: 'marrow', srd: 'shambling-mound', name: 'The Monster Marrow', notes: 'Uses Shambling Mound statistics with half its hit points. Salt deals it 1d6 extra damage.' },
    { key: 'insects', srd: 'swarm-of-insects', name: 'Compost Flies' },
    { key: 'shrub', srd: 'awakened-shrub', name: 'Escaped Runner Beans' },
  ],
  items: [
    { key: 'rosette', name: 'Best in Show Rosette', type: 'Trophy', rarity: 'Common', description: 'A huge red rosette. While worn, you have Advantage on Persuasion checks with farmers.' },
    { key: 'potion', name: 'Potion of Growth', srd: 'potion-of-growth' },
  ],
  encounters: [
    {
      key: 'beans',
      name: 'Escaped Runner Beans',
      location: 'show',
      difficulty: 'Easy',
      monsters: [{ m: 'shrub', count: 3 }],
      setup: 'Crabbe’s runner beans, splashed with the potion, have climbed out of his shed.',
      tactics: 'They whip and tangle. Cutting their poles stops them.',
      treasure: ['potion'],
    },
    {
      key: 'marrow-fight',
      name: 'The Monster Marrow',
      location: 'show',
      difficulty: 'Hard',
      monsters: [
        { m: 'marrow', count: 1 },
        { m: 'insects', count: 1 },
      ],
      setup: 'Under the main marquee, the marrow is eating the cake table. Flies swarm round it.',
      tactics: 'It engulfs whatever is nearest and most edible. Salt from the pie stall hurts it.',
    },
  ],
  chapters: [
    {
      title: 'The Show',
      scenes: [
        {
          id: 'theft',
          title: 'The Missing Marrows',
          location: 'show',
          npcs: ['plum', 'parsnip', 'crabbe'],
          read: ['In the vegetable tent, two empty plinths stand side by side. Mrs Plum and Mr Parsnip stand either side of them, shouting. Mr Crabbe, the organiser, flaps his clipboard between them.'],
          notes: 'Interview the suspects. Clues: a slimy trail leading out of the tent; green stains on Crabbe’s hands (Perception DC 12); Parsnip’s midnight sighting.',
          checks: [
            { skill: 'Wisdom (Perception)', dc: 12, text: 'Green stains on Mr Crabbe’s hands.' },
            { skill: 'Wisdom (Insight)', dc: 12, text: 'Neither Plum nor Parsnip is lying. Crabbe is.' },
          ],
          next: [{ label: 'Search the sheds', to: 'shed' }],
        },
        {
          id: 'shed',
          title: 'Crabbe’s Shed',
          location: 'show',
          encounter: 'beans',
          read: ['Behind the show field, Crabbe’s shed door hangs off its hinges. Runner beans have burst out of the roof, and they are moving.'],
          notes: 'In the shed: an empty bottle labelled “Dr Swell’s Growth Tonic”, and a slimy trail toward the main marquee.',
          next: [{ label: 'The main marquee', to: 'marquee' }],
        },
        {
          id: 'marquee',
          title: 'The Monster Marrow',
          location: 'show',
          encounter: 'marrow-fight',
          read: ['A scream from the main marquee. The cake table has vanished. In its place, a green, striped marrow the size of a cow is chewing on the bunting.'],
          notes: 'Defeat or shrink the marrow (the potion bottle’s label says: “Antidote: vinegar”).',
          next: [{ label: 'The prize-giving', to: 'prize' }],
        },
        {
          id: 'prize',
          title: 'The Prize-Giving',
          location: 'show',
          npcs: ['plum', 'parsnip'],
          read: ['Mr Crabbe confesses, red-faced. Mrs Plum and Mr Parsnip look at each other, and for the first time in thirty years, they laugh.'],
          notes: 'The judges award the heroes Best in Show. Plum and Parsnip share the vegetable prize and go to the tea tent together. The end.',
          items: ['rosette'],
          next: [],
        },
      ],
    },
  ],
}
