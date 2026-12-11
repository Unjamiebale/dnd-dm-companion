import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Father's Day campaign, levels 6–7. */
export const keeperOfTheLight: Adventure = {
  id: 'keeper-of-the-light',
  holiday: 'fathers-day',
  format: 'Campaign',
  title: 'The Keeper of the Light',
  tagline: 'Twenty years ago a father made a deal with the sea. Tonight the sea wants paying.',
  levels: '6–7',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'Ezra Holt has kept the Gull Rock lighthouse for twenty years. Every Father’s Day his two grown children row out with a basket of food and his favourite pipe tobacco. ' +
    'This year they found the light out, the door open, and their father gone. On the table: a note in his handwriting. “Don’t come after me.” They have come to you.',
  background:
    'Twenty years ago, Ezra’s twin babies were dying of a sea-fever. In desperation, Ezra rowed out to the **Drowned Spire**, a sunken church in the bay, and made a bargain with ' +
    '**Mother Brine**, a **sea hag**: his children’s lives, for his own life twenty years later. She agreed, on one condition: he must keep the light burning every night until then, ' +
    'to lure ships onto the rocks for her.\n' +
    'Ezra kept the light, but secretly, every stormy night, he shuttered it and lit a false one in the safe channel. In twenty years he saved more ships than she sank. ' +
    'Now the debt is due, and he has gone to pay it. Mother Brine also wants the Father’s Day leaf of the Almanac, which Ezra caught in his lamp when it fell; it is what kept his light burning so bright.',
  running:
    '**The shape of it.** The empty lighthouse (Scene 1); the town and the truth (Scene 2); the wreck of the Mary Ellen (Scene 3); the Drowned Spire (Scenes 4–5); ' +
    'and the light relit (Scene 6).\n' +
    '**The children.** Nell and Sam Holt, both twenty, come along. Nell is a sailor; Sam is a scholar. Let them matter: Nell steers the boat, Sam reads the old bargain.\n' +
    '**The bargain.** A hag’s bargain can be broken three ways: kill her, trick her by its own words, or offer a trade she prefers. The leaf is a trade she prefers.\n' +
    '**Scaling.** For 3 characters, remove one merrow from each fight. For 5, add a giant octopus to the Spire.\n' +
    '**Level up.** The party reaches level 7 after the wreck (if they began at 6), and level 8 at the end.\n' +
    yearNote('in the lighthouse lamp, glowing. Ezra hid it there. The party can give it to the hag to buy Ezra back, or keep it and fight: their choice.'),
  npcs: [
    {
      key: 'nell',
      name: 'Nell Holt',
      role: 'Ezra’s daughter, a sailor',
      race: 'Human',
      attitude: 'Friendly',
      location: 'harbour',
      appearance: 'Tall, weathered, a sailor’s plait and a knife on her belt.',
      personality: 'Blunt, brave, angry with her father for keeping secrets.',
      secrets: 'She has always felt the sea pulling at her. It is the hag’s mark.',
    },
    {
      key: 'sam',
      name: 'Sam Holt',
      role: 'Ezra’s son, a scholar',
      race: 'Human',
      attitude: 'Friendly',
      location: 'harbour',
      appearance: 'Thin, spectacles, ink-stained fingers, a satchel of books.',
      personality: 'Gentle, nervous, very clever.',
      secrets: 'He finds the bargain written in his father’s logbook, in code, and can crack it (Investigation DC 15, Advantage with Sam).',
    },
    {
      key: 'ezra',
      name: 'Ezra Holt',
      role: 'The lighthouse keeper',
      race: 'Human',
      attitude: 'Friendly',
      location: 'spire',
      appearance: 'Sixty, grey-bearded, a pipe clenched in his teeth, chained to the altar of a drowned church.',
      personality: 'Stubborn, proud, loving. Ashamed of what he did and not sorry.',
      secrets: 'He never told his children because he did not want them to feel guilty for being alive.',
    },
    {
      key: 'brine',
      name: 'Mother Brine',
      role: 'A sea hag (villain)',
      race: 'Hag',
      attitude: 'Hostile',
      location: 'spire',
      appearance: 'A bent old woman with barnacled skin, seaweed hair and eyes like dead fish.',
      personality: 'Greedy, legalistic, cruelly funny.',
      secrets: 'She wants the leaf more than Ezra; with it she could raise the Drowned Spire. Offer it, and she releases Ezra, but grows more dangerous.',
    },
  ],
  locations: [
    { key: 'harbour', name: 'Gullhaven', type: 'Harbour town', description: 'A grey fishing town in a deep bay, its harbour wall hung with nets.' },
    { key: 'light', name: 'Gull Rock Lighthouse', type: 'Lighthouse', parent: 'harbour', description: 'A white tower on a black rock a mile out to sea, with a great brass lamp at the top.' },
    { key: 'wreck', name: 'The Wreck of the Mary Ellen', type: 'Shipwreck', parent: 'harbour', description: 'A merchant ship broken on the Teeth, a reef of rocks, its hull full of water and worse.' },
    { key: 'spire', name: 'The Drowned Spire', type: 'Sunken church', parent: 'harbour', description: 'An old church swallowed by the sea, its spire breaking the surface at low tide, its nave an air-filled cave of barnacles.' },
  ],
  monsters: [
    { key: 'brine', srd: 'sea-hag', name: 'Mother Brine' },
    { key: 'merrow', srd: 'merrow' },
    { key: 'octopus', srd: 'giant-octopus' },
    { key: 'elemental', srd: 'water-elemental', name: 'The Undertow' },
    { key: 'ghost', srd: 'ghost', name: 'Captain of the Mary Ellen' },
  ],
  items: [
    leaf('Father’s Day', 'once per day, when an ally within 30 feet takes damage, you can use your Reaction to take it instead.'),
    { key: 'log', name: 'Ezra’s Logbook', type: 'Book', rarity: 'Mundane', description: 'Twenty years of weather and ships, and on the last page, in code, the bargain.' },
    { key: 'trident', name: 'Trident of Fish Command', srd: 'trident-of-fish-command' },
    { key: 'breathing', name: 'Potion of Water Breathing', srd: 'potion-of-water-breathing' },
  ],
  encounters: [
    {
      key: 'lighthouse',
      name: 'The Dark Lighthouse',
      location: 'light',
      difficulty: 'Medium',
      monsters: [{ m: 'merrow', count: 3 }],
      setup: 'Merrow have come up the rock to search for the leaf. They are in the stairwell when the party arrives.',
      tactics: 'They fight on the narrow stairs and try to drag people out of windows into the sea.',
    },
    {
      key: 'wreck-fight',
      name: 'The Mary Ellen',
      location: 'wreck',
      difficulty: 'Hard',
      monsters: [
        { m: 'ghost', count: 1 },
        { m: 'octopus', count: 1 },
      ],
      setup: 'The ghost of the Mary Ellen’s captain haunts the hull, furious at the lighthouse that wrecked him. An octopus nests in the hold.',
      tactics: 'The ghost possesses Nell and steers toward the rocks. Showing him the logbook (proof Ezra tried to save ships) calms him; he then tells the way into the Spire.',
      treasure: ['breathing'],
    },
    {
      key: 'spire-fight',
      name: 'The Drowned Spire',
      location: 'spire',
      difficulty: 'Deadly',
      monsters: [
        { m: 'brine', count: 1 },
        { m: 'elemental', count: 1 },
        { m: 'merrow', count: 2 },
      ],
      npcs: ['brine', 'ezra'],
      setup: 'Ezra hangs in chains before the altar of the drowned church as the tide rises. Mother Brine sits in the pulpit. The Undertow fills the flooded aisles.',
      tactics: 'Mother Brine uses her horrific appearance and stays out of reach. The Undertow drowns and drags. Every 3 rounds the water rises a foot.',
      treasure: ['trident'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Dark Light',
      scenes: [
        {
          id: 'lighthouse',
          title: 'Gull Rock',
          location: 'light',
          npcs: ['nell', 'sam'],
          encounter: 'lighthouse',
          read: [
            'Nell Holt rows you out across the bay with long, angry strokes. The lighthouse stands on its black rock, dark for the first time in twenty years. The door is open. Wet footprints, with webbed toes, lead up the stairs.',
          ],
          notes: 'After the merrow, the party finds the note (“Don’t come after me”), the logbook, and the lamp still faintly glowing. Investigation DC 14 finds the leaf hidden inside the lamp.',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 14, text: 'A gold page hidden in the lamp’s reflector.' }],
          items: ['log', 'leaf'],
          next: [{ label: 'Back to town', to: 'town' }],
        },
        {
          id: 'town',
          title: 'Gullhaven',
          location: 'harbour',
          npcs: ['sam', 'nell'],
          read: ['In the snug of the Anchor, Sam bends over his father’s logbook while Nell paces. “He saved ships,” Sam whispers. “On storm nights, he shuttered the light and lit a false one. Dozens of ships.” He turns the last page, and goes white.'],
          notes: 'Sam cracks the code: the bargain. Old sailors tell of the Drowned Spire and Mother Brine, and that the only safe way into the Spire is known to the ghost of the Mary Ellen, wrecked there twenty years ago.',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 15, text: 'Crack the code in the logbook (Advantage with Sam).' }],
          next: [{ label: 'The wreck', to: 'wreck' }],
        },
        {
          id: 'wreck',
          title: 'The Mary Ellen',
          location: 'wreck',
          npcs: ['nell'],
          encounter: 'wreck-fight',
          read: ['The Mary Ellen lies broken on the Teeth, half her hull above water, her masts gone. A cold green light moves inside her.'],
          notes: 'The calmed captain tells them: the Spire is entered through the bell-tower at low tide, tonight, just after midnight.',
          next: [{ label: 'The Drowned Spire', to: 'approach' }],
        },
      ],
    },
    {
      title: 'Part 2: The Drowned Spire',
      scenes: [
        {
          id: 'approach',
          title: 'Low Tide at Midnight',
          location: 'spire',
          npcs: ['nell', 'sam'],
          read: ['At midnight the tide draws back, and out of the black water rises a church spire, crusted with barnacles. A broken window in the bell-tower leads down into darkness. From far below, faintly, comes a man’s voice, singing a lullaby.'],
          notes: 'Climbing down the bell-tower: Athletics DC 14. The bell, if rung, summons the merrow (and warns the hag). Ezra is singing the lullaby he sang to his babies.',
          checks: [{ skill: 'Strength (Athletics)', dc: 14, text: 'Climb down the slick bell-tower.' }],
          next: [{ label: 'The nave', to: 'nave' }],
        },
        {
          id: 'nave',
          title: 'Mother Brine',
          location: 'spire',
          npcs: ['brine', 'ezra'],
          encounter: 'spire-fight',
          read: ['The drowned nave is a cave of barnacles and air. Pews rot in pools. At the altar, an old man hangs in chains, up to his waist in water. In the pulpit sits something like an old woman made of the sea. “Come to pay his debt, have you?” she cackles. “How sweet. Family.”'],
          notes: 'Fight, trade the leaf, or trick her by the words of the bargain (“his life twenty years later” — Ezra has already lived it; Sam can argue, Persuasion DC 17).',
          next: [{ label: 'Relight the lamp', to: 'relight' }],
        },
        {
          id: 'relight',
          title: 'The Light Relit',
          location: 'light',
          npcs: ['ezra', 'nell', 'sam'],
          read: ['On Father’s Day evening, the Gull Rock light blazes out across the bay again. On the gallery at the top, an old man sits with a pipe, between his two grown children, and for once nobody says anything.'],
          notes: 'Ezra gives the party his savings (300 gp each). The end. The party reaches level 8.',
          next: [],
        },
      ],
    },
  ],
}

/** A big one-shot for level 9: a giant father looking for his son. */
export const wheresMyBoy: Adventure = {
  id: 'wheres-my-boy',
  holiday: 'fathers-day',
  format: 'One-shot',
  title: 'Where’s My Boy?',
  tagline: 'A stone giant has lost his son. He is taking the valley apart to find him.',
  levels: '9',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'An avalanche in midsummer. Then another. Then a boulder the size of a house lands in the town square of Ravensdale. On the mountain above, a stone giant is roaring one word, ' +
    'over and over, in his own language. Anyone who speaks Giant can tell you what it is. “SON!”',
  background:
    '**Grumbold**, a stone giant, brought his young son **Pebble** (a giant child of only eighty years, about ten feet tall) down from the high peaks to see the valley on the summer solstice. ' +
    'While Grumbold slept, Pebble wandered off and was captured by **Varro’s Marvellous Menagerie**, a travelling circus that collects monsters. ' +
    'Varro has drugged the boy and loaded him into a cage wagon bound for the city. Grumbold will tear down the valley to find him.',
  running:
    'A race: calm the father before he destroys the town, and catch the circus before it reaches the city. The best ending reunites father and son; the giant then becomes the valley’s guardian.\n' +
    '**Scaling.** For 3 characters, remove the gladiator. For 5, add a second gorgon in the menagerie.',
  npcs: [
    {
      key: 'grumbold',
      name: 'Grumbold',
      role: 'A stone giant father',
      race: 'Giant',
      attitude: 'Hostile',
      location: 'mountain',
      appearance: 'Twenty feet of grey stone-skinned giant, with tears cutting tracks through the dust on his face.',
      personality: 'Frantic with grief, normally quiet and kind.',
      secrets: 'He can be calmed (Persuasion DC 18, Advantage if spoken to in Giant, or if shown something of Pebble’s).',
    },
    {
      key: 'varro',
      name: 'Varro the Magnificent',
      role: 'Ringmaster of the menagerie',
      race: 'Human',
      attitude: 'Hostile',
      location: 'circus',
      appearance: 'Top hat, red coat, a whip and a waxed moustache.',
      personality: 'Charming, greedy, cruel to animals.',
      secrets: 'He is a real mage, and uses his spells to control his beasts.',
    },
    {
      key: 'pebble',
      name: 'Pebble',
      role: 'A young stone giant',
      race: 'Giant',
      attitude: 'Friendly',
      location: 'circus',
      appearance: 'Ten feet tall, round-faced, drowsy, chained in a cage wagon.',
      personality: 'Shy, curious, very sleepy.',
      secrets: 'Freed and woken, he will help bust the other animals out.',
    },
  ],
  locations: [
    { key: 'dale', name: 'Ravensdale', type: 'Mountain town', description: 'A small town under great mountains, now half-buried in rubble.' },
    { key: 'mountain', name: 'Grey Peak', type: 'Mountain', parent: 'dale', description: 'A huge grey mountain above town, where a giant is throwing rocks.' },
    { key: 'circus', name: 'Varro’s Marvellous Menagerie', type: 'Travelling circus', description: 'A train of cage wagons camped in a meadow by the road, with a striped tent and a lot of unhappy beasts.' },
  ],
  monsters: [
    { key: 'giant', srd: 'stone-giant', name: 'Grumbold' },
    { key: 'varro', srd: 'mage', name: 'Varro the Magnificent' },
    { key: 'gladiator', srd: 'gladiator', name: 'Brutus the Strongman' },
    { key: 'gorgon', srd: 'gorgon' },
    { key: 'manticore', srd: 'manticore' },
  ],
  items: [
    { key: 'whip', name: 'Varro’s Whip', type: 'Weapon (whip)', rarity: 'Rare', description: 'A +1 whip. Once per day, crack it to cast Dominate Beast (save DC 15).' },
    { key: 'belt', name: 'Belt of Giant Strength', srd: 'belt-of-giant-strength' },
  ],
  encounters: [
    {
      key: 'boulders',
      name: 'Grumbold’s Grief',
      location: 'mountain',
      difficulty: 'Deadly',
      monsters: [{ m: 'giant', count: 1 }],
      npcs: ['grumbold'],
      setup: 'Grumbold stands on the ridge above the town, hurling boulders.',
      tactics: 'He throws rocks at anything moving. He does not want to fight; he wants his son. Every round of talking instead of fighting, his attacks slow.',
    },
    {
      key: 'menagerie',
      name: 'The Menagerie',
      location: 'circus',
      difficulty: 'Hard',
      monsters: [
        { m: 'varro', count: 1 },
        { m: 'gladiator', count: 1 },
        { m: 'gorgon', count: 1 },
        { m: 'manticore', count: 1 },
      ],
      npcs: ['varro', 'pebble'],
      setup: 'Varro’s circus is breaking camp. The gorgon and manticore are let out of their cages at his whistle.',
      tactics: 'Varro stays behind his beasts, casting. Freeing the beasts (opening cages, Sleight of Hand DC 15) turns some of them on Varro.',
      treasure: ['whip', 'belt'],
    },
  ],
  chapters: [
    {
      title: 'The Lost Son',
      scenes: [
        {
          id: 'rocks',
          title: 'Rocks from the Sky',
          location: 'dale',
          read: ['A boulder the size of a barn lands in the square of Ravensdale with a noise like the end of the world. Up on the mountain, a giant figure stands against the sky, roaring.'],
          notes: 'The townsfolk beg for help. Anyone speaking Giant understands: “SON! WHERE IS MY SON?” Townsfolk mention the circus that left this morning, with a “big new cage”.',
          checks: [{ skill: 'Intelligence (History)', dc: 13, text: 'Stone giants rarely come down from the peaks. Only for family.' }],
          next: [
            { label: 'Climb to the giant', to: 'giant' },
            { label: 'Chase the circus', to: 'circus' },
          ],
        },
        {
          id: 'giant',
          title: 'Grumbold',
          location: 'mountain',
          npcs: ['grumbold'],
          encounter: 'boulders',
          read: ['On the ridge, the giant is weeping, digging through a rockslide with his bare hands. He turns on you with a rock in each fist.'],
          notes: 'Calm him (see his secrets). Once calm, he will follow the party to the circus, which makes the final fight much easier (he fights the gorgon).',
          next: [{ label: 'The circus', to: 'circus' }],
        },
        {
          id: 'circus',
          title: 'Varro’s Marvellous Menagerie',
          location: 'circus',
          npcs: ['varro', 'pebble'],
          encounter: 'menagerie',
          read: ['In a meadow by the road, a striped circus is packing up. In the biggest cage, a young giant sits slumped, chained, half asleep. A man in a top hat cracks his whip.'],
          notes: 'Free Pebble and stop Varro. If Grumbold arrives, Varro surrenders very quickly.',
          next: [{ label: 'Father and son', to: 'reunion' }],
        },
        {
          id: 'reunion',
          title: 'Father and Son',
          location: 'dale',
          npcs: ['grumbold', 'pebble'],
          read: ['A ten-foot boy runs, stumbling, toward a twenty-foot father. The ground shakes when they hug. Somewhere in Ravensdale, someone starts to clap.'],
          notes: 'Grumbold rebuilds the town square himself and gives the party a gift from the peaks: a giant’s belt. The end.',
          next: [],
        },
      ],
    },
  ],
}
