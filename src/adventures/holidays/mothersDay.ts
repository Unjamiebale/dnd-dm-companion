import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Mothering Sunday campaign, levels 3–4. */
export const longWalkHome: Adventure = {
  id: 'long-walk-home',
  holiday: 'mothers-day',
  format: 'Campaign',
  title: 'The Long Walk Home',
  tagline: 'One day off a year to see your mother. Something in the woods wants to be your mother instead.',
  levels: '3–4',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'On Mothering Sunday the servants of the great houses get their one day off a year, and they walk home to their mothers carrying violets and simnel cake. ' +
    'This year the road through Hollin Wood is not safe: wolves are about, and three young servants who set off yesterday never arrived. ' +
    'The housekeeper of Ashby Hall will pay you to walk the rest of them home.',
  background:
    'Hollin Wood is the home of **Mother Nettle**, a **green hag** who longs for children and cannot keep any: those she “adopts” waste away under her love. ' +
    'For years she has been quiet. Then the Mothering Sunday leaf of the Almanac fell into her cottage chimney, and its warm, homely magic made her ' +
    'glamour far stronger. Now she can look like anyone’s mother.\n' +
    'She has taken the three missing servants. They sit by her fire eating cake, believing they are home, and growing thinner by the hour. ' +
    'Her **worgs** herd travellers off the road, and her two hag-daughters (harpies she raised from eggs) watch from the trees.',
  running:
    '**The shape of it.** Setting off from Ashby Hall with the servants (Scene 1); the road and its dangers (Scenes 2–3); the false mothers (Scene 4); ' +
    'Mother Nettle’s cottage (Scenes 5–6); home at last (Scene 7).\n' +
    '**Escorting.** Four servants walk with the party: Ellie (14, brave), Tom (16, a show-off), Hester (12, quiet) and Bill (17, carrying the cake). Give each one moment to shine or need saving. If one goes missing, it should be Hester.\n' +
    '**The glamour.** Anyone who sees Mother Nettle in her cottage must make a DC 13 Wisdom save or see their own mother (or whoever raised them). Play it gently; it is meant to be moving, not cruel.\n' +
    '**Scaling.** For 3 characters, remove one worg from each fight. For 5, add a harpy to the final fight.\n' +
    '**Level up.** The party reaches level 4 after the road (if they began at 3), and level 5 at the end.\n' +
    yearNote('in Mother Nettle’s chimney: a warm glow in the soot. Pulling it out ends her stronger glamour at once.'),
  npcs: [
    {
      key: 'mrsdale',
      name: 'Mrs Dale',
      role: 'Housekeeper of Ashby Hall',
      race: 'Human',
      attitude: 'Friendly',
      location: 'ashby',
      appearance: 'Black dress, keys at her waist, a stern face that softens only when she thinks nobody is looking.',
      personality: 'Strict, fair, fiercely protective of “her” servants.',
      secrets: 'She pays 30 gp each, and quietly adds her own savings: “Bring them all home.”',
    },
    {
      key: 'ellie',
      name: 'Ellie Croft',
      role: 'A kitchen maid',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'road',
      appearance: 'Fourteen, red-cheeked, a bunch of violets in her apron pocket.',
      personality: 'Brave and bossy. Her mother is a washerwoman in Thornby.',
      secrets: 'Her best friend Kit is one of the missing. She will try to go after her alone.',
    },
    {
      key: 'nettle',
      name: 'Mother Nettle',
      role: 'A green hag (villain)',
      race: 'Hag',
      attitude: 'Hostile',
      location: 'cottage',
      appearance: 'Under her glamour, whoever you most want to see. In truth: green skin, nettle hair, long cracked fingers, an apron covered in flour.',
      personality: 'Loving, smothering, possessive. She believes she is good for the children.',
      secrets: 'She cannot stand to hear a child say “you’re not my mother”: the words hurt her (1d10 psychic damage each time, once per child).',
    },
    {
      key: 'kit',
      name: 'Kit Moss',
      role: 'A missing servant',
      race: 'Human',
      attitude: 'Friendly',
      location: 'cottage',
      appearance: 'Fifteen, thin and pale, smiling a fixed smile.',
      personality: 'Charmed and dreamy: “I’m home. Mum made cake.”',
      secrets: 'Underneath, she is terrified. Ellie’s voice can reach her (Advantage on any check to break the charm).',
    },
  ],
  locations: [
    { key: 'ashby', name: 'Ashby Hall', type: 'Great house', description: 'A grand house of honey-coloured stone with a hundred windows and forty servants.' },
    { key: 'road', name: 'The Hollin Road', type: 'Road', description: 'A muddy road through Hollin Wood to the village of Thornby, lined with primroses.' },
    { key: 'wood', name: 'Hollin Wood', type: 'Forest', parent: 'road', description: 'Holly and old hazels, thick and dark, full of nettles.' },
    { key: 'cottage', name: 'Mother Nettle’s Cottage', type: 'Cottage', parent: 'wood', description: 'A pretty thatched cottage with smoke curling from the chimney and roses round the door. Up close, the roses are nettles.' },
    { key: 'thornby', name: 'Thornby', type: 'Village', description: 'A little village of cottages round a church, where mothers wait at the gates.' },
  ],
  monsters: [
    { key: 'worg', srd: 'worg', name: 'Nettle’s Worg' },
    { key: 'harpy', srd: 'harpy', name: 'Hag-Daughter' },
    { key: 'nettle', srd: 'green-hag', name: 'Mother Nettle' },
    { key: 'shrub', srd: 'awakened-shrub', name: 'Nettle Bush' },
  ],
  items: [
    leaf('Mothering Sunday', 'once per day, you can touch a frightened or charmed creature and end that condition on it.'),
    { key: 'cake', name: 'Simnel Cake', type: 'Food', rarity: 'Mundane', description: 'A rich fruit cake with eleven marzipan balls on top. Very heavy. Bill will not let anyone else carry it.' },
    { key: 'cloak', name: 'Cloak of Protection', srd: 'cloak-of-protection' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'wolves',
      name: 'Wolves on the Road',
      location: 'road',
      difficulty: 'Medium',
      monsters: [{ m: 'worg', count: 3 }],
      setup: 'Three worgs step out of the trees ahead and behind, trying to drive the group off the road and into the wood.',
      tactics: 'They target the servants, not the heroes, trying to scatter them. They retreat when two are down.',
    },
    {
      key: 'nettles',
      name: 'The Nettle Path',
      location: 'wood',
      difficulty: 'Easy',
      monsters: [
        { m: 'shrub', count: 4 },
        { m: 'harpy', count: 1 },
      ],
      setup: 'The path to the cottage is lined with nettle bushes that move. A harpy sings from a branch overhead.',
      tactics: 'The harpy sings to lure the servants into the nettles; the bushes lash anyone who comes near.',
    },
    {
      key: 'cottage-fight',
      name: 'Mother Nettle',
      location: 'cottage',
      difficulty: 'Hard',
      monsters: [
        { m: 'nettle', count: 1 },
        { m: 'harpy', count: 1 },
        { m: 'worg', count: 1 },
      ],
      npcs: ['nettle', 'kit'],
      setup: 'Mother Nettle sits by the fire with the three children at her feet. Her last worg sleeps on the hearth; a harpy perches on the roof beam.',
      tactics: 'Nettle uses illusions and stays close to the children, using them as shields. If the children all say “you’re not my mother”, she flees.',
      treasure: ['cloak', 'healing'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Road',
      scenes: [
        {
          id: 'setoff',
          title: 'Mothering Sunday Morning',
          location: 'ashby',
          npcs: ['mrsdale', 'ellie'],
          read: [
            'The servants’ hall of Ashby Hall is full of excitement: shoes polished, best bonnets on, posies of violets picked at dawn. It is Mothering Sunday, the one day of the year they may go home.',
            'Mrs Dale draws you aside. “Three of ours set off for Thornby yesterday. Their mothers sent word this morning. They never arrived.” She looks at the four young faces waiting by the door. “Walk these ones home. Please.”',
          ],
          notes: 'Introduce the four servants. Mrs Dale knows the road goes through Hollin Wood, and that old folk say “never take a cake from a stranger in Hollin”.',
          checks: [{ skill: 'Intelligence (History)', dc: 12, text: 'Old tales of “Mother Nettle”, who takes in lost children and loves them to death.' }],
          items: ['cake'],
          next: [{ label: 'Set off', to: 'road' }],
        },
        {
          id: 'road',
          title: 'The Hollin Road',
          location: 'road',
          npcs: ['ellie'],
          encounter: 'wolves',
          read: ['The road is muddy and lined with primroses. The servants sing as they walk. Then the birds go quiet, and a long grey shape steps out of the trees ahead.'],
          notes: 'After the fight, the party finds the missing servants’ violets trampled at the roadside, and big paw prints leading into the wood.',
          checks: [{ skill: 'Wisdom (Survival)', dc: 12, text: 'Three sets of small footprints, walking calmly, led by something with very long feet.' }],
          next: [{ label: 'Keep going', to: 'mothers' }],
        },
        {
          id: 'mothers',
          title: 'Three Mothers',
          location: 'road',
          npcs: ['ellie'],
          read: ['Round the bend, three women wait at the side of the road with open arms. “Ellie! Tom! Bill! Oh, my darlings, we came to meet you!”'],
          notes:
            'Mother Nettle’s illusions, wearing the servants’ mothers’ faces. They try to lead the servants into the wood. Seeing through them: Investigation DC 14 (they leave no footprints) or Hester asking her mother a question only she would know.\n' +
            'If the party is fooled, one servant (Hester) is led away and the party must follow.',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 14, text: 'The mothers leave no footprints, and their shawls do not move in the wind.' }],
          next: [{ label: 'Into the wood', to: 'nettlepath' }],
        },
      ],
    },
    {
      title: 'Part 2: Mother Nettle',
      scenes: [
        {
          id: 'nettlepath',
          title: 'The Nettle Path',
          location: 'wood',
          npcs: ['ellie'],
          encounter: 'nettles',
          read: ['Deep in the wood, a path of nettles leads toward a thread of chimney smoke. Somewhere above, a sweet voice is singing a lullaby you almost remember.'],
          notes: 'Ellie insists on coming: “Kit’s my best friend.” She is useful later.',
          next: [{ label: 'The cottage', to: 'cottage' }],
        },
        {
          id: 'cottage',
          title: 'Mother Nettle’s Cottage',
          location: 'cottage',
          npcs: ['nettle', 'kit'],
          encounter: 'cottage-fight',
          read: ['The cottage is warm and smells of baking. By the fire three thin children sit eating cake, smiling. A woman in a floury apron looks up at you, and she has your mother’s face. “There you are,” she says. “I’ve been waiting for you for ever so long.”'],
          notes:
            'Each hero makes the glamour save (see How to run it). The children are charmed; Ellie can reach Kit. Pulling the leaf from the chimney ends the glamour.\n' +
            'If Nettle is beaten or flees, the children wake, starving and weeping.',
          items: ['leaf'],
          next: [{ label: 'Home to Thornby', to: 'home' }],
        },
        {
          id: 'home',
          title: 'Home',
          location: 'thornby',
          npcs: ['ellie', 'kit'],
          read: ['The church bells of Thornby are ringing for evening as you come out of the wood. At every cottage gate a woman is waiting, and one by one the children break into a run.'],
          notes: 'The mothers feed the party until they cannot move. Bill finally hands over the simnel cake. Mrs Dale’s reward is waiting at the Hall. The end. The party reaches level 5.',
          next: [],
        },
      ],
    },
  ],
}

/** A gentle one-shot for level 1. */
export const flowerForMum: Adventure = {
  id: 'flower-for-mum',
  holiday: 'mothers-day',
  format: 'One-shot',
  title: 'A Flower for Mum',
  tagline: 'The rarest flower in the valley, a grumpy bog, and a very big frog.',
  levels: '1',
  players: '2–5',
  length: '1 short session (about 2–3 hours)',
  pitch:
    'Ma Bramble runs the Hedgehog Inn and mothers half the village. This Mothering Sunday, she is ill in bed with a fever, and the herbalist says only one thing will cure it: ' +
    'a moonpetal, a silver flower that grows on the island in the middle of Gloomy Mere. Her children are too small to go. You are not.',
  background:
    'Moonpetals grow only on the little island in Gloomy Mere, guarded by nothing worse than a family of giant frogs, a wasp nest and an old, cranky **will-o’-wisp** that is mostly bluster. ' +
    'The will-o’-wisp is lonely and loves riddles; answer one and it lights the way.',
  running:
    'A gentle first adventure, good for young players or a first session. Nobody needs to die. Let players solve things with kindness as well as swords.\n' +
    '**Scaling.** For 2 players, use one giant frog and one wasp. The wisp never fights to the death.',
  npcs: [
    {
      key: 'bramble',
      name: 'Ma Bramble',
      role: 'Innkeeper of the Hedgehog Inn',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'inn',
      appearance: 'Round and rosy, even with a fever; propped up on pillows, giving orders.',
      personality: 'Warm, bossy, impossible to keep in bed.',
      secrets: 'She gives everyone a free meal for life if they save her, and a hug whether they do or not.',
    },
    {
      key: 'pip',
      name: 'Pip and Posy Bramble',
      role: 'Her children',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'inn',
      appearance: 'Six-year-old twins with muddy knees.',
      personality: 'Desperate to help. They try to follow the party.',
      secrets: 'They know a shortcut through the reeds (Advantage on the Survival check to cross the bog).',
    },
  ],
  locations: [
    { key: 'inn', name: 'The Hedgehog Inn', type: 'Inn', description: 'A cosy village inn with a crooked chimney and a hedgehog painted on the sign.' },
    { key: 'mere', name: 'Gloomy Mere', type: 'Lake', description: 'A misty lake ringed by reeds and bog, with a little island in the middle covered in silver flowers.' },
  ],
  monsters: [
    { key: 'frog', srd: 'giant-frog' },
    { key: 'wasp', srd: 'giant-wasp' },
    { key: 'wisp', srd: 'will-o-wisp', name: 'Old Flicker', notes: 'Uses Will-o’-Wisp statistics, but only fights if attacked, and flees at half hit points. Loves riddles.' },
  ],
  items: [
    { key: 'moonpetal', name: 'Moonpetal', type: 'Herb', rarity: 'Uncommon', description: 'A silver flower that glows faintly. Brewed as tea, it cures any disease.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'reeds',
      name: 'The Reeds',
      location: 'mere',
      difficulty: 'Easy',
      monsters: [{ m: 'frog', count: 2 }],
      setup: 'Two giant frogs sit in the reeds by the shore, enormous and hungry.',
      tactics: 'They try to swallow the smallest character, then hop away. Throwing them food makes them lose interest.',
    },
    {
      key: 'island',
      name: 'The Wasps’ Island',
      location: 'mere',
      difficulty: 'Medium',
      monsters: [{ m: 'wasp', count: 2 }],
      setup: 'A papery wasp nest hangs over the moonpetal patch.',
      tactics: 'The wasps attack anyone picking flowers. Smoke makes them sleepy.',
      treasure: ['moonpetal', 'healing'],
    },
  ],
  chapters: [
    {
      title: 'Mothering Sunday',
      scenes: [
        {
          id: 'sick',
          title: 'Ma Bramble’s Fever',
          location: 'inn',
          npcs: ['bramble', 'pip'],
          read: ['The Hedgehog Inn is quiet for once. Upstairs, Ma Bramble is propped up in bed, red with fever, trying to do the accounts. Her twins look up at you with big wet eyes. “Can you get Mum a moonpetal? Please?”'],
          notes: 'The herbalist explains the moonpetal and where it grows. The twins try to come along; the party can let them (they are useful) or send them home.',
          next: [{ label: 'To Gloomy Mere', to: 'mere' }],
        },
        {
          id: 'mere',
          title: 'Gloomy Mere',
          location: 'mere',
          encounter: 'reeds',
          read: ['Mist lies thick on the mere. Reeds rustle, the bog squelches underfoot, and far out on the water, a little island glows silver.'],
          notes: 'Crossing the bog: Wisdom (Survival) DC 12, or someone falls in (wet, embarrassed, no harm). Then the frogs.',
          checks: [{ skill: 'Wisdom (Survival)', dc: 12, text: 'Find a safe path through the bog.' }],
          next: [{ label: 'Meet the wisp', to: 'wisp' }],
        },
        {
          id: 'wisp',
          title: 'Old Flicker',
          location: 'mere',
          read: ['A ball of pale light bobs out of the mist. “WHO DISTURBS THE MERE?” it booms, in a voice much too big for it. Then, quieter: “Do you know any riddles?”'],
          notes: 'Old Flicker lights a path across the water (stepping stones) for anyone who answers a riddle (“What has roots nobody sees, is taller than trees, up, up it goes, and yet never grows?” A mountain). Or tells him a new one.',
          next: [{ label: 'The island', to: 'island' }],
        },
        {
          id: 'island',
          title: 'The Moonpetal Island',
          location: 'mere',
          encounter: 'island',
          read: ['The island is carpeted with silver flowers. Above them, a nest the size of a barrel hums.'],
          notes: 'Pick a moonpetal and go home.',
          next: [{ label: 'Home', to: 'home' }],
        },
        {
          id: 'home',
          title: 'Moonpetal Tea',
          location: 'inn',
          npcs: ['bramble', 'pip'],
          read: ['By evening Ma Bramble is sitting up in bed, cheeks pink, drinking silver tea and already shouting orders down the stairs. The twins hand her a bunch of muddy violets. She cries.'],
          notes: 'Free meals for life. The end.',
          next: [],
        },
      ],
    },
  ],
}
