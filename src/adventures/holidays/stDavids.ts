import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** St David's Day campaign, level 3. */
export const dragonsUnderTheHill: Adventure = {
  id: 'dragons-under-the-hill',
  holiday: 'st-davids',
  format: 'Campaign',
  title: 'The Dragons Under the Hill',
  tagline: 'A castle that falls down every night, and two dragons who will not stop fighting.',
  levels: '3',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'On the first of March the valley town of Llanfair wears daffodils in every buttonhole and leeks in every hat, and the lord of the valley ' +
    'is building a new castle on the hill to celebrate. But every night the walls fall down, and every morning the masons find them in rubble. ' +
    'The lord has offered a purse of gold to anyone who can find out why. The town’s oldest story says you already know.',
  background:
    'Under Dinas Goch, the red hill above Llanfair, lies a pool, and in the pool sleep two dragons: a red and a white. The old tale says they fought ' +
    'for a hundred years until a wise child had them sealed under the hill, and the red won and flew away.\n' +
    'The tale is nearly true. Two **wyrmlings**, a red called **Cochyn** and a white called **Iâwen**, were sealed in the pool long ago as eggs. ' +
    'The St David’s leaf of the Almanac fluttered down a crack into the pool and hatched them. Now they fight every night, and the hill shakes the castle down.\n' +
    'The lord’s steward, **Morgan Ddu**, wants the hill for himself: he has hired a hedge-mage who told him the castle needs “the blood of a fatherless child” ' +
    'in its foundations. He has grabbed an orphan, **Emrys**, a shepherd boy with the sight. Emrys knows what is really under the hill.',
  running:
    '**The shape of it.** St David’s Day in Llanfair and the falling walls (Scene 1); the steward’s plot and rescuing Emrys (Scenes 2–3); the way under the hill (Scene 4); ' +
    'the dragons’ pool (Scene 5); and the feast (Scene 6).\n' +
    '**The dragons.** A red wyrmling is very dangerous at level 3. The party does not need to kill either: they can drain the pool (the dragons wake fully and fly off), ' +
    'parley (both are young, proud and hungry), or turn them on Morgan’s men. Killing the white is easier and makes the red grateful; that is the old story’s ending.\n' +
    '**Scaling.** For 3 characters, the red wyrmling arrives bloodied from its fight with the white. For 5, add two guards to every fight with Morgan’s men.\n' +
    '**Level up.** The party reaches level 4 at the end.\n' +
    yearNote('in the dragons’ pool: it is what hatched them. Whoever lifts it out of the water can speak with both dragons in their own tongue for an hour.'),
  npcs: [
    {
      key: 'lord',
      name: 'Lord Rhodri ap Hywel',
      role: 'Lord of the valley',
      race: 'Human',
      attitude: 'Friendly',
      location: 'town',
      appearance: 'A big, tired man in green and white with a daffodil in his cap and plaster dust in his beard.',
      personality: 'Generous, stubborn, a little too trusting of his steward. Loves singing.',
      secrets: 'He wants the castle finished to honour his late wife, who loved the hill. He has no idea what Morgan is doing.',
    },
    {
      key: 'morgan',
      name: 'Morgan Ddu',
      role: 'The lord’s steward (villain)',
      race: 'Human',
      attitude: 'Hostile',
      location: 'hall',
      appearance: 'Thin, black-bearded, black-coated, with clean hands and a heavy key ring.',
      personality: 'Smooth and patient. Never raises his voice.',
      secrets: 'He wants the hill castle to fail so that the lord will hand him the valley lands to manage. He hired the mage Gwilym Hen, and he has Emrys locked in the old tithe barn.',
    },
    {
      key: 'emrys',
      name: 'Emrys',
      role: 'An orphan shepherd boy with the sight',
      race: 'Human',
      attitude: 'Friendly',
      location: 'barn',
      appearance: 'Ten years old, barefoot, a sheepskin jerkin and very old eyes.',
      personality: 'Calm, odd, honest. Speaks in riddles when frightened.',
      secrets: 'He dreams of the dragons. He knows the way under the hill: a sheep-track to a cave behind a waterfall.',
    },
    {
      key: 'gwilym',
      name: 'Gwilym Hen',
      role: 'A hedge-mage for hire',
      race: 'Human',
      attitude: 'Hostile',
      location: 'barn',
      appearance: 'Wild grey hair, a moth-eaten robe sewn with fake runes.',
      personality: 'A fraud, half a real wizard. Cowardly; switches sides for coin.',
      secrets: 'He knows his “blood of a fatherless child” is nonsense. He told Morgan what he wanted to hear.',
    },
    {
      key: 'cochyn',
      name: 'Cochyn',
      role: 'The red dragon',
      race: 'Dragon',
      attitude: 'Indifferent',
      location: 'pool',
      appearance: 'A red wyrmling the size of a pony, all elbows and teeth, smoke curling from his nose.',
      personality: 'Proud, quick to anger, quick to laugh. Wants to win and to fly.',
      secrets: 'He would rather be free than win. Promised sheep and an open sky, he will go.',
    },
  ],
  locations: [
    { key: 'town', name: 'Llanfair', type: 'Valley town', description: 'Whitewashed cottages along a river, a slate chapel, and daffodils in every window box.' },
    { key: 'hall', name: 'The Lord’s Hall', type: 'Manor', parent: 'town', description: 'A long timber hall hung with green and white banners, ready for the St David’s feast.' },
    { key: 'barn', name: 'The Old Tithe Barn', type: 'Barn', parent: 'town', description: 'A huge stone barn at the edge of town, locked, guarded, with a light burning inside.' },
    { key: 'hill', name: 'Dinas Goch', type: 'Hill', parent: 'town', description: 'A steep red hill crowned with half-built walls and heaps of rubble, a waterfall spilling down its side.' },
    { key: 'pool', name: 'The Dragons’ Pool', type: 'Cavern', parent: 'hill', description: 'A vast cavern under the hill around a steaming, freezing pool, half of it boiling and half of it ice.' },
  ],
  monsters: [
    { key: 'red', srd: 'red-dragon-wyrmling', name: 'Cochyn the Red' },
    { key: 'white', srd: 'white-dragon-wyrmling', name: 'Iâwen the White' },
    { key: 'guard', srd: 'guard', name: 'Steward’s Man' },
    { key: 'sergeant', srd: 'warrior-veteran', name: 'Sergeant Pryce' },
    { key: 'bats', srd: 'swarm-of-bats' },
  ],
  items: [
    leaf('St David’s Day', 'you can speak and understand Draconic, and dragons are Indifferent to you at first rather than Hostile.'),
    { key: 'shield', name: 'Dragon-Scale Shield', type: 'Armor (shield)', rarity: 'Uncommon', description: 'A shield faced with a shed red scale. While holding it you have Resistance to Fire damage.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'barn-fight',
      name: 'The Tithe Barn',
      location: 'barn',
      difficulty: 'Medium',
      monsters: [
        { m: 'guard', count: 3 },
        { m: 'sergeant', count: 1 },
      ],
      npcs: ['gwilym', 'emrys'],
      setup: 'Three guards and Sergeant Pryce dice on a barrel. Gwilym chants nonsense over a chalk circle where Emrys sits tied.',
      tactics: 'The guards fight; Gwilym hides and offers to change sides. Pryce surrenders if the others fall.',
      treasure: ['healing'],
    },
    {
      key: 'cave',
      name: 'Behind the Waterfall',
      location: 'hill',
      difficulty: 'Easy',
      monsters: [{ m: 'bats', count: 2 }],
      setup: 'The cave behind the waterfall is full of bats, stirred up by the dragons’ shaking.',
      tactics: 'They swarm whoever carries a light.',
    },
    {
      key: 'dragons',
      name: 'The Red and the White',
      location: 'pool',
      difficulty: 'Deadly',
      monsters: [
        { m: 'red', count: 1 },
        { m: 'white', count: 1 },
      ],
      npcs: ['cochyn'],
      setup: 'The dragons circle each other across the pool, one side boiling and one side frozen. Neither has noticed the party yet.',
      tactics: 'They fight each other unless the party attacks. If both turn on the party, it is Deadly; let clever play (the leaf, parley, draining the pool) win the day.',
      treasure: ['shield'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Falling Walls',
      scenes: [
        {
          id: 'feast-day',
          title: 'Dydd Gŵyl Dewi',
          location: 'town',
          npcs: ['lord', 'morgan'],
          read: [
            'Llanfair is yellow and green: daffodils in every window, leeks pinned to every cap, a choir singing in the chapel. On the red hill above the town, half-built castle walls stand against the sky, and as you watch, a whole tower slowly leans, and crumbles, and falls.',
            'Nobody even looks up. “Every night,” sighs a mason. “Every single night.”',
          ],
          notes:
            'The lord welcomes the party at the feast and offers 50 gp each to find out what is happening. Morgan Ddu is polite and suggests the party “not trouble themselves”; his man has the answer.\n' +
            'Rumours: the ground shakes at night; a boy called Emrys said “it’s the dragons” and has not been seen since; the steward has a new wizard.',
          checks: [
            { skill: 'Intelligence (History)', dc: 12, text: 'The old tale of the red and white dragons under a hill, found by a wise fatherless child.' },
            { skill: 'Wisdom (Insight)', dc: 14, text: 'Morgan Ddu wants the party gone.' },
          ],
          next: [{ label: 'Look for Emrys', to: 'search' }],
        },
        {
          id: 'search',
          title: 'Where Is Emrys?',
          location: 'town',
          npcs: ['morgan'],
          read: ['The shepherds’ cottages are empty, the sheep untended. An old woman spinning wool on a step watches you, and nods toward the tithe barn.'],
          notes:
            'Questioning townsfolk (Persuasion DC 12) or following Morgan (Stealth DC 13) leads to the barn. Morgan’s men were seen dragging “a sack that kicked”.',
          checks: [{ skill: 'Dexterity (Stealth)', dc: 13, text: 'Follow the steward to the tithe barn without being seen.' }],
          next: [{ label: 'The tithe barn', to: 'barn' }],
        },
        {
          id: 'barn',
          title: 'The Tithe Barn',
          location: 'barn',
          npcs: ['emrys', 'gwilym'],
          encounter: 'barn-fight',
          read: ['Through a gap in the barn doors: a chalk circle on the floor, candles, a wild-haired man in a robe of fake runes chanting very badly, and a small boy tied in the middle, looking straight at you.'],
          notes:
            'Freed, Emrys says: “The castle falls because the dragons are fighting. Under the hill. There’s a pool. I know the way.” Gwilym, caught, confesses that Morgan paid him to make the castle fail. That is enough proof for the lord, later.',
          next: [{ label: 'Up the hill with Emrys', to: 'waterfall' }],
        },
      ],
    },
    {
      title: 'Part 2: Under the Hill',
      scenes: [
        {
          id: 'waterfall',
          title: 'The Waterfall Cave',
          location: 'hill',
          npcs: ['emrys'],
          encounter: 'cave',
          read: ['Emrys leads you up a sheep-track to the waterfall and straight through it. Behind the water, a cave runs down into the hill, warm on one side and freezing on the other. The ground shudders. Something far below roars.'],
          notes: 'After the bats, the tunnel splits round a pillar: a hot passage and a cold one. Both lead to the pool.',
          next: [{ label: 'Down to the pool', to: 'pool' }],
        },
        {
          id: 'pool',
          title: 'The Dragons’ Pool',
          location: 'pool',
          npcs: ['cochyn', 'emrys'],
          encounter: 'dragons',
          read: ['A cavern as big as a chapel. In the middle, a round pool: half of it boiling, half of it frozen solid. Two young dragons, one red and one white, circle it, snapping and spitting fire and frost. Under the water, something gold glints.'],
          notes:
            'Options: fight; parley (with the leaf, or Emrys translating; Persuasion DC 14 with Cochyn); drain the pool (a sluice under the ice, Athletics DC 15); or lure both dragons to chase Morgan’s men.\n' +
            'If Cochyn goes free, he bursts out of the hilltop in a shower of rubble and flies west, roaring. The hill is quiet for good.',
          items: ['leaf'],
          next: [{ label: 'Back to the feast', to: 'feast' }],
        },
        {
          id: 'feast',
          title: 'The Feast of St David',
          location: 'hall',
          npcs: ['lord', 'emrys'],
          read: ['The hall is full of singing. When the lord hears your story, and Gwilym’s confession, he stands up very slowly and looks at his steward.'],
          notes:
            'Morgan is arrested (or flees, if you want him back later). The lord pays the reward and adopts Emrys as his ward. The castle is finished by summer, with a red dragon carved over the gate. The end. The party reaches level 4.',
          next: [],
        },
      ],
    },
  ],
}

/** A one-shot for level 7: a bardic contest and a demon judge. */
export const chairOfBards: Adventure = {
  id: 'chair-of-bards',
  holiday: 'st-davids',
  format: 'One-shot',
  title: 'The Chair of the Bards',
  tagline: 'The greatest song contest in the land, and one judge who eats the losers.',
  levels: '7',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'Every St David’s Day the great Eisteddfod is held at Caer Seren: three days of song, poetry and harp-playing, and the winner sits in the carved oak Chair ' +
    'of the Bards. This year three competitors have vanished overnight, and the prize Chair has been seen to move on its own. The organisers would like ' +
    'some discreet help, and perhaps someone to enter the contest.',
  background:
    'One of the three judges, the famous poet **Iolo Fardd**, is not Iolo. He is an **oni** who killed the real Iolo on the road and took his face. Every year ' +
    'he hunts a festival where proud people gather; he eats the losers who wander off in despair.\n' +
    'He is helped by a **doppelganger** who replaces each missing competitor so nobody notices. The real competitors are in the cellar under the hall, ' +
    'kept alive for later.',
  running:
    'A mystery with a big fight at the end. The party can investigate, or enter the contest themselves (and be tempted to lose on purpose to bait the oni).\n' +
    '**The contest.** Each entrant makes one Charisma (Performance) check. A total of 20 wins a round; the final needs 25 (allies can help with Inspiration and spells).\n' +
    '**Scaling.** For 3 characters, the doppelganger flees instead of fighting. For 5, add two gargoyles in the bell tower.',
  npcs: [
    {
      key: 'nesta',
      name: 'Nesta Wyn',
      role: 'Archdruid of the Eisteddfod',
      race: 'Elf',
      attitude: 'Friendly',
      location: 'hall',
      appearance: 'Tall, white-robed, a golden torc, an enormous laugh.',
      personality: 'Grand, warm, very worried about scandal.',
      secrets: 'She has noticed that the winning competitor from last year has never written again.',
    },
    {
      key: 'iolo',
      name: '“Iolo Fardd”',
      role: 'A judge (an oni in disguise)',
      race: 'Oni',
      attitude: 'Hostile',
      location: 'hall',
      appearance: 'A plump, elderly poet with a white beard and a velvet cap, very charming.',
      personality: 'Generous with praise, cruel in private. Eats a great deal.',
      secrets: 'He cannot recite any of the real Iolo’s poems correctly (Intelligence (History) DC 14 to notice).',
    },
    {
      key: 'gwen',
      name: 'Gwen Telyn',
      role: 'A harpist (missing)',
      race: 'Human',
      attitude: 'Friendly',
      location: 'cellar',
      appearance: 'Young, freckled, with harp-callused fingers.',
      personality: 'Plucky; has scratched a map of the cellar into the wall with a hairpin.',
      secrets: 'She saw “herself” walk out of the cellar door.',
    },
  ],
  locations: [
    { key: 'caer', name: 'Caer Seren', type: 'Castle town', description: 'A hilltop castle town filled with tents, stalls and singers for the great Eisteddfod.' },
    { key: 'hall', name: 'The Great Pavilion', type: 'Pavilion', parent: 'caer', description: 'A vast striped tent around a stage, with the carved oak Chair of the Bards on a dais.' },
    { key: 'cellar', name: 'The Undercroft', type: 'Cellar', parent: 'caer', description: 'Old vaulted cellars under the castle, cold and damp, with cages that once held hunting hawks.' },
  ],
  monsters: [
    { key: 'oni', srd: 'oni', name: '“Iolo Fardd”' },
    { key: 'double', srd: 'doppelganger', name: 'The Understudy' },
    { key: 'gargoyle', srd: 'gargoyle' },
    { key: 'chair', srd: 'animated-armor', name: 'The Chair of the Bards', notes: 'Uses Animated Armor statistics. The oni has charmed the great Chair to guard him. If its carved dragon is touched with the real Iolo’s poem, it stops.' },
  ],
  items: [
    { key: 'harp', name: 'Harp of the Eisteddfod', type: 'Wondrous item', rarity: 'Rare', description: 'A small gold harp. As an action, play it to cast Calm Emotions (save DC 15) once per day.' },
    { key: 'luck', name: 'Stone of Good Luck', srd: 'stone-of-good-luck-(luckstone)' },
  ],
  encounters: [
    {
      key: 'undercroft',
      name: 'The Undercroft',
      location: 'cellar',
      difficulty: 'Medium',
      monsters: [{ m: 'double', count: 1 }],
      npcs: ['gwen'],
      setup: 'The doppelganger, wearing Gwen’s face, comes down to feed the prisoners just as the party arrives.',
      tactics: 'It pretends to be a prisoner, then attacks the weakest-looking hero. It flees to warn the oni when bloodied.',
    },
    {
      key: 'final',
      name: 'The Final Round',
      location: 'hall',
      difficulty: 'Deadly',
      monsters: [
        { m: 'oni', count: 1 },
        { m: 'chair', count: 1 },
      ],
      npcs: ['iolo'],
      setup: 'In front of the whole crowd, the judge’s face splits into an ogre’s blue grin. The Chair of the Bards creaks to its feet.',
      tactics: 'The oni turns invisible and flies above the crowd, picking off heroes. The Chair blocks the stage steps. Nesta Wyn gets the crowd out in two rounds.',
      treasure: ['harp', 'luck'],
    },
  ],
  chapters: [
    {
      title: 'The Eisteddfod',
      scenes: [
        {
          id: 'arrive',
          title: 'Caer Seren',
          location: 'hall',
          npcs: ['nesta', 'iolo'],
          read: ['Caer Seren is a sea of tents. Harps are being tuned in every doorway, choirs warm up in the streets, and in the great pavilion the carved oak Chair of the Bards stands on its dais, waiting. Archdruid Nesta Wyn sweeps you into a side tent and lowers her voice.'],
          notes: 'Nesta explains: three competitors vanished, then turned up again “not themselves”. She offers 500 gp. Introduce the jolly judge “Iolo”, who is very interested in the party.',
          checks: [{ skill: 'Intelligence (History)', dc: 14, text: 'The judge misquotes Iolo Fardd’s most famous poem, his own poem.' }],
          next: [{ label: 'Investigate', to: 'investigate' }],
        },
        {
          id: 'investigate',
          title: 'Wrong Notes',
          location: 'caer',
          npcs: ['nesta'],
          read: ['The returned competitors sing perfectly. Too perfectly. The tenor who used to stammer now never draws breath.'],
          notes: 'Clues: the returned singers have no reflection in the harp-polish; they all left the cellar door; “Iolo” always takes losers for a “comforting walk”. Entering the contest (see How to run it) and losing a round makes the oni invite that hero for a walk: a trap the party can turn round.',
          checks: [
            { skill: 'Wisdom (Insight)', dc: 15, text: 'The returned tenor does not know his own mother’s name.' },
            { skill: 'Charisma (Performance)', dc: 20, text: 'Win a round of the contest.' },
          ],
          next: [{ label: 'Down to the undercroft', to: 'undercroft' }],
        },
        {
          id: 'undercroft',
          title: 'The Undercroft',
          location: 'cellar',
          npcs: ['gwen'],
          encounter: 'undercroft',
          read: ['Under the castle, behind a locked door, old hawk cages line a long vault. In them sit the real singers, thin and frightened. A young harpist points behind you and screams: “That’s me!”'],
          notes: 'Freeing the prisoners gives proof. Gwen, freed, offers to sing in the final as bait.',
          next: [{ label: 'The final round', to: 'final' }],
        },
        {
          id: 'final',
          title: 'The Final Round',
          location: 'hall',
          npcs: ['iolo', 'nesta'],
          encounter: 'final',
          read: ['The pavilion is packed to the poles. The last singer finishes. In the hush, the judge stands, smiling, and his smile keeps going, wider and wider, until it reaches his ears.'],
          notes: 'Defeat the oni, or drive him off. If the party wins, the crowd demands one of them take the Chair. The end.',
          next: [],
        },
      ],
    },
  ],
}
