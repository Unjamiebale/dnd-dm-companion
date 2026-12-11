import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Valentine's campaign, level 2. */
export const heartsOfLarkspur: Adventure = {
  id: 'hearts-of-larkspur',
  holiday: 'valentines',
  format: 'Campaign',
  title: 'The Hearts of Larkspur',
  tagline: 'Love is in the air. So are tiny arrows.',
  levels: '2',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'The little river town of Larkspur is famous for its Sweethearts’ Fair: paper hearts on every door, a lovers’ bridge hung with ribbons, ' +
    'and secret cards slipped under doors. This year, people are falling madly in love with the wrong people: the baker with a scarecrow, ' +
    'the mayor with a goat. And everyone who does has a tiny pink feather stuck in them somewhere.',
  background:
    'The Sweethearts’ leaf of the Almanac landed in the hollow oak in Larkspur Wood, home of a vain satyr called **Pip Gallant**. The leaf whispered to him of ' +
    'the Hollow King’s grey year, and Pip decided to spoil the Sweethearts’ Fair for fun. He gathered a band of **sprites** and armed them with ' +
    'arrows dipped in a **Philter of Love** he brews from the leaf’s magic: whoever is hit falls in love with the first thing they see.\n' +
    'Pip’s real plan is pettier: Larkspur’s fair is crowned by the choosing of the Sweetheart Queen, and he wants the crown for the bridge troll’s ' +
    'cousin, a lonely ogre called **Grumph**, who once laughed at Pip. He means to shoot the whole fair at once from the bridge, make everyone love Grumph, ' +
    'and watch the town humiliate itself.\n' +
    'Grumph, it turns out, is not cruel, only lonely, and really does want to be loved.',
  running:
    '**The shape of it.** Arrive at the fair and see the chaos (Scene 1); investigate the love-struck (Scene 2); follow the sprites to the wood (Scenes 3–4); ' +
    'meet Grumph (Scene 5); stop Pip at the bridge during the crowning (Scene 6).\n' +
    '**Love arrows.** A character hit by a sprite’s arrow makes a DC 12 Wisdom save or is Charmed by the next creature they see for 1 hour (a fresh save at the end of each of their turns if that creature hurts them). Play it for laughs.\n' +
    '**Grumph** can be talked down, befriended, or even crowned honestly. The best ending gives him a friend.\n' +
    '**Scaling.** For 3 characters, use one fewer sprite per fight. For 5, add one.\n' +
    '**Level up.** The party reaches level 3 at the end.\n' +
    yearNote('in Pip’s hollow oak; he carries it in his waistcoat. It is the source of his philter.'),
  npcs: [
    {
      key: 'rosa',
      name: 'Mayor Rosa Fenwick',
      role: 'Mayor of Larkspur',
      race: 'Human',
      attitude: 'Friendly',
      location: 'fair',
      appearance: 'Stout, cheerful, a heart-shaped chain of office, and currently holding hands with a goat named Clover.',
      personality: 'Usually sensible. Today, writing poems to the goat. Embarrassed when cured.',
      secrets: 'Before the arrow, she was planning to offer 20 gp each to anyone who found out what was happening. When cured, she pays 40.',
    },
    {
      key: 'hob',
      name: 'Hob Tanner',
      role: 'The baker',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'fair',
      appearance: 'Floury, round, a pink feather in his hat, and his arm around a scarecrow in a wedding veil.',
      personality: 'Deliriously happy. Bakes heart-shaped buns for his “darling Mabel” (the scarecrow).',
      secrets: 'He saw a tiny winged person with a bow in the rafters of his bakery just before it happened.',
    },
    {
      key: 'pip',
      name: 'Pip Gallant',
      role: 'A vain satyr (villain)',
      race: 'Fey',
      attitude: 'Hostile',
      location: 'wood',
      appearance: 'Goat legs, a velvet waistcoat, curled horns with ribbons on them, and a set of panpipes.',
      personality: 'Charming, theatrical, petty. Cannot resist an audience or a compliment.',
      secrets: 'He carries the leaf in his waistcoat. Flattery (DC 14 Persuasion) makes him boast his whole plan. Beaten, he flees into the wood, and comes back later in the year if you want him to.',
    },
    {
      key: 'grumph',
      name: 'Grumph',
      role: 'A lonely ogre',
      race: 'Ogre',
      attitude: 'Indifferent',
      location: 'bridge',
      appearance: 'Huge, warty, wearing a clean shirt and a bunch of wilted flowers tucked behind one ear.',
      personality: 'Slow, sad, shy. Writes Valentine cards to the whole town every year and never sends them.',
      secrets: 'He does not know about Pip’s plan; Pip told him he would be “given a surprise”. Shown kindness, he helps the party against Pip.',
    },
  ],
  locations: [
    { key: 'town', name: 'Larkspur', type: 'River town', description: 'A small, pretty town of painted houses on a slow river, hung with ribbons and paper hearts.' },
    { key: 'fair', name: 'The Sweethearts’ Fair', type: 'Fair', parent: 'town', description: 'Stalls of cakes, flowers and trinkets on the green, a stage for the crowning, and a lot of very confused couples.' },
    { key: 'wood', name: 'Larkspur Wood', type: 'Forest', parent: 'town', description: 'Old oaks and holly, with a stream running through it and a huge hollow oak in the middle, hung with stolen ribbons.' },
    { key: 'bridge', name: 'The Lovers’ Bridge', type: 'Bridge', parent: 'town', description: 'An old stone bridge covered in ribbons and padlocks, with room underneath for something big to live.' },
  ],
  monsters: [
    { key: 'sprite', srd: 'sprite', name: 'Lovebug Sprite', notes: 'Uses Sprite statistics. Its arrows carry love philter (see How to run it) instead of poison.' },
    { key: 'pip', srd: 'satyr', name: 'Pip Gallant', notes: 'Uses Satyr statistics. Flees into the wood when bloodied.' },
    { key: 'grumph', srd: 'ogre', name: 'Grumph', notes: 'Uses Ogre statistics. Only fights if attacked first, or if Pip charms him.' },
    { key: 'swans', srd: 'giant-goat', name: 'Charmed Bull Goat', notes: 'Uses Giant Goat statistics. Clover the goat, very jealous of anyone near the Mayor.' },
  ],
  items: [
    leaf('Sweethearts’ Day', 'you have Advantage on saves against being Charmed, and you can tell at a glance whether two people are in love.'),
    { key: 'philter', name: 'Philter of Love', srd: 'philter-of-love' },
    { key: 'cards', name: 'Grumph’s Valentine Cards', type: 'Paper', rarity: 'Mundane', description: 'Forty handmade cards, one for every house in Larkspur, all unsent. They are lovely.' },
  ],
  encounters: [
    {
      key: 'goat',
      name: 'The Jealous Goat',
      location: 'fair',
      difficulty: 'Easy',
      monsters: [{ m: 'swans', count: 1 }],
      npcs: ['rosa'],
      setup: 'Clover the goat, charmed too, is desperately jealous of anyone who comes near the Mayor.',
      tactics: 'It charges anyone who talks to her. A DC 12 Animal Handling check, or a heart-shaped bun, calms it.',
    },
    {
      key: 'oak',
      name: 'The Hollow Oak',
      location: 'wood',
      difficulty: 'Medium',
      monsters: [{ m: 'sprite', count: 4 }],
      setup: 'The sprites guard the cauldron of pink philter at the foot of the hollow oak.',
      tactics: 'They fly high, shoot love arrows, and cheer whenever someone falls in love with a tree.',
    },
    {
      key: 'crowning',
      name: 'The Crowning',
      location: 'bridge',
      difficulty: 'Hard',
      monsters: [
        { m: 'pip', count: 1 },
        { m: 'sprite', count: 3 },
      ],
      npcs: ['pip', 'grumph'],
      setup: 'Pip stands on the bridge parapet with his panpipes; sprites hover over the crowd with arrows nocked, waiting for his signal.',
      tactics: 'Pip plays his pipes to charm the party and sends sprites to shoot the crowd. If Grumph is a friend, he wades in and grabs Pip.',
      treasure: ['philter'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: Lovestruck',
      scenes: [
        {
          id: 'fair',
          title: 'The Sweethearts’ Fair',
          location: 'fair',
          npcs: ['rosa', 'hob'],
          encounter: 'goat',
          read: [
            'Larkspur is pink. Paper hearts flutter from every window, and the green is crowded with stalls of cakes and flowers. A brass band plays something romantic, slightly too fast.',
            'Then you notice the couples. A blacksmith is serenading a horse trough. The baker is waltzing with a scarecrow in a veil. And the Mayor, in her heart-shaped chain, is reading poetry to a goat.',
          ],
          notes: 'Let the party wander and meet the love-struck. The goat attacks anyone who gets close to the Mayor. Every victim has a tiny pink feather stuck in their clothes.',
          checks: [
            { skill: 'Wisdom (Medicine)', dc: 12, text: 'Not illness: a charm. A tiny wound like a pinprick on each victim.' },
            { skill: 'Intelligence (Arcana)', dc: 13, text: 'Fey magic. A love philter, delivered by tiny arrows.' },
          ],
          next: [{ label: 'Investigate', to: 'clues' }],
        },
        {
          id: 'clues',
          title: 'Feathers and Arrows',
          location: 'town',
          npcs: ['hob'],
          read: ['A pink feather lies on the bakery floor. It is attached to an arrow no longer than your finger.'],
          notes:
            'Clues lead to the wood: Hob saw a winged figure in the rafters; children have seen “fairy lights” over the wood each night; the ribbon-seller says someone keeps stealing ribbons, and they turn up hung on the big oak.\n' +
            'A love arrow can be cured with a kiss of true affection from a friend (play it however you like) or by drinking cold river water while someone reads the victim’s own name backwards.',
          checks: [{ skill: 'Wisdom (Survival)', dc: 12, text: 'Tiny footprints and fallen feathers lead to the wood.' }],
          next: [{ label: 'Into Larkspur Wood', to: 'wood' }],
        },
        {
          id: 'wood',
          title: 'Larkspur Wood',
          location: 'wood',
          read: ['The wood is quiet but for the stream. Ribbons hang from branches, pink and red, leading deeper in like a trail of breadcrumbs.'],
          notes: 'An easy walk with a hazard: a ribbon trap (DC 13 Perception to spot) that snaps a character upside-down into a tree. The trail ends at the hollow oak.',
          checks: [{ skill: 'Wisdom (Perception)', dc: 13, text: 'Spot the ribbon snare before it springs.' }],
          next: [{ label: 'The hollow oak', to: 'oak' }],
        },
        {
          id: 'oak',
          title: 'The Hollow Oak',
          location: 'wood',
          encounter: 'oak',
          read: ['A huge hollow oak stands in a clearing, hung with a hundred stolen ribbons. At its foot, a cauldron of bubbling pink liquid. Little winged figures look up from it, and pick up their bows.'],
          notes:
            'After the fight, a captured sprite squeaks the plan: “Pip’s going to shoot everyone at the crowning, from the bridge, and make them all love the troll! The big one!” Inside the oak: Pip’s mirror, his love letters to himself, and a sketch of Grumph with “HA!” written on it.',
          next: [{ label: 'Find the “troll”', to: 'grumph' }],
        },
      ],
    },
    {
      title: 'Part 2: The Crowning',
      scenes: [
        {
          id: 'grumph',
          title: 'Under the Bridge',
          location: 'bridge',
          npcs: ['grumph'],
          read: ['Under the Lovers’ Bridge, among the reeds, sits an ogre in a clean shirt, carefully colouring in a paper heart with a stub of red chalk. He has made forty of them.'],
          notes:
            'Grumph is the “troll”. He is terrified of adventurers. If the party is kind (Persuasion DC 10, or just being nice), he shows them his cards and admits he has never sent one. If told Pip’s plan, he is heartbroken, then angry, and will help.',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 10, text: 'Calm Grumph down and make friends.' }],
          items: ['cards'],
          next: [{ label: 'The crowning begins', to: 'crowning' }],
        },
        {
          id: 'crowning',
          title: 'The Crowning of the Sweetheart',
          location: 'bridge',
          npcs: ['pip', 'grumph', 'rosa'],
          encounter: 'crowning',
          read: ['The whole town crowds onto the green beside the bridge. On the stage, the crown of roses waits. On the bridge above, a satyr in a velvet waistcoat lifts his panpipes, and the air fills with the hum of tiny wings.'],
          notes: 'Stop Pip. If he is beaten, the leaf drops from his waistcoat, and every love arrow’s charm in town ends at once.',
          items: ['leaf'],
          next: [{ label: 'Hearts mended', to: 'end' }],
        },
        {
          id: 'end',
          title: 'Hearts Mended',
          location: 'fair',
          npcs: ['rosa', 'grumph', 'hob'],
          read: ['The band strikes up again, slower this time. Couples untangle themselves, laughing. The baker apologises to the scarecrow.'],
          notes:
            'If Grumph is a friend, the party can deliver his forty cards. The town, touched, votes him Sweetheart of the year. The Mayor pays 40 gp each.\n' +
            'The end. The party reaches level 3.',
          next: [],
        },
      ],
    },
  ],
}

/** A darker one-shot for level 6. */
export const ladyOfStone: Adventure = {
  id: 'lady-of-stone',
  holiday: 'valentines',
  format: 'One-shot',
  title: 'The Lady of Stone',
  tagline: 'Every year she takes a Valentine. Every year he becomes a statue.',
  levels: '6',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'Every Valentine’s Eve for thirty years, a young man from the town of Thornwick has received an invitation, sealed in red wax, to dine at Greyveil Manor. ' +
    'Every year he goes. None has come back. This year’s card arrived for the miller’s son, and his mother has come to you.',
  background:
    'Lady **Isolde Greyveil** was once the most courted woman in the county. On her wedding day, her betrothed jilted her for another, and in her grief she bargained ' +
    'with a hag for a heart that would never break again. The hag gave her a heart of stone, and the eyes to match: she is now a **medusa**.\n' +
    'Each Valentine’s Eve she invites a young man to dine, hoping one will look at her with love and not fear. When they see her face, they turn to stone. Her gallery holds twenty-nine.\n' +
    'The curse can be broken: if someone looks at her truly (a reflection does not count) and does not flinch, she weeps, and her tears are the cure for stone. ' +
    'More practically, her gallery statues return to flesh if she dies, or if her tears touch them.',
  running:
    'A gothic one-shot: dinner with a monster, a gallery of the lost, and a terrible choice. The party can fight her (hard!), or try to end the curse (braver).\n' +
    '**Seeing her.** Use the medusa’s Petrifying Gaze as written. Characters who avert their eyes have Disadvantage on attacks. Mirrors and polished shields help.\n' +
    '**Scaling.** For 3 characters, remove the gargoyles. For 5 or level 7, add a third gargoyle and give Isolde 20 more hit points.',
  npcs: [
    {
      key: 'isolde',
      name: 'Lady Isolde Greyveil',
      role: 'The lady of the manor (a medusa)',
      race: 'Medusa',
      attitude: 'Indifferent',
      location: 'manor',
      appearance: 'A tall woman in a wedding dress gone grey with dust, a thick lace veil over her face. Under it, something moves.',
      personality: 'Courteous, lonely, sharp-tongued, desperate. She asks every guest the same question: “Could you love a monster?”',
      secrets: 'She will lift the veil at midnight. She hates what she is. If someone looks at her without flinching (DC 16 Wisdom save while choosing to look, Advantage for anyone who has spoken to her kindly), she weeps, and the curse breaks.',
    },
    {
      key: 'martha',
      name: 'Martha Pell',
      role: 'The miller’s widow',
      race: 'Human',
      attitude: 'Friendly',
      location: 'town',
      appearance: 'Grey, thin, holding a red-sealed card in both hands like a bird.',
      personality: 'Quiet, fierce, will not take no for an answer.',
      secrets: 'Her first husband was one of the statues, twenty-five years ago. She has never told her son.',
    },
    {
      key: 'tom',
      name: 'Tom Pell',
      role: 'This year’s guest',
      race: 'Human',
      attitude: 'Friendly',
      location: 'manor',
      appearance: 'Nineteen, flour in his hair, best coat, scared stiff.',
      personality: 'Brave in a foolish way: he insists on going, “because she asked nicely”.',
      secrets: 'He has gone ahead of the party. They must catch him before midnight.',
    },
  ],
  locations: [
    { key: 'town', name: 'Thornwick', type: 'Town', description: 'A grey market town at the foot of a wooded hill, hung with very few hearts this year.' },
    { key: 'manor', name: 'Greyveil Manor', type: 'Manor house', parent: 'town', description: 'A dark house in a dead rose garden, every window lit, a table laid for two in the great hall.' },
    { key: 'gallery', name: 'The Gallery of Suitors', type: 'Long gallery', parent: 'manor', description: 'A long room lit by candles, lined with twenty-nine stone statues of young men, each one holding flowers.' },
  ],
  monsters: [
    { key: 'isolde', srd: 'medusa', name: 'Lady Isolde Greyveil', notes: 'Uses Medusa statistics. She fights only if attacked, or if someone tries to leave with a statue.' },
    { key: 'gargoyle', srd: 'gargoyle', name: 'Rose Gargoyle' },
    { key: 'snakes', srd: 'swarm-of-venomous-snakes', name: 'Hedge Snakes' },
  ],
  items: [
    { key: 'tears', name: 'Vial of Isolde’s Tears', type: 'Potion', rarity: 'Rare', description: 'Three drops of a medusa’s tears. One drop returns a petrified creature to flesh.' },
    { key: 'shield', name: 'Arrow-Catching Shield', srd: 'arrow-catching-shield' },
  ],
  encounters: [
    {
      key: 'garden',
      name: 'The Dead Rose Garden',
      location: 'manor',
      difficulty: 'Medium',
      monsters: [
        { m: 'gargoyle', count: 2 },
        { m: 'snakes', count: 1 },
      ],
      setup: 'Two stone gargoyles perch on the gateposts, holding stone roses. The hedges hiss.',
      tactics: 'The gargoyles wait until the party is in the garden, then swoop. The snakes hide in the hedges along the path.',
    },
    {
      key: 'midnight',
      name: 'Midnight Unveiled',
      location: 'manor',
      difficulty: 'Deadly',
      monsters: [{ m: 'isolde', count: 1 }],
      npcs: ['isolde', 'tom'],
      setup: 'At midnight Isolde rises from the table and lifts her veil.',
      tactics: 'She uses her gaze on everyone, then her snakes and bow on whoever keeps fighting. If someone looks at her without flinching (see her secrets), she stops.',
      treasure: ['tears', 'shield'],
    },
  ],
  chapters: [
    {
      title: 'The Invitation',
      scenes: [
        {
          id: 'card',
          title: 'The Red Card',
          location: 'town',
          npcs: ['martha'],
          read: ['“He’s gone,” Martha Pell says. “My Tom. He went up the hill an hour ago in his best coat. I begged him.” She holds out a card sealed with red wax. In elegant writing: “Will you dine with me on Valentine’s Eve? I am so very lonely. — I.”'],
          notes: 'Martha tells the story of the invitations and the twenty-nine lost. She offers all she has: 100 gp. Locals know the house; nobody goes there.',
          checks: [{ skill: 'Intelligence (History)', dc: 13, text: 'Lady Isolde was jilted at the altar thirty years ago, and vanished. The invitations began the next year.' }],
          next: [{ label: 'Up the hill', to: 'garden' }],
        },
        {
          id: 'garden',
          title: 'The Dead Rose Garden',
          location: 'manor',
          encounter: 'garden',
          read: ['The roses in Greyveil’s garden are all dead, black and twisted, but they still smell sweet. The path leads past a stone fountain to the lit front door.'],
          notes: 'In the fountain lies a stone hand still holding a stone rose: a suitor who tried to run.',
          next: [{ label: 'Into the manor', to: 'dinner' }],
        },
        {
          id: 'dinner',
          title: 'Dinner for Two',
          location: 'manor',
          npcs: ['isolde', 'tom'],
          read: ['In the great hall, Tom Pell sits at a table laid for two, very pale. Opposite him, a woman in a grey wedding dress and a heavy lace veil turns her head toward you. “Oh,” she says softly. “More guests. How wonderful.”'],
          notes:
            'Isolde is gracious and invites the party to dine. Over dinner she asks each of them: “Could you love a monster?” She will lift her veil at midnight, an hour from now. The party can explore, talk, or try to get Tom out (she will not allow him to leave; if pressed, she summons the snakes).',
          checks: [
            { skill: 'Wisdom (Insight)', dc: 14, text: 'She does not want to hurt anyone. She wants someone not to be afraid.' },
            { skill: 'Intelligence (Arcana)', dc: 15, text: 'A hag’s bargain made her a medusa. Medusa tears can undo stone.' },
          ],
          next: [
            { label: 'Explore the gallery', to: 'gallery' },
            { label: 'Wait for midnight', to: 'midnight' },
          ],
        },
        {
          id: 'gallery',
          title: 'The Gallery of Suitors',
          location: 'gallery',
          read: ['Twenty-nine young men in stone, each holding flowers, each face caught in the moment of looking up. Some are smiling. Most are not. A plaque under each gives a name and a year.'],
          notes: 'One plaque reads “Edwin Pell”: Tom’s father. A diary on a side table tells Isolde’s story in her own words, ending: “Perhaps next year one will look at me and stay.” Reading it gives Advantage on the save to look at her without flinching.',
          next: [{ label: 'Midnight', to: 'midnight' }],
        },
        {
          id: 'midnight',
          title: 'Midnight',
          location: 'manor',
          npcs: ['isolde', 'tom'],
          encounter: 'midnight',
          read: ['The clock strikes. Isolde stands, and lifts her veil with trembling hands. “Look at me,” she whispers. “Please.”'],
          notes:
            '**If someone looks and does not flinch**, she weeps. The tears break the curse: she becomes a grey-haired woman again, and the vial of her tears can wake the statues.\n' +
            '**If she is killed**, the statues return to flesh, but she dies alone. Either way, Edwin Pell walks home to Martha. The end.',
          next: [],
        },
      ],
    },
  ],
}
