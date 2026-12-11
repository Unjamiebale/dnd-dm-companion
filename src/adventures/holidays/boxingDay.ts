import type { Adventure } from '../types'
import { leaf } from './common'

/** Boxing Day campaign, levels 10–11: the end of the Year of Feasts. */
export const hollowKing: Adventure = {
  id: 'hollow-king',
  holiday: 'boxing-day',
  format: 'Campaign',
  title: 'The Hollow King',
  tagline: 'The day after Christmas is the one nobody remembers. He has come to eat it.',
  levels: '10–11',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'On Boxing Day morning, the people of Kettlewick wake up to find that it is still Christmas night. Then it is Christmas night again. The day after Christmas has gone: ' +
    'there is a grey gap where it should be, and through it, a cold wind blows from somewhere that has never had a holiday in its life.',
  background:
    'The **Hollow King** is a fey lord of the grey places between days: the hours nobody celebrates, the afternoons nobody remembers. He feeds on forgotten time. ' +
    'For a thousand years he has been kept out by the **Almanac of Feasts**, the book of the year’s festivals, kept in the Corn Hall at Kettlewick. ' +
    'Last Hogmanay he tore it apart, and every holiday since has gone wrong.\n' +
    'Boxing Day is the day he has always wanted most: the quiet day after the great feast, when people are tired and full and nobody minds losing a day. ' +
    'He has swallowed it whole, and from inside it, his **Grey Court** is spreading out into the world. If he holds Boxing Day until the New Year, he will start on the next one. And the next.\n' +
    'To beat him: go through the grey gap into the stolen day, cross the Grey Court, and face him on the Hollow Throne. The Almanac’s leaves are the weapon: each one is a day he cannot eat.',
  running:
    '**The Year of Feasts.** This is the last campaign of the year. If the party has played the holiday campaigns in order, they have up to nineteen leaves of the Almanac. ' +
    'Count them. **For each leaf the party carries, the Hollow King starts with 10 fewer hit points (to a minimum of half), and once per round, a hero holding a leaf can use its holiday’s gift against him.** ' +
    'Let each leaf matter: describe the feast it shows flaring with light.\n' +
    '**Playing it alone.** If this is the only holiday campaign the party has played, the Boxing Day leaf (found in Scene 3) and the people of Kettlewick give them the strength of 8 leaves. The Hollow King is a fey villain stealing a day; the backstory needs nothing else.\n' +
    '**The shape of it.** The day that never came (Scene 1); Kettlewick and the empty Almanac (Scene 2); the Boxing Day leaf (Scene 3); the Grey Market (Scene 4); ' +
    'the Hall of Forgotten Days (Scene 5); the Hollow Throne (Scene 6); and the Almanac mended (Scene 7).\n' +
    '**Scaling.** For 3 characters, remove one shadow from each fight. For 5, add a wraith to the final fight.\n' +
    '**Level up.** The party reaches level 11 after the Hall of Forgotten Days (if they began at 10), and level 12 at the end.',
  npcs: [
    {
      key: 'granny',
      name: 'Granny Thistle',
      role: 'The oldest woman in Kettlewick',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'hall',
      appearance: 'A tiny woman in a tartan shawl, sitting by the Corn Hall fire with an unlit pipe.',
      personality: 'Sharp, teasing, unafraid.',
      secrets: 'She has been keeping a list of every leaf the heroes found this year (if they played the Year of Feasts). She knows the old words to bind the Almanac: “As the Almanac goes, so goes the year.”',
    },
    {
      key: 'morag',
      name: 'Provost Morag Bell',
      role: 'Provost of Kettlewick',
      race: 'Human',
      attitude: 'Friendly',
      location: 'hall',
      appearance: 'Sixty, silver sash, pocket watch that has stopped.',
      personality: 'Organised, warm, increasingly frantic as her watch keeps going backwards.',
      secrets: 'She gives Boxing Day boxes to everyone in the town every year, and has done for forty years. They have all vanished.',
    },
    {
      key: 'clerk',
      name: 'The Grey Clerk',
      role: 'The Hollow King’s steward',
      race: 'Fey',
      attitude: 'Hostile',
      location: 'market',
      appearance: 'A thin grey man with no face, only a smooth blank, wearing spectacles anyway.',
      personality: 'Polite, precise, very boring. Loves paperwork.',
      secrets: 'He runs the Grey Market, where stolen days are traded. He can be bored into falling asleep (Performance DC 17, talking about something very dull).',
    },
    {
      key: 'king',
      name: 'The Hollow King',
      role: 'A grey fey lord (villain)',
      race: 'Fey',
      attitude: 'Hostile',
      location: 'throne',
      appearance: 'A tall grey figure in a moth-eaten crown, with a face like a smudged drawing. Wherever he stands, colours fade and sounds go quiet.',
      personality: 'Bored, polite and quietly cruel. He speaks of “dull days” with love, and of feasts with contempt.',
      secrets: 'He cannot stand joy. Laughter, singing and feasting in his presence hurt him (once per round, a hero who does something joyful deals him 1d10 psychic damage instead of acting).',
    },
  ],
  locations: [
    { key: 'town', name: 'Kettlewick', type: 'Market town', description: 'Grey stone houses round a cobbled square, a frozen river, and the Corn Hall with its clock tower. It is Christmas night, again.' },
    { key: 'hall', name: 'The Corn Hall', type: 'Hall', parent: 'town', description: 'A long hall hung with holly and lanterns, and by the door, the Almanac’s empty oak stand.' },
    { key: 'gap', name: 'The Grey Gap', type: 'Portal', parent: 'town', description: 'A long tear in the air over the frozen river, grey and soundless, with a cold wind blowing out of it.' },
    { key: 'market', name: 'The Grey Market', type: 'Fey market', description: 'An endless market in the grey, where stolen hours are bottled and sold by faceless traders.' },
    { key: 'forgotten', name: 'The Hall of Forgotten Days', type: 'Hall', parent: 'market', description: 'A vast hall of grey pillars, each one a forgotten day, with ghosts of afternoons drifting between them.' },
    { key: 'throne', name: 'The Hollow Throne', type: 'Throne room', parent: 'forgotten', description: 'A throne room with no walls, standing on nothing, where Boxing Day hangs above the throne like a captured sun.' },
  ],
  monsters: [
    { key: 'king', srd: 'rakshasa', name: 'The Hollow King', notes: 'Uses Rakshasa statistics, but he is fey rather than fiend, and his weakness is joy rather than piercing weapons wielded by good creatures (see his secrets).' },
    { key: 'shadow', srd: 'shadow', name: 'Lost Afternoon' },
    { key: 'wraith', srd: 'wraith', name: 'Grey Knight' },
    { key: 'stalker', srd: 'invisible-stalker', name: 'The Unnoticed' },
    { key: 'double', srd: 'doppelganger', name: 'Grey Trader' },
    { key: 'clerk', srd: 'mage', name: 'The Grey Clerk' },
  ],
  items: [
    leaf('Boxing Day', 'you can give away a gift once per day: the creature who receives it regains 2d8 hit points and has Advantage on its next roll.'),
    { key: 'almanac', name: 'The Almanac of Feasts', type: 'Wondrous item', rarity: 'Artifact', description: 'The great book of the year’s festivals, mended. While it is kept safe, every feast in the land is protected. It holds the leaves the party found, each showing its feast in tiny moving pictures.' },
    { key: 'crown', name: 'The Moth-Eaten Crown', type: 'Wondrous item', rarity: 'Very rare', description: 'The Hollow King’s crown. Once per day, the wearer can cast Time Stop. Each use, the wearer forgets one happy memory.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'gap-fight',
      name: 'The Grey Gap',
      location: 'gap',
      difficulty: 'Medium',
      monsters: [{ m: 'shadow', count: 6 }],
      setup: 'Lost afternoons pour out of the grey gap over the frozen river and into the town, draining the colour out of everything they touch.',
      tactics: 'They drift toward light and laughter, snuffing it out.',
    },
    {
      key: 'market-fight',
      name: 'The Grey Market',
      location: 'market',
      difficulty: 'Hard',
      monsters: [
        { m: 'clerk', count: 1 },
        { m: 'double', count: 3 },
        { m: 'stalker', count: 1 },
      ],
      npcs: ['clerk'],
      setup: 'The Grey Clerk catches the party trying to pass his market without a permit. Grey traders close in; the Unnoticed follows, invisible.',
      tactics: 'The traders take the faces of people the heroes love. The Clerk casts. The Unnoticed strikes from nowhere.',
      treasure: ['healing'],
    },
    {
      key: 'hall-fight',
      name: 'The Hall of Forgotten Days',
      location: 'forgotten',
      difficulty: 'Hard',
      monsters: [
        { m: 'wraith', count: 2 },
        { m: 'shadow', count: 4 },
      ],
      setup: 'Grey knights guard the long hall of forgotten days.',
      tactics: 'They drain life and raise the fallen as more lost afternoons. Remembering a day out loud (describing a happy memory, any check DC 15) makes a pillar glow and drives shadows back.',
    },
    {
      key: 'throne-fight',
      name: 'The Hollow Throne',
      location: 'throne',
      difficulty: 'Deadly',
      monsters: [
        { m: 'king', count: 1 },
        { m: 'wraith', count: 1 },
        { m: 'shadow', count: 2 },
      ],
      npcs: ['king'],
      setup: 'The Hollow King sits on his throne, Boxing Day hanging above him like a captured sun. He does not get up.',
      tactics: 'He casts and drains. The leaves the party carries weaken him (see How to run it). Joy hurts him (see his secrets). Defeated, he fades with a long, bored sigh.',
      treasure: ['crown'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Missing Day',
      scenes: [
        {
          id: 'again',
          title: 'Christmas Night, Again',
          location: 'town',
          read: [
            'You go to bed on Christmas night, full and happy. You wake up, and it is Christmas night. The same carols, the same crackers, the same last slice of cake. The church bell strikes midnight, and then it is Christmas night again.',
            'Out over the frozen river, the air has torn open. A long grey rip hangs there, soundless, and out of it blows a wind that smells of nothing at all.',
          ],
          notes: 'If the party played New Year’s campaign, they will recognise this feeling: a loop. The townsfolk do not notice. Anyone who touches the gap feels the colour drain out of their hands.',
          encounter: 'gap-fight',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 16, text: 'A whole day has been taken out of the year. The gap leads to where it went.' }],
          next: [{ label: 'The Corn Hall', to: 'hall' }],
        },
        {
          id: 'hall',
          title: 'The Empty Stand',
          location: 'hall',
          npcs: ['granny', 'morag'],
          read: ['In the Corn Hall, Granny Thistle sits by the fire beside the Almanac’s empty oak stand. She looks up as you come in. “There you are,” she says. “I wondered when he’d come for this one.”'],
          notes:
            'Granny Thistle remembers everything. She explains the Hollow King and the Almanac (if the party played the year, she counts their leaves aloud, delighted). The Provost’s Boxing Day boxes have all vanished. ' +
            'Granny knows the Boxing Day leaf fell in the town: “It’ll be where the boxes were.”',
          next: [{ label: 'Find the Boxing Day leaf', to: 'boxes' }],
        },
        {
          id: 'boxes',
          title: 'The Boxing Day Leaf',
          location: 'town',
          npcs: ['morag'],
          read: ['In the Provost’s cellar, where forty years of Boxing Day boxes have been packed, every shelf is empty, except one. On it, in a small plain box with a ribbon, lies a gold-edged page, showing tiny pictures of people giving gifts to the people who serve them.'],
          notes: 'The Boxing Day leaf. With it, the party can enter the grey gap without losing themselves (without a leaf, each hero must succeed on a DC 15 Wisdom save each hour in the grey or forget their name).',
          items: ['leaf'],
          next: [{ label: 'Into the grey', to: 'market' }],
        },
      ],
    },
    {
      title: 'Part 2: The Grey Court',
      scenes: [
        {
          id: 'market',
          title: 'The Grey Market',
          location: 'market',
          npcs: ['clerk'],
          encounter: 'market-fight',
          read: ['Through the gap, everything is grey: grey stalls, grey awnings, grey traders with no faces, selling bottles of grey light. Each bottle is labelled in neat handwriting: “A Wednesday in March, unremarkable.” “The afternoon after the funeral.” “Boxing Day, Kettlewick: reserved.”'],
          notes: 'The Grey Clerk wants a permit. Bore him to sleep, bribe him with a memory, or fight. Opening bottles releases forgotten hours: little bursts of colour and sound.',
          checks: [{ skill: 'Charisma (Performance)', dc: 17, text: 'Bore the Grey Clerk to sleep.' }],
          next: [{ label: 'The Hall of Forgotten Days', to: 'forgotten' }],
        },
        {
          id: 'forgotten',
          title: 'The Hall of Forgotten Days',
          location: 'forgotten',
          encounter: 'hall-fight',
          read: ['A hall of grey pillars stretches away for ever. Each pillar is a day nobody remembers. Ghosts of afternoons drift between them, half-shapes of people doing nothing in particular. At the far end, a light hangs in the air like a small sun, and beneath it sits a throne.'],
          notes: 'Remembering days out loud lights the pillars (see the encounter). If the party played the year, each leaf they carry shows its feast, and the pillars nearest them glow.',
          next: [{ label: 'The Hollow Throne', to: 'throne' }],
        },
        {
          id: 'throne',
          title: 'The Hollow King',
          location: 'throne',
          npcs: ['king'],
          encounter: 'throne-fight',
          read: ['The Hollow King does not rise. He looks at you over the arm of his grey throne with his smudged face, and sighs. “You again,” he says. “Do you know what you are fighting for? A day of leftovers. Cold turkey and a long walk. Nobody will remember it.” Above him, Boxing Day burns like a captured sun.'],
          notes: 'The final fight. Count the leaves (see How to run it). Joy hurts him: let the players sing, joke, feast. When he falls, Boxing Day breaks free and floods the grey with colour.',
          next: [{ label: 'The Almanac mended', to: 'mended' }],
        },
        {
          id: 'mended',
          title: 'Boxing Day',
          location: 'hall',
          npcs: ['granny', 'morag'],
          read: ['You step out of the gap onto the frozen river, and it is morning: a bright, cold, ordinary Boxing Day. People are walking off their dinners, children are playing with new toys in the snow, and in the Corn Hall, Granny Thistle has the Almanac’s stand ready.'],
          notes:
            'Granny Thistle binds the leaves into the Almanac with the old words. If the party gathered all twenty, the Almanac blazes gold and every feast of the next year is blessed. The Provost gives every hero a Boxing Day box, at last. The end of the Year of Feasts. The party reaches level 12.',
          items: ['almanac'],
          next: [],
        },
      ],
    },
  ],
}

/** A silly one-shot for level 1: the leftovers fight back. */
export const leftovers: Adventure = {
  id: 'leftovers',
  holiday: 'boxing-day',
  format: 'One-shot',
  title: 'Leftovers',
  tagline: 'Christmas dinner is over. It does not want to be eaten again.',
  levels: '1',
  players: '2–5',
  length: '1 short session (about 2 hours)',
  pitch:
    'It is Boxing Day at the Merry Goose, the biggest inn in town, and the larder is stuffed with leftovers: half a roast goose, a mountain of sprouts, and a great round Christmas pudding. ' +
    'The cook used the last of a wizard’s brandy to flame the pudding last night. This morning, the larder door is shaking.',
  background:
    'The wizard’s brandy brought the leftovers to life. The pudding, now a wobbly **ooze**, has taken charge of the larder and declared that no more food will be eaten in this inn. ' +
    'The sprouts roll like marbles; the goose carcass flaps about the kitchen. Nothing here is very dangerous, but everything is very silly.',
  running:
    'A short, silly one-shot, perfect after a big Christmas dinner, or for young players. Brandy butter hurts the pudding. Nobody needs to die: knocked-out heroes wake up covered in custard.\n' +
    '**Scaling.** For 2 players, use half the sprouts and give the pudding half its hit points.',
  npcs: [
    {
      key: 'cook',
      name: 'Mrs Bunting',
      role: 'The cook of the Merry Goose',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'inn',
      appearance: 'Round, red-faced, a ladle in one hand and a rolling pin in the other.',
      personality: 'Furious at her own leftovers. Shouts a lot.',
      secrets: 'She knows the pudding hates brandy butter: “Too rich, even for itself.”',
    },
  ],
  locations: [
    { key: 'inn', name: 'The Merry Goose', type: 'Inn', description: 'A big, cheerful inn with paper chains on the beams and a lot of sleepy guests.' },
    { key: 'larder', name: 'The Larder', type: 'Room', parent: 'inn', description: 'A long cold larder lined with shelves of leftovers, all of them wobbling.' },
  ],
  monsters: [
    { key: 'pudding', srd: 'ochre-jelly', name: 'The Christmas Pudding', notes: 'Uses Ochre Jelly statistics, with half its hit points. Brandy butter deals it 1d6 extra damage. When split by slashing damage, it becomes two smaller puddings.' },
    { key: 'sprouts', srd: 'swarm-of-insects', name: 'Rolling Sprouts', notes: 'Uses Swarm of Insects statistics. They roll underfoot: Dexterity DC 10 or fall Prone.' },
    { key: 'goose', srd: 'giant-goat', name: 'The Goose Carcass', notes: 'Uses Giant Goat statistics, but it flaps and pecks instead of charging.' },
  ],
  items: [
    { key: 'butter', name: 'Brandy Butter', type: 'Food', rarity: 'Common', description: 'A pot of brandy butter. Thrown, it hurts the pudding; eaten, it heals 1d4 hit points.' },
    { key: 'cracker', name: 'Magic Cracker', type: 'Wondrous item', rarity: 'Uncommon', description: 'Pull it with a friend. Whoever gets the bigger half gets a paper crown that gives Advantage on one roll today.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'kitchen',
      name: 'The Kitchen',
      location: 'inn',
      difficulty: 'Easy',
      monsters: [
        { m: 'sprouts', count: 1 },
        { m: 'goose', count: 1 },
      ],
      setup: 'Sprouts roll across the kitchen floor; the goose carcass flaps on the table.',
      tactics: 'The sprouts trip; the goose pecks. A big pot over the goose traps it.',
    },
    {
      key: 'larder-fight',
      name: 'The Pudding',
      location: 'larder',
      difficulty: 'Medium',
      monsters: [{ m: 'pudding', count: 1 }],
      setup: 'In the larder, the Christmas pudding sits on the top shelf, a sprig of holly on its head like a crown.',
      tactics: 'It oozes down and engulfs whoever is nearest. Brandy butter hurts it; slashing splits it into smaller puddings.',
      treasure: ['cracker', 'healing'],
    },
  ],
  chapters: [
    {
      title: 'Boxing Day',
      scenes: [
        {
          id: 'morning',
          title: 'The Morning After',
          location: 'inn',
          npcs: ['cook'],
          read: ['The Merry Goose is quiet on Boxing Day morning: guests asleep by the fire, paper hats on the floor. Then a crash from the kitchen, and Mrs Bunting comes running out with a rolling pin, shouting: “The leftovers! The leftovers are ALIVE!”'],
          notes: 'Mrs Bunting gives each hero a pot of brandy butter.',
          items: ['butter'],
          next: [{ label: 'Into the kitchen', to: 'kitchen' }],
        },
        {
          id: 'kitchen',
          title: 'The Kitchen',
          location: 'inn',
          encounter: 'kitchen',
          read: ['The kitchen floor is green with rolling sprouts. On the table, the remains of the Christmas goose are flapping their wings.'],
          notes: 'After the fight, a trail of custard leads to the larder.',
          next: [{ label: 'The larder', to: 'larder' }],
        },
        {
          id: 'larder',
          title: 'The Larder',
          location: 'larder',
          encounter: 'larder-fight',
          read: ['On the top shelf of the larder, a round brown Christmas pudding with a sprig of holly on top turns to face you. “NO MORE EATING,” it gurgles.'],
          notes: 'Defeat the pudding and the magic fades.',
          next: [{ label: 'Boxing Day lunch', to: 'lunch' }],
        },
        {
          id: 'lunch',
          title: 'Boxing Day Lunch',
          location: 'inn',
          npcs: ['cook'],
          read: ['By lunchtime the leftovers are back on their plates, perfectly ordinary, and Mrs Bunting makes the best bubble and squeak the Merry Goose has ever served.'],
          notes: 'Free lunch, and a cracker each. The end.',
          next: [],
        },
      ],
    },
  ],
}
