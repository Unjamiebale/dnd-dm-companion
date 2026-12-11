import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** St Andrew's Day campaign, levels 9–10. */
export const saltireStone: Adventure = {
  id: 'saltire-stone',
  holiday: 'st-andrews',
  format: 'Campaign',
  title: 'The Saltire Stone',
  tagline: 'The giants have taken the stone. Without it, the long night of winter will never end.',
  levels: '9–10',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'On St Andrew’s Day, the clans of the northern highlands gather at Dunmore to light the great beacon on the Saltire Stone, a standing stone carved with a white cross, and welcome the winter. ' +
    'This year, a frost giant war-band came down from the north the night before, pulled the stone out of the ground like a turnip, and carried it away over the sea. ' +
    'The snow has not stopped falling since.',
  background:
    'The Saltire Stone holds back the deep winter of the Frozen North. Without it, the snow will bury the highlands. **Jarl Hrimvald**, a **frost giant** king, has wanted it for a hundred years: ' +
    'with it planted in his own hall, his island of Kaldholm will become the gate of an endless winter.\n' +
    'He could not lift it until this year, when the St Andrew’s leaf of the Almanac fell into his hall and gave him the strength. The leaf is now wrapped around the stone, holding it in his power.\n' +
    'The party must cross the winter sea, survive Kaldholm, and bring the stone home before the end of the week.',
  running:
    '**The shape of it.** The beacon that won’t light (Scene 1); the clans’ quarrel (Scene 2); the crossing (Scene 3); Kaldholm (Scene 4); the Jarl’s hall (Scene 5); and bringing the stone home (Scene 6).\n' +
    '**The clans.** The highland clans blame each other. Uniting them (one success each with the three chiefs) gives the party a longship and crew. Failing means a fishing boat and a much harder crossing.\n' +
    '**Carrying the stone.** It weighs two tons. The giants carried it; the party will need magic, a sledge, the longship, or a friendly giant.\n' +
    '**Scaling.** For 3 characters, remove a winter wolf from each fight. For 5, add a frost giant to the hall.\n' +
    '**Level up.** The party reaches level 10 at the end.\n' +
    yearNote('wrapped around the Saltire Stone like a bandage. Taking it off frees the stone from the Jarl.'),
  npcs: [
    {
      key: 'eilidh',
      name: 'Eilidh MacAndrew',
      role: 'Keeper of the Stone',
      race: 'Human',
      attitude: 'Friendly',
      location: 'dunmore',
      appearance: 'A tall red-haired woman in a white and blue plaid, a claymore on her back.',
      personality: 'Fierce, proud, impatient with the quarrelling clans.',
      secrets: 'She knows the Stone’s old song, which makes it light as a feather for an hour when sung.',
    },
    {
      key: 'chiefs',
      name: 'The Three Chiefs',
      role: 'Clan chiefs',
      race: 'Human',
      attitude: 'Indifferent',
      location: 'dunmore',
      appearance: 'Old Ruaridh (bearded, deaf), Lady Morven (sharp, young), and Big Callum (a dwarf, very loud).',
      personality: 'Proud, stubborn, each sure the others let the giants through.',
      secrets: 'Each will help if the party wins a challenge: Ruaridh a tossing of the caber (Athletics DC 17), Morven a game of wits (Intelligence DC 16), Callum a drinking contest (Constitution DC 16).',
    },
    {
      key: 'hrimvald',
      name: 'Jarl Hrimvald',
      role: 'Frost giant king (villain)',
      race: 'Giant',
      attitude: 'Hostile',
      location: 'hall',
      appearance: 'Twenty-five feet of white-bearded giant in a crown of ice, with an axe as big as a boat.',
      personality: 'Proud, grim, a lover of old sagas and challenges.',
      secrets: 'He will accept a challenge of single combat. If his champion loses, he gives up the stone, by giants’ law.',
    },
    {
      key: 'astrid',
      name: 'Astrid',
      role: 'The Jarl’s daughter',
      race: 'Giant',
      attitude: 'Friendly',
      location: 'hall',
      appearance: 'A young frost giant, only eighteen feet tall, with braids and a curious face.',
      personality: 'Bored of winter, fascinated by small folk.',
      secrets: 'She hates her father’s plan; she wants to see summer. She will help the party sneak into the hall and carry the stone.',
    },
  ],
  locations: [
    { key: 'dunmore', name: 'Dunmore', type: 'Highland town', description: 'A stone town on a sea loch, its great beacon cold, a great hole where the Saltire Stone stood.' },
    { key: 'sea', name: 'The Winter Sea', type: 'Sea', description: 'A grey, heaving sea full of ice and storms, between the highlands and the Frozen North.' },
    { key: 'kaldholm', name: 'Kaldholm', type: 'Frozen island', description: 'A black and white island of glaciers and ice cliffs, home of the frost giants.' },
    { key: 'hall', name: 'Hrimvald’s Hall', type: 'Giant’s hall', parent: 'kaldholm', description: 'A great hall of ice and black timber, with the Saltire Stone planted in the middle of its floor.' },
  ],
  monsters: [
    { key: 'giant', srd: 'frost-giant', name: 'Frost Giant Raider' },
    { key: 'jarl', srd: 'frost-giant', name: 'Jarl Hrimvald' },
    { key: 'wolf', srd: 'winter-wolf' },
    { key: 'kelpie', srd: 'nightmare', name: 'Kelpie', notes: 'Uses Nightmare statistics, but its hooves splash cold water rather than fire (Cold damage) and it can swim at speed 60. A water-horse of the loch.' },
    { key: 'whale', srd: 'killer-whale' },
    { key: 'mammoth', srd: 'mammoth' },
  ],
  items: [
    leaf('St Andrew’s Day', 'you are immune to the effects of extreme cold, and once per day you can cast Wind Wall.'),
    { key: 'claymore', name: 'Frost Brand', srd: 'frost-brand' },
    { key: 'horn', name: 'Horn of Valhalla', srd: 'horn-of-valhalla' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'loch',
      name: 'The Kelpie',
      location: 'dunmore',
      difficulty: 'Medium',
      monsters: [{ m: 'kelpie', count: 2 }],
      setup: 'Two kelpies, drawn by the unnatural winter, rise from the loch and try to lure riders onto their backs.',
      tactics: 'Anyone who touches a kelpie sticks to it (Strength DC 15 to pull free) as it gallops into the loch.',
    },
    {
      key: 'crossing',
      name: 'The Winter Sea',
      location: 'sea',
      difficulty: 'Hard',
      monsters: [
        { m: 'whale', count: 2 },
        { m: 'giant', count: 1 },
      ],
      setup: 'A frost giant scout, riding an ice floe, harpoons the ship. Killer whales circle.',
      tactics: 'The giant throws ice; the whales ram the hull. If the ship is holed, the party has 5 rounds to patch it (Athletics or tools DC 15).',
      treasure: ['healing'],
    },
    {
      key: 'hall-fight',
      name: 'Hrimvald’s Hall',
      location: 'hall',
      difficulty: 'Deadly',
      monsters: [
        { m: 'jarl', count: 1 },
        { m: 'giant', count: 1 },
        { m: 'wolf', count: 2 },
      ],
      npcs: ['hrimvald', 'astrid'],
      setup: 'In his hall, the Jarl sits on a throne of ice beside the Saltire Stone, feasting with his champion. Winter wolves lie at his feet.',
      tactics: 'The Jarl and his champion fight in the open; the wolves breathe frost. A challenge of single combat (see the Jarl’s secrets) is an alternative.',
      treasure: ['claymore', 'horn'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Cold Beacon',
      scenes: [
        {
          id: 'beacon',
          title: 'St Andrew’s Eve',
          location: 'dunmore',
          npcs: ['eilidh'],
          encounter: 'loch',
          read: [
            'Snow falls on Dunmore, thick and silent. On the hill above the town, the beacon stands cold, and beside it, a great raw hole in the ground where the Saltire Stone stood for a thousand years. Giant footprints, each as long as a boat, lead down to the sea.',
            'Eilidh MacAndrew stands at the edge of the hole, her claymore on her back. “They took it,” she says. “And now the snow won’t stop.”',
          ],
          notes: 'Eilidh explains the stone. As she does, kelpies come out of the loch, drawn by the cold.',
          checks: [{ skill: 'Intelligence (History)', dc: 15, text: 'The Saltire Stone holds back the deep winter. The frost giants of Kaldholm have always wanted it.' }],
          next: [{ label: 'Gather the clans', to: 'clans' }],
        },
        {
          id: 'clans',
          title: 'The Three Chiefs',
          location: 'dunmore',
          npcs: ['chiefs', 'eilidh'],
          read: ['In the great hall of Dunmore, three clan chiefs are shouting at each other across a table. Each blames the others for the giants getting through.'],
          notes: 'Win the chiefs over (see their secrets). With all three, the party gets a longship and twenty warriors. Eilidh teaches them the Stone’s song.',
          next: [{ label: 'Cross the winter sea', to: 'crossing' }],
        },
        {
          id: 'crossing',
          title: 'The Winter Sea',
          location: 'sea',
          encounter: 'crossing',
          read: ['The longship plunges through grey waves taller than houses. Ice floes grind past. On one of them stands a giant with a harpoon.'],
          notes: 'Survive the crossing and reach Kaldholm.',
          next: [{ label: 'Land on Kaldholm', to: 'kaldholm' }],
        },
      ],
    },
    {
      title: 'Part 2: Kaldholm',
      scenes: [
        {
          id: 'kaldholm',
          title: 'Kaldholm',
          location: 'kaldholm',
          npcs: ['astrid'],
          read: ['Kaldholm rises out of the sea like a broken tooth: black cliffs, white glaciers, and at the top, a great hall smoking in the cold. On the shore, a young frost giant is skimming stones, and stops to stare at you.'],
          notes: 'Astrid can be befriended (Persuasion DC 14, or showing her something of summer: a flower, a song). She leads them into the hall by the back way.',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 14, text: 'Befriend Astrid.' }],
          next: [{ label: 'The Jarl’s hall', to: 'hall' }],
        },
        {
          id: 'hall',
          title: 'Hrimvald’s Hall',
          location: 'hall',
          npcs: ['hrimvald', 'astrid'],
          encounter: 'hall-fight',
          read: ['The Jarl’s hall is a forest of ice pillars around a fire the size of a house. In its centre stands the Saltire Stone, wrapped in a gold-edged page. On a throne of ice beside it, a giant king lifts his drinking horn. “Little ones,” he booms. “Have you come for a song, or a fight?”'],
          notes: 'Fight, or challenge him to single combat. Taking the leaf frees the stone; the Stone’s song makes it light enough to carry.',
          items: ['leaf'],
          next: [{ label: 'Bring the stone home', to: 'home' }],
        },
        {
          id: 'home',
          title: 'The Beacon Lit',
          location: 'dunmore',
          npcs: ['eilidh', 'chiefs', 'astrid'],
          read: ['On St Andrew’s night, the Saltire Stone stands on its hill again, and the great beacon roars into the sky. The snow stops. All across the highlands, answering beacons flare on every hilltop.'],
          notes: 'The clans feast the party for three days. If Astrid came along, she stays the winter and sees her first spring. The end. The party reaches level 10.',
          next: [],
        },
      ],
    },
  ],
}

/** A dark one-shot for level 11: what lives in the loch. */
export const beastOfTheLoch: Adventure = {
  id: 'beast-of-the-loch',
  holiday: 'st-andrews',
  format: 'One-shot',
  title: 'What Lies in Loch Dubh',
  tagline: 'The fishermen of Loch Dubh are all smiling. They have all been dreaming of the same thing.',
  levels: '11',
  players: '3–5',
  length: '1 long session (about 4 hours)',
  pitch:
    'The village of Kinloch Dubh is famous for two things: the best salmon in the highlands, and the beast that is said to live in the loch. This year, on St Andrew’s Day, the whole village walked into the water. ' +
    'They came back out an hour later, smiling. Now they are all building something on the shore, and none of them will say what.',
  background:
    'There is a beast in Loch Dubh: an **aboleth**, ancient as the mountains, sleeping in a drowned city at the bottom. It has woken, and enslaved the villagers with its mind. ' +
    'They are building it a great stone gate on the shore, through which it means to send its slaves out into the highlands.',
  running:
    'A horror one-shot for experienced players. The villagers are innocent and enslaved: fighting them is a tragedy. The aboleth can be fought in the water (very dangerous) or lured to the shore.\n' +
    '**Scaling.** For 3 characters, remove the chuul. For 5, add two more.',
  npcs: [
    {
      key: 'hamish',
      name: 'Hamish Gunn',
      role: 'A fisherman who wasn’t in the water',
      race: 'Human',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'A big man with one arm in a sling, terrified.',
      personality: 'Gruff, frightened for his family.',
      secrets: 'He broke his arm the day before and couldn’t go in. His wife and daughter are enslaved.',
    },
  ],
  locations: [
    { key: 'village', name: 'Kinloch Dubh', type: 'Fishing village', description: 'A grey village at the head of a long, black loch between mountains.' },
    { key: 'loch', name: 'Loch Dubh', type: 'Loch', parent: 'village', description: 'A deep, black, freezing loch, with a drowned city at its bottom.' },
  ],
  monsters: [
    { key: 'aboleth', srd: 'aboleth', name: 'The Beast of Loch Dubh' },
    { key: 'chuul', srd: 'chuul' },
    { key: 'villager', srd: 'commoner', name: 'Enslaved Villager' },
  ],
  items: [
    { key: 'ring', name: 'Ring of Mind Shielding', srd: 'ring-of-mind-shielding' },
    { key: 'cloak', name: 'Cloak of the Manta Ray', srd: 'cloak-of-the-manta-ray' },
  ],
  encounters: [
    {
      key: 'shore',
      name: 'The Gate on the Shore',
      location: 'village',
      difficulty: 'Medium',
      monsters: [
        { m: 'villager', count: 12 },
        { m: 'chuul', count: 2 },
      ],
      npcs: ['hamish'],
      setup: 'The villagers build the stone gate; chuul guard them from the shallows.',
      tactics: 'The villagers grab and hold, not harm. The chuul paralyse.',
    },
    {
      key: 'deep',
      name: 'The Beast',
      location: 'loch',
      difficulty: 'Deadly',
      monsters: [
        { m: 'aboleth', count: 1 },
        { m: 'chuul', count: 1 },
      ],
      setup: 'The aboleth rises from the loch, or waits below in the drowned city.',
      tactics: 'It dominates the strongest hero and fights in the water. Destroying the gate makes it rise in fury.',
      treasure: ['ring', 'cloak'],
    },
  ],
  chapters: [
    {
      title: 'Loch Dubh',
      scenes: [
        {
          id: 'smiles',
          title: 'Everyone Is Smiling',
          location: 'village',
          npcs: ['hamish'],
          read: ['In Kinloch Dubh, every villager smiles at you. They smile as they haul stones from the quarry. They smile as they stack them by the loch. They smile, and smile, and nobody blinks.'],
          notes: 'Hamish finds the party and explains. The gate is nearly finished.',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 16, text: 'Mass domination. Something very old and very powerful.' }],
          next: [{ label: 'The gate', to: 'gate' }],
        },
        {
          id: 'gate',
          title: 'The Gate',
          location: 'village',
          npcs: ['hamish'],
          encounter: 'shore',
          read: ['On the shore, a great arch of black stone is rising, carved with symbols that hurt to look at. In the water at its foot, something large and armoured is waiting.'],
          notes: 'Destroying the gate (AC 17, 100 hit points) makes the aboleth rise.',
          next: [{ label: 'The beast rises', to: 'beast' }],
        },
        {
          id: 'beast',
          title: 'The Beast of Loch Dubh',
          location: 'loch',
          encounter: 'deep',
          read: ['The loch heaves. Out of the black water rises something huge, eel-like and ancient, three red eyes burning. A voice fills your head: “You are not welcome here.”'],
          notes: 'Kill it or drive it back into the deep. Its death frees every villager.',
          next: [{ label: 'Dawn', to: 'end' }],
        },
        {
          id: 'end',
          title: 'Waking Up',
          location: 'village',
          npcs: ['hamish'],
          read: ['The villagers stop smiling. They look at each other, and at the black arch, and at the loch, and they start to shake. Hamish hugs his wife and daughter so hard they can’t breathe.'],
          notes: 'The village pays what it can (300 gp) and keeps a light burning in the window for the party for the rest of their lives. The end.',
          next: [],
        },
      ],
    },
  ],
}
