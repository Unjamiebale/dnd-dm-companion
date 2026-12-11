import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** May Day campaign, levels 5–6. */
export const greenManSleeps: Adventure = {
  id: 'green-man-sleeps',
  holiday: 'may-day',
  format: 'Campaign',
  title: 'The Green Man Sleeps',
  tagline: 'No blossom, no maypole, no May Queen. The wood itself has gone grey.',
  levels: '5–6',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'In Ashdown Vale, May Day belongs to the Green Man. Every year the May Queen walks into the Old Wood at dawn and comes back crowned with hawthorn blossom, and the maypole ' +
    'goes up, and summer begins. This year she walked in, and did not come back. The hawthorns are bare and grey. And something huge is moving among the trees.',
  background:
    'The **Green Man** is the vale’s ancient guardian, a **treant** as old as the hills. The May Day leaf of the Almanac fell into his branches, and its grey taint, the Hollow King’s mark, ' +
    'has sent him into a feverish nightmare. Now the Old Wood is turning grey around him, and his dreams are walking: **shambling mounds** of rotten leaves and awakened trees ' +
    'that attack anything warm.\n' +
    'The May Queen, **Rosie Ashe**, a young druid, went to wake him and was swallowed into his trunk. She is alive, holding back the grey from inside, but weakening.\n' +
    'To save the wood: reach the Green Man, survive his nightmares, and pull the leaf from his crown. Or, if all else fails, cut him down, which saves Rosie but kills the wood.',
  running:
    '**The shape of it.** May morning without a May Queen (Scene 1); the greying wood (Scene 2); the dryads’ grove (Scene 3); the barrow of the dreaming (Scene 4); ' +
    'the Green Man (Scene 5); and the maypole raised at last (Scene 6).\n' +
    '**The Green Man.** He is far too strong to beat at these levels. He starts with half his hit points (the fever has weakened him). Each round the party fights his dreams instead of him, he calms; ' +
    'climbing his trunk to the leaf takes Athletics DC 15 (two successes), while he lashes at climbers.\n' +
    '**Scaling.** For 3 characters, remove one shambling mound from each fight. For 5, add an awakened tree to each.\n' +
    '**Level up.** The party reaches level 6 after the barrow (if they began at 5), and level 7 at the end.\n' +
    yearNote('in the Green Man’s crown of branches, wrapped in grey moss.'),
  npcs: [
    {
      key: 'rosie',
      name: 'Rosie Ashe',
      role: 'The May Queen, a young druid',
      race: 'Human',
      attitude: 'Friendly',
      location: 'greenman',
      appearance: 'Seventeen, freckled, a white dress stained green, hawthorn twigs in her hair.',
      personality: 'Brave, stubborn, full of laughter even when frightened.',
      secrets: 'Inside the Green Man, she can speak to the party in dreams if they sleep in the wood.',
    },
    {
      key: 'jack',
      name: 'Jack-in-the-Green',
      role: 'A May Day dancer',
      race: 'Human',
      attitude: 'Friendly',
      location: 'vale',
      appearance: 'A man inside a tall cone of green leaves, dancing, though nobody else is.',
      personality: 'Never speaks except in rhyme. Never takes the leaves off.',
      secrets: 'He is the Green Man’s messenger, a little piece of him. He can lead the party through the greying wood safely, as long as he keeps dancing.',
    },
    {
      key: 'hazel',
      name: 'Hazel',
      role: 'A dryad',
      race: 'Fey',
      attitude: 'Indifferent',
      location: 'grove',
      appearance: 'A woman of bark and blossom, her blossom now grey and falling.',
      personality: 'Proud, frightened, angry at humans for “letting it happen”.',
      secrets: 'She knows the leaf is the cause. She will help anyone who heals her tree (Medicine or Nature DC 14, or a healing spell).',
    },
    {
      key: 'greenman',
      name: 'The Green Man',
      role: 'Guardian of the vale (dreaming)',
      race: 'Treant',
      attitude: 'Hostile',
      location: 'greenman',
      appearance: 'A great oak that walks, with a face of leaves and eyes like green lamps, now dim and grey.',
      personality: 'In his fever, he sees everyone as a woodcutter. Awake, he is kind, slow and wise.',
      secrets: 'Awake, he will give the party one gift each: a blessing of the wood.',
    },
  ],
  locations: [
    { key: 'vale', name: 'Ashdown Vale', type: 'Valley', description: 'A green valley of villages and orchards, with a maypole lying on the green waiting to be raised.' },
    { key: 'wood', name: 'The Old Wood', type: 'Ancient forest', description: 'Huge oaks and hawthorns, now turning grey from the heart outward.' },
    { key: 'grove', name: 'Hazel’s Grove', type: 'Grove', parent: 'wood', description: 'A ring of hazel trees round a spring, the trees half grey and dropping their leaves.' },
    { key: 'barrow', name: 'The Dreaming Barrow', type: 'Barrow', parent: 'wood', description: 'An old burial mound overgrown with grey roots, where the Green Man’s nightmares come out.' },
    { key: 'greenman', name: 'The Heart of the Wood', type: 'Clearing', parent: 'wood', description: 'A huge clearing where the Green Man stands, rooted, his branches grey and twitching.' },
  ],
  monsters: [
    { key: 'mound', srd: 'shambling-mound', name: 'Nightmare Mound' },
    { key: 'tree', srd: 'awakened-tree', name: 'Grey Tree' },
    { key: 'shrub', srd: 'awakened-shrub' },
    { key: 'greenman', srd: 'treant', name: 'The Green Man', notes: 'Uses Treant statistics, starting with half its hit points.' },
    { key: 'boar', srd: 'giant-boar', name: 'Grey Boar' },
  ],
  items: [
    leaf('May Day', 'you can speak with plants as the spell, at will, and flowers turn to face you.'),
    { key: 'crown', name: 'Hawthorn Crown', type: 'Wondrous item', rarity: 'Rare', description: 'A crown of living hawthorn blossom. While wearing it, you can cast Entangle once per day, and plants never hinder your movement.' },
    { key: 'staff', name: 'Staff of the Woodlands', srd: 'staff-of-the-woodlands' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'edge',
      name: 'The Grey Edge',
      location: 'wood',
      difficulty: 'Medium',
      monsters: [
        { m: 'boar', count: 2 },
        { m: 'shrub', count: 4 },
      ],
      setup: 'At the edge of the grey, the bushes come alive and two grey boars charge out of the undergrowth.',
      tactics: 'The boars charge; the shrubs claw at legs. Fire spreads quickly in the grey (and the dryads will not forgive it).',
    },
    {
      key: 'barrow-fight',
      name: 'The Dreaming Barrow',
      location: 'barrow',
      difficulty: 'Hard',
      monsters: [
        { m: 'mound', count: 2 },
        { m: 'tree', count: 1 },
      ],
      setup: 'Out of the barrow, the nightmares come: heaps of rotten leaves that walk, and a grey tree that tears itself out of the ground.',
      tactics: 'The mounds engulf; the tree blocks the barrow mouth. Inside the barrow lies the grave of the vale’s first May Queen, with treasure.',
      treasure: ['staff', 'healing'],
    },
    {
      key: 'heart',
      name: 'The Green Man',
      location: 'greenman',
      difficulty: 'Deadly',
      monsters: [
        { m: 'greenman', count: 1 },
        { m: 'mound', count: 1 },
      ],
      npcs: ['greenman', 'rosie'],
      setup: 'The Green Man stands in his clearing, groaning in his sleep. A nightmare mound rises at his roots as the party approaches.',
      tactics: 'He lashes at whoever is closest or climbing. The aim is to reach the leaf in his crown, not to kill him.',
      treasure: ['crown'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Grey Wood',
      scenes: [
        {
          id: 'mayday',
          title: 'May Morning',
          location: 'vale',
          npcs: ['jack'],
          read: [
            'It is May morning in Ashdown Vale, and nobody is dancing. The maypole lies on the green, its ribbons limp. The village girls who should be dressed in white are huddled by the well, and everyone is looking at the Old Wood, where the hawthorn blossom should be, and is not.',
            'And then, through the silent crowd, comes a man inside a cone of green leaves, dancing all alone. He stops in front of you, and points at the wood.',
          ],
          notes: 'The villagers explain: Rosie the May Queen went in at dawn and did not come back, and the wood is going grey. They offer 70 gp each. Jack-in-the-Green speaks only in rhyme: “The Green Man dreams, the Green Man grieves, a grey thing sleeps among his leaves.”',
          checks: [{ skill: 'Intelligence (Nature)', dc: 14, text: 'A blight, spreading from the heart of the wood outward. It is not natural.' }],
          next: [{ label: 'Into the wood', to: 'edge' }],
        },
        {
          id: 'edge',
          title: 'The Grey Edge',
          location: 'wood',
          npcs: ['jack'],
          encounter: 'edge',
          read: ['Where the wood turns grey, the birdsong stops. Leaves crunch like ash. The bushes are moving, and not in the wind.'],
          notes: 'If anyone sleeps in the wood, they dream of Rosie, who tells them: “There’s a grey page in his hair. Get it out. Don’t hurt him.”',
          next: [{ label: 'The dryad’s grove', to: 'grove' }],
        },
        {
          id: 'grove',
          title: 'Hazel’s Grove',
          location: 'grove',
          npcs: ['hazel'],
          read: ['A ring of hazel trees around a spring. A woman made of bark and blossom stands in the water, her blossom grey and falling around her like snow. “Humans,” she says. “Have you come to finish us?”'],
          notes: 'Heal Hazel’s tree and she tells them about the leaf and the barrow, where the Green Man’s nightmares come from: “Close the barrow, and his dreams grow quieter.”',
          checks: [{ skill: 'Wisdom (Medicine)', dc: 14, text: 'Cut away the grey and save the dryad’s tree.' }],
          next: [{ label: 'The barrow', to: 'barrow' }],
        },
      ],
    },
    {
      title: 'Part 2: The Heart of the Wood',
      scenes: [
        {
          id: 'barrow',
          title: 'The Dreaming Barrow',
          location: 'barrow',
          encounter: 'barrow-fight',
          read: ['A long mound overgrown with grey roots. Its stone door stands open, and out of it breathes a cold wind that smells of rot. Something is coming out.'],
          notes: 'Once the nightmares are beaten, sealing the barrow door (Athletics DC 15) means the Green Man’s fight has no extra mound.',
          next: [{ label: 'The heart of the wood', to: 'heart' }],
        },
        {
          id: 'heart',
          title: 'The Green Man',
          location: 'greenman',
          npcs: ['greenman', 'rosie'],
          encounter: 'heart',
          read: ['In the centre of the wood stands an oak as tall as a church, with a face in its bark. Its eyes are shut. Its branches twitch and moan, and through a split in its trunk you can see a girl in a white dress, holding back the grey with both hands.'],
          notes: 'Climb him, pull out the leaf, and the grey falls away. He wakes, and lets Rosie out. Cutting him down saves Rosie but the wood dies; play that ending as a heavy loss.',
          items: ['leaf'],
          next: [{ label: 'Raise the maypole', to: 'maypole' }],
        },
        {
          id: 'maypole',
          title: 'The Maypole',
          location: 'vale',
          npcs: ['rosie', 'jack', 'greenman'],
          read: ['By noon, the hawthorns are white with blossom from one end of the vale to the other. Rosie walks out of the wood crowned with flowers, and behind her, very slowly, a great oak walks to the edge of the trees to watch the maypole rise.'],
          notes: 'The party is asked to dance the ribbons. The Green Man gives each a blessing (a tiny acorn that grows into a sapling wherever it is planted, and while it lives the planter has Advantage on Survival checks). The end. The party reaches level 7.',
          next: [],
        },
      ],
    },
  ],
}

/** A darker one-shot for level 8: the hobby horse rides. */
export const theOss: Adventure = {
  id: 'the-oss',
  holiday: 'may-day',
  format: 'One-shot',
  title: 'The ’Oss',
  tagline: 'For four hundred years the hobby horse has danced through town. Tonight it rides.',
  levels: '8',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'In the harbour town of Polwenna, May Day is ’Oss Day: a dancer in a great black hobby horse costume whirls through the streets to drums and accordions, and if it catches you under its skirts, ' +
    'you have luck for a year. This year, the dancer inside the ’Oss died last night. And at dusk, the ’Oss came out to dance anyway.',
  background:
    'The ’Oss costume is old, older than the town remembers. Long ago a **night hag** bound a **nightmare** into it, so that every year it would carry the luck of the town. ' +
    'The bargain was simple: the ’Oss dances every May Day, or the hag takes the town’s luck for herself. The old dancer, **Jacca Trewin**, kept the bargain for fifty years. ' +
    'Now he is dead, and nobody else knew. The hag, **Granny Gwyth**, has come to collect, and the nightmare, unbound, is riding through Polwenna with a hunt of drowned sailors behind it.',
  running:
    'A night of chases, drums and dread. The town can be saved by finding a new dancer brave enough to wear the ’Oss for the rest of the night (one of the party?), or by destroying the hag and laying the nightmare to rest.\n' +
    '**Scaling.** For 3 characters, the drowned hunt has two fewer riders. For 5, add a second nightmare.',
  npcs: [
    {
      key: 'kerra',
      name: 'Kerra Trewin',
      role: 'The old dancer’s granddaughter',
      race: 'Human',
      attitude: 'Friendly',
      location: 'town',
      appearance: 'Twenty, a fisherman’s jersey, red eyes from crying, a drum on her back.',
      personality: 'Grieving and furious. She wants to wear the ’Oss herself.',
      secrets: 'Jacca told her the old words of the bargain, “for luck and for love”, but she never knew what they meant.',
    },
    {
      key: 'gwyth',
      name: 'Granny Gwyth',
      role: 'A night hag',
      race: 'Hag',
      attitude: 'Hostile',
      location: 'cove',
      appearance: 'A crooked old woman in a black shawl, with a voice like a creaking boat.',
      personality: 'Polite, terrible, a stickler for the letter of a deal.',
      secrets: 'If a new dancer puts on the ’Oss and dances until dawn, the bargain is renewed and she must leave, empty-handed. She will do anything to stop that.',
    },
  ],
  locations: [
    { key: 'town', name: 'Polwenna', type: 'Harbour town', description: 'Steep streets of whitewashed cottages tumbling down to a harbour, hung with green boughs and flags.' },
    { key: 'cove', name: 'Hag’s Cove', type: 'Sea cove', parent: 'town', description: 'A black-sanded cove under the headland, where the sea never quite goes out.' },
  ],
  monsters: [
    { key: 'nightmare', srd: 'nightmare', name: 'The ’Oss' },
    { key: 'hag', srd: 'night-hag', name: 'Granny Gwyth' },
    { key: 'drowned', srd: 'wight', name: 'Drowned Huntsman', notes: 'Uses Wight statistics. A drowned sailor riding a skeletal horse.' },
    { key: 'horse', srd: 'warhorse-skeleton' },
  ],
  items: [
    { key: 'oss', name: 'The ’Oss', type: 'Wondrous item', rarity: 'Very rare', description: 'A great black hobby horse of hoops and tarred canvas. Whoever dances in it from dusk to dawn on May Day gives the town a year of luck, and themselves Advantage on one roll of their choice each day for a year.' },
    { key: 'pearl', name: 'Pearl of Power', srd: 'pearl-of-power' },
  ],
  encounters: [
    {
      key: 'hunt',
      name: 'The Drowned Hunt',
      location: 'town',
      difficulty: 'Hard',
      monsters: [
        { m: 'nightmare', count: 1 },
        { m: 'drowned', count: 3 },
        { m: 'horse', count: 3 },
      ],
      setup: 'The ’Oss gallops down the harbour street wreathed in fire, three drowned riders behind it, drums beating from nowhere.',
      tactics: 'The riders ride people down. The ’Oss tries to trample anyone with a drum. If someone grabs the ’Oss and holds on (Athletics DC 16), it bucks but stops attacking.',
    },
    {
      key: 'cove-fight',
      name: 'Granny Gwyth',
      location: 'cove',
      difficulty: 'Hard',
      monsters: [
        { m: 'hag', count: 1 },
        { m: 'drowned', count: 1 },
      ],
      npcs: ['gwyth'],
      setup: 'Granny Gwyth sits on an upturned boat in the cove, counting the town’s luck like coins into a sack.',
      tactics: 'She turns invisible, puts heroes to sleep and haunts their dreams. She flees to the Gray Wastes if bloodied, swearing revenge.',
      treasure: ['pearl'],
    },
  ],
  chapters: [
    {
      title: '’Oss Night',
      scenes: [
        {
          id: 'dusk',
          title: 'Dusk on May Day',
          location: 'town',
          npcs: ['kerra'],
          read: ['Polwenna is hung with green boughs, but nobody is singing. The ’Oss’s dancer, old Jacca Trewin, died last night. As the sun touches the sea, every drum in town begins to beat on its own. And up at the stable, the ’Oss stands up.'],
          notes: 'Kerra tells what she knows. The town elders remember the old saying: “The ’Oss must dance, or the Granny comes.”',
          checks: [{ skill: 'Intelligence (Religion)', dc: 15, text: 'An old hag bargain. They can be renewed, but only by someone willing.' }],
          next: [{ label: 'The ’Oss rides', to: 'hunt' }],
        },
        {
          id: 'hunt',
          title: 'The Drowned Hunt',
          location: 'town',
          npcs: ['kerra'],
          encounter: 'hunt',
          read: ['Down the cobbles comes the ’Oss: black, huge, flames where its snapping jaws should be, and behind it three riders with seaweed in their hair, on horses made of bones.'],
          notes: 'Calm the ’Oss (see the tactics) and someone can put it on. Whoever wears it must dance until dawn while the hag tries to stop them.',
          next: [{ label: 'Find the hag', to: 'cove' }],
        },
        {
          id: 'cove',
          title: 'Hag’s Cove',
          location: 'cove',
          npcs: ['gwyth'],
          encounter: 'cove-fight',
          read: ['In the cove below the headland, an old woman in a black shawl sits on an upturned boat, counting little lights into a sack. “Fifty years,” she says. “I’ve waited fifty years for this.”'],
          notes: 'Defeating or driving off the hag returns the town’s luck. If the ’Oss is still unbound, it gallops into the sea and is gone for ever.',
          next: [{ label: 'Dawn', to: 'dawn' }],
        },
        {
          id: 'dawn',
          title: 'Dawn',
          location: 'town',
          npcs: ['kerra'],
          read: ['The sun comes up out of the sea. Somewhere in the town, a drum is still beating, and the ’Oss is still dancing, slower now, round and round the maypole.'],
          notes: 'Whoever danced until dawn keeps the ’Oss’s blessing. Kerra takes it on for next year. The end.',
          items: ['oss'],
          next: [],
        },
      ],
    },
  ],
}
