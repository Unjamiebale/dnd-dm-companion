import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Burns Night campaign, levels 1–2. */
export const piperOfGlenbrae: Adventure = {
  id: 'piper-of-glenbrae',
  holiday: 'burns-night',
  format: 'Campaign',
  title: 'The Piper of Glenbrae',
  tagline: 'No piper, no haggis, and a witches’ ceilidh in the old kirk.',
  levels: '1–2',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'In the highland village of Glenbrae, the Bard’s Supper is the biggest night of winter: a feast in honour of the Ploughman Bard, ' +
    'with poems, whisky and the great haggis piped in to the table. But this year the piper has vanished, the haggis has run off over ' +
    'the moor (they do that here), and lights are dancing in the ruined kirk on the hill.',
  background:
    'Glenbrae honours **Robin Ayr, the Ploughman Bard**, who wrote the village’s favourite poems two hundred years ago. One tells of a farmer who ' +
    'stumbled on witches dancing in the haunted kirk and escaped only because witches cannot cross running water.\n' +
    'The poem was true. The witch-mother, **Old Cutty**, has slept under the kirk ever since. This winter, a torn leaf of the Almanac of Feasts ' +
    'blew into the kirk and woke her. She wants music for her ceilidh of the dead, so she took the best piper in the glen, **Hamish Laing**, ' +
    'and set him playing for her ghosts. Without his pipes, the village’s great haggis (a wild haggis, caught each autumn and fattened) slipped its pen and ran.\n' +
    'Cutty is too strong to fight. The way to win is the poem’s way: snatch Hamish mid-reel and race him over the Brig o’ Dun, the old bridge over the burn, before the witches catch you.',
  running:
    '**The shape of it.** The supper and the news (Scene 1); chasing the wild haggis across the moor for the feast and for clues (Scenes 2–3); ' +
    'the witches’ ceilidh in the kirk (Scene 4); the great chase to the bridge (Scene 5); and the supper at last (Scene 6).\n' +
    '**The chase.** Use a simple tally: the party needs 5 successes (Athletics, Acrobatics, Animal Handling with the pony, clever spells) before the witches get 3. ' +
    'Each failure lets a witch catch someone: one attack from a Hag-Sister. At the bridge, the witches stop dead.\n' +
    '**Scaling.** At level 1 or with 3 characters, use one fewer bog creature and only two Hag-Sisters in the chase. For 5 characters, add one of each.\n' +
    '**Level up.** The party reaches level 2 after the moor (if they started at 1), and level 3 at the end.\n' +
    yearNote('the wind that blew into the kirk and woke Old Cutty. It is pinned to her shawl, and comes away in the chase if anyone grabs it (DC 13 Dexterity).'),
  npcs: [
    {
      key: 'fiona',
      name: 'Fiona MacRae',
      role: 'Keeper of the Thistle Inn',
      race: 'Human',
      attitude: 'Friendly',
      location: 'inn',
      appearance: 'Red hair in a long plait, tartan apron, flour to the elbows.',
      personality: 'Brisk and loud, loves her village, hates excuses. Talks to the party as if they were her nephews.',
      secrets: 'She saw lights in the kirk last night and told nobody, “because folk would laugh”. Hamish is her sweetheart.',
    },
    {
      key: 'dougal',
      name: 'Dougal the Shepherd',
      role: 'Old shepherd and storyteller',
      race: 'Dwarf',
      attitude: 'Friendly',
      location: 'inn',
      appearance: 'White beard tucked into his belt, a crook taller than he is, a dog called Bess.',
      personality: 'Slow and solemn; loves telling the Bard’s poems and will recite one at the slightest excuse.',
      secrets: 'He knows the kirk poem by heart, including the line that saves the party: “nae witch may cross the running burn.” His dog Bess can track the haggis.',
    },
    {
      key: 'hamish',
      name: 'Hamish Laing',
      role: 'The missing piper',
      race: 'Human',
      attitude: 'Friendly',
      location: 'kirk',
      appearance: 'Young and lanky, kilt and bonnet, eyes glazed, playing without stopping.',
      personality: 'Enchanted: he cannot stop playing until he is carried out of the kirk. Afterwards, shy and very grateful.',
      secrets: 'His pipes are enchanted now too: once a day, a reel on them gives everyone who hears it Advantage on their next Dexterity check.',
    },
    {
      key: 'cutty',
      name: 'Old Cutty',
      role: 'The witch-mother (villain)',
      race: 'Hag',
      attitude: 'Hostile',
      location: 'kirk',
      appearance: 'A tall woman in a short, ragged shift, hair like grey heather, dancing barefoot on the altar stone.',
      personality: 'Wild, laughing and proud of her dancing. She is delighted by brave dancers and furious at thieves.',
      secrets: 'She cannot cross running water. A character who joins her dance and impresses her (Dexterity (Performance) DC 15) can bargain for Hamish, but she will demand a lock of hair and a promise to dance again next year.',
    },
  ],
  locations: [
    { key: 'glen', name: 'Glenbrae', type: 'Highland village', description: 'Twenty stone cottages along a burn under a long purple hill, with a kirk ruin on top.' },
    { key: 'inn', name: 'The Thistle Inn', type: 'Inn', parent: 'glen', description: 'Low, smoky and crammed, with a long table laid for the supper and a portrait of the Bard over the fire.' },
    { key: 'moor', name: 'Glenbrae Moor', type: 'Moorland', parent: 'glen', description: 'Heather, bog and snow, cut by sheep paths and peat banks, with mist sitting in every hollow.' },
    { key: 'kirk', name: 'The Auld Kirk', type: 'Ruined church', parent: 'glen', description: 'Roofless walls on the hilltop, a broken bell, and graves leaning like drunk men. Tonight it is full of blue light and music.' },
    { key: 'brig', name: 'The Brig o’ Dun', type: 'Bridge', parent: 'glen', description: 'A single old stone arch over the rushing burn, so steep you have to climb it.' },
  ],
  monsters: [
    { key: 'haggis', srd: 'giant-badger', name: 'Wild Haggis', notes: 'Uses Giant Badger statistics. Round, shaggy, three short legs on one side so it runs round hills one way only. Fierce when cornered.' },
    { key: 'frog', srd: 'giant-frog', name: 'Bog Puddock' },
    { key: 'insects', srd: 'swarm-of-insects', name: 'Swarm of Midges' },
    { key: 'ghoul', srd: 'zombie', name: 'Dancing Dead', notes: 'Uses Zombie statistics. Old villagers from the graveyard, made to dance. They attack only those who stop the music.' },
    { key: 'sister', srd: 'cultist', name: 'Hag-Sister', notes: 'Uses Cultist statistics, with a speed of 40 feet. Cutty’s witch-daughters: they chase, grab and shriek. They cannot cross running water.' },
    { key: 'cutty', srd: 'green-hag', name: 'Old Cutty', notes: 'Uses Green Hag statistics. Too strong to fight at these levels; she stays in the kirk and sends her daughters after thieves.' },
  ],
  items: [
    leaf('Bard’s Night', 'you know every song and poem you have ever heard, and have Advantage on Charisma (Performance) checks.'),
    { key: 'pipes', name: 'Hamish’s Pipes', type: 'Instrument', rarity: 'Common', description: 'Once a day, a reel on these pipes gives every ally who hears it Advantage on their next Dexterity check.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'haggis-hunt',
      name: 'Cornering the Haggis',
      location: 'moor',
      difficulty: 'Easy',
      monsters: [{ m: 'haggis', count: 1 }],
      setup: 'The haggis is backed into a peat bank, snarling, every hair on end.',
      tactics: 'It fights until bloodied, then tries to run (always clockwise round the hill). A thrown sack, a net or a DC 12 Wisdom (Animal Handling) check catches it.',
    },
    {
      key: 'bog',
      name: 'The Bog Hollow',
      location: 'moor',
      difficulty: 'Medium',
      monsters: [
        { m: 'frog', count: 2 },
        { m: 'insects', count: 1 },
      ],
      setup: 'Half-frozen bog water, mist to the knee, and two huge eyes rising out of the peat.',
      tactics: 'The puddocks try to drag the smallest character into the bog; the midges blind whoever has a torch.',
    },
    {
      key: 'ceilidh',
      name: 'The Witches’ Ceilidh',
      location: 'kirk',
      difficulty: 'Hard',
      monsters: [
        { m: 'ghoul', count: 3 },
        { m: 'sister', count: 2 },
      ],
      npcs: ['cutty', 'hamish'],
      setup: 'The Dancing Dead spin in a ring round the altar; Hamish plays in the middle; Cutty dances on the altar stone; her daughters clap the beat.',
      tactics: 'Nobody attacks while the music plays. Stopping it, or grabbing Hamish, starts the fight; the Dancing Dead block the doors, and then the chase begins.',
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Supper Without a Piper',
      scenes: [
        {
          id: 'supper',
          title: 'The Bard’s Supper',
          location: 'inn',
          npcs: ['fiona', 'dougal'],
          read: [
            'The Thistle Inn is packed for the Bard’s Supper: tartan on every chair, a fire like a furnace, and a long table set for forty. At the head of it, an empty silver platter waits for the haggis. By the door, an empty stool waits for the piper.',
            'Fiona MacRae slams down a jug. “No piper. No haggis. And there are lights on the kirk hill again. Somebody,” and she looks straight at you, “is going to do something about it.”',
          ],
          notes:
            'Introduce the supper, the toast to the Bard, and Dougal reciting a poem (anyone who joins in with a verse earns a free drink and Dougal’s friendship).\n' +
            'Hooks: Fiona offers 15 gp each and free lodging; Dougal offers his dog Bess to track the haggis. Hamish was last seen walking up the kirk hill at dusk, “playing as if his life depended on it”.',
          checks: [
            { skill: 'Charisma (Performance)', dc: 10, text: 'Join in with a verse of the Bard’s poem.' },
            { skill: 'Intelligence (History)', dc: 12, text: 'The kirk poem: witches dancing in the kirk, and a farmer saved by the running burn.' },
          ],
          next: [{ label: 'After the haggis', to: 'moor' }],
        },
        {
          id: 'moor',
          title: 'The Haggis Hunt',
          location: 'moor',
          npcs: ['dougal'],
          encounter: 'haggis-hunt',
          read: ['The moor is silver in the moonlight. Bess the dog puts her nose down, wags once, and is off like a shot. Somewhere ahead, something round and furious is squealing.'],
          notes:
            'A merry chase and a short fight. Once the haggis is caught, Dougal points to the kirk on the hill: the lights are brighter, and music is drifting down. On the way back across the moor, the path runs through the bog hollow.',
          checks: [{ skill: 'Wisdom (Survival)', dc: 10, text: 'Follow Bess and the haggis tracks in the snow.' }],
          next: [{ label: 'Cross the bog', to: 'bog' }],
        },
        {
          id: 'bog',
          title: 'The Bog Hollow',
          location: 'moor',
          encounter: 'bog',
          read: ['The path dips into a hollow full of mist. The ground squelches. Then the ground blinks.'],
          notes: 'After the fight, the party finds Hamish’s bonnet caught in the heather, pointing straight up the kirk hill.',
          next: [{ label: 'Climb to the kirk', to: 'kirk' }],
        },
      ],
    },
    {
      title: 'Part 2: The Witches’ Ceilidh',
      scenes: [
        {
          id: 'kirk',
          title: 'The Auld Kirk',
          location: 'kirk',
          npcs: ['cutty', 'hamish'],
          encounter: 'ceilidh',
          read: [
            'Through the broken window, the kirk is full of blue fire. Dead men and women in rotten Sunday best spin round and round in a reel. In the middle, a young piper plays with his eyes shut, and on the altar stone a tall woman in a short shift dances like the wind.',
          ],
          notes:
            'Three ways in:\n' +
            '- **Sneak** (Stealth DC 13) and grab Hamish (Athletics DC 12 to carry him; he keeps playing).\n' +
            '- **Dance** with Cutty (Performance DC 15) and bargain (see her secrets).\n' +
            '- **Fight**: brave, but Cutty is far too strong. Let the party realise this fast.\n' +
            'However they get Hamish, the moment he leaves the kirk the chase is on.',
          checks: [
            { skill: 'Dexterity (Stealth)', dc: 13, text: 'Slip in among the dancers unseen.' },
            { skill: 'Dexterity (Performance)', dc: 15, text: 'Impress Old Cutty with your dancing.' },
          ],
          next: [{ label: 'Run for the bridge!', to: 'chase' }],
        },
        {
          id: 'chase',
          title: 'Run for the Brig!',
          location: 'brig',
          npcs: ['cutty'],
          read: [
            'Behind you the kirk door bursts open with a shriek. Witches pour down the hill, shawls flying, barefoot in the snow, faster than any human. Ahead, a long way down, you can hear the burn roaring under the old stone bridge.',
          ],
          notes:
            'Run the chase (see How to run it): 5 successes before the witches get 3. Cutty herself is the last to come, reaching for the hindmost runner. The leaf on her shawl can be snatched (DC 13 Dexterity) as she grabs.\n' +
            'At the bridge, the witches stop on the bank, screaming. Cutty laughs: “Next year, dancers.”',
          checks: [
            { skill: 'Strength (Athletics)', dc: 12, text: 'Run downhill through the snow carrying the piper.' },
            { skill: 'Dexterity (Acrobatics)', dc: 12, text: 'Leap a wall or a gully.' },
          ],
          items: ['leaf'],
          next: [{ label: 'Back to the supper', to: 'feast' }],
        },
        {
          id: 'feast',
          title: 'The Supper at Last',
          location: 'inn',
          npcs: ['fiona', 'dougal', 'hamish'],
          read: [
            'The Thistle Inn erupts as you come through the door with a piper, a haggis and a story. Hamish, shaking, lifts his pipes, and the haggis is piped in to the table in a blaze of candles.',
          ],
          notes:
            'Someone must address the haggis (a grand speech: Performance DC 12 for applause, a 1 means it escapes again). Fiona pays and kisses Hamish; Hamish gives the party his pipes.\n' +
            'The end. The party reaches level 3.',
          items: ['pipes', 'healing'],
          next: [],
        },
      ],
    },
  ],
}

/** A ghost story one-shot for level 4. */
export const cupOfKindness: Adventure = {
  id: 'cup-of-kindness',
  holiday: 'burns-night',
  format: 'One-shot',
  title: 'A Cup o’ Kindness',
  tagline: 'A blizzard, a bothy, and old friends who should have stayed forgotten.',
  levels: '4',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'A blizzard catches you on the high pass on Bard’s Night, and the only shelter is a stone bothy with a light in the window. ' +
    'Inside, a fire is lit, a table is laid for twelve, and an old man pours you a dram and asks you to stay for his friends. They will be along soon, he says. ' +
    'They come every year.',
  background:
    'Forty years ago, twelve friends from the mining village of Dunmuir got lost in a blizzard on this pass. Only one, **Alasdair Gow**, reached the bothy. ' +
    'The others died in the snow, a hundred yards away, calling for him; he had barred the door, afraid the storm would kill the fire.\n' +
    'Alasdair died of shame ten years later, but he never left: his ghost lays the table every Bard’s Night, and his friends come in from the storm as frozen dead, ' +
    'still angry. Each year they try to break in. Each year he bars the door. The party has walked into the middle of it.\n' +
    'The haunting ends when someone opens the door and welcomes the dead friends in, and Alasdair asks their forgiveness. The old song, “for auld acquaintance”, does it best.',
  running:
    'Spooky, sad, and short. The fight at the door is real, but every round the door holds, the dead get angrier and stronger (add a zombie). The best ending is not a victory but a welcome.\n' +
    '**Scaling.** For 3 characters, start with two frozen dead and one wight. For 5, add a specter.',
  npcs: [
    {
      key: 'alasdair',
      name: 'Alasdair Gow',
      role: 'An old man (a ghost)',
      race: 'Human',
      attitude: 'Friendly',
      location: 'bothy',
      appearance: 'An old miner in a tidy jacket, with frost in his beard that never melts.',
      personality: 'Hospitable, nervous, glances at the door constantly. Pours drinks nobody drinks.',
      secrets: 'He is a ghost and does not quite know it. If shown he is dead (DC 14 Insight to notice he casts no shadow; or a mirror), he breaks down and tells the truth.',
    },
    {
      key: 'ishbel',
      name: 'Ishbel Ross',
      role: 'Leader of the frozen dead',
      race: 'Human',
      attitude: 'Hostile',
      location: 'pass',
      appearance: 'A young woman in a white-crusted shawl, her lips blue, carrying a dead lantern.',
      personality: 'She was Alasdair’s sweetheart. Her anger is grief.',
      secrets: 'If the door is opened to her and Alasdair says sorry, she forgives him, and the dead sit down at the table and fade one by one at dawn.',
    },
  ],
  locations: [
    { key: 'pass', name: 'The High Pass', type: 'Mountain pass', description: 'A narrow road between peaks, buried in snow, the wind screaming through it.' },
    { key: 'bothy', name: 'The Bothy', type: 'Mountain shelter', parent: 'pass', description: 'One stone room, one door, one window, a fire and a long table laid for twelve with cups and a bottle.' },
  ],
  monsters: [
    { key: 'dead', srd: 'zombie', name: 'Frozen Dead', notes: 'Uses Zombie statistics, with immunity to Cold damage.' },
    { key: 'ishbel', srd: 'wight', name: 'Ishbel Ross', notes: 'Uses Wight statistics. She stops fighting if the door is opened to her and Alasdair apologises.' },
    { key: 'cold', srd: 'specter', name: 'Cold Breath', notes: 'Uses Specter statistics. The ghost of a miner who slips under the door.' },
  ],
  items: [
    { key: 'cup', name: 'The Kindness Cup', type: 'Wondrous item', rarity: 'Uncommon', description: 'A pewter quaich (two-handled cup). Anything drunk from it, shared between two people, ends one charm or fear effect on each of them. Once per day.' },
    { key: 'warmth', name: 'Ring of Warmth', srd: 'ring-of-warmth' },
  ],
  encounters: [
    {
      key: 'door',
      name: 'The Dead at the Door',
      location: 'bothy',
      difficulty: 'Hard',
      monsters: [
        { m: 'dead', count: 3 },
        { m: 'ishbel', count: 1 },
        { m: 'cold', count: 1 },
      ],
      npcs: ['ishbel', 'alasdair'],
      setup: 'Fists pound the door; faces press against the frosted window. The Cold Breath slides under the door first.',
      tactics: 'The dead batter the door (AC 15, 30 hit points). If it breaks they pour in. Each round the door holds, one more Frozen Dead arrives. If anyone opens the door and welcomes them, they stop.',
      treasure: ['cup', 'warmth'],
    },
  ],
  chapters: [
    {
      title: 'The Bothy',
      scenes: [
        {
          id: 'storm',
          title: 'The Storm',
          location: 'pass',
          read: ['The snow comes sideways, so hard you cannot see your own hands. Then, through a gap in the whirling white, a single yellow window.'],
          notes: 'Each character makes a DC 12 Constitution save against the cold (1 level of Exhaustion on a failure) before they reach the door. On the way, anyone with Perception DC 14 hears voices calling a name in the storm: “Alasdair!”',
          checks: [{ skill: 'Wisdom (Perception)', dc: 14, text: 'Voices in the storm, calling “Alasdair!”' }],
          next: [{ label: 'Knock on the bothy door', to: 'welcome' }],
        },
        {
          id: 'welcome',
          title: 'The Host',
          location: 'bothy',
          npcs: ['alasdair'],
          read: ['An old man opens the door, beaming. “Come in, come in! You’re early! The others are always late.” A fire roars. A table is laid for twelve. He pours you each a dram, and his hand shakes.'],
          notes:
            'Alasdair chats about the old days in Dunmuir, his friends, Ishbel. Let the party notice wrong things: the drinks never go down; he casts no shadow; frost on his beard; the date on a tin of tea is forty years old.\n' +
            'At midnight, the knocking starts.',
          checks: [
            { skill: 'Wisdom (Insight)', dc: 14, text: 'He is terrified of the door, and of the people he is “waiting for”.' },
            { skill: 'Intelligence (Investigation)', dc: 12, text: 'Old newspaper in the woodbox: “Eleven lost on the pass. One survivor.”' },
          ],
          next: [{ label: 'The knocking begins', to: 'door' }],
        },
        {
          id: 'door',
          title: 'The Dead at the Door',
          location: 'bothy',
          npcs: ['alasdair', 'ishbel'],
          encounter: 'door',
          read: ['Knock. Knock. KNOCK. A blue face presses to the window. “Alasdair,” says a woman’s voice, very gently. “Alasdair, open the door. We’re so cold.” The old man throws the bar across and leans on it, weeping.'],
          notes: 'Fight, or open the door. If the party gets Alasdair to face the truth and open the door himself, the dead come in quietly.',
          next: [{ label: 'Dawn', to: 'dawn' }],
        },
        {
          id: 'dawn',
          title: 'Auld Acquaintance',
          location: 'bothy',
          npcs: ['alasdair', 'ishbel'],
          read: ['Grey light comes through the window. The storm has stopped. Around the table, frost-white figures sit shoulder to shoulder, singing softly, and one by one they fade like breath on glass.'],
          notes: 'If the dead were welcomed, they leave the Kindness Cup on the table and Alasdair’s ghost goes with them, smiling. If they were destroyed, the bothy is silent and cold, and Alasdair is still there, laying the table for next year. The end.',
          next: [],
        },
      ],
    },
  ],
}
