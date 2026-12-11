import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Hogmanay campaign, level 1: the start of the Year of Feasts. */
export const lastMinute: Adventure = {
  id: 'last-minute-of-the-year',
  holiday: 'new-year',
  format: 'Campaign',
  title: 'The Last Minute of the Year',
  tagline: 'Hogmanay in Kettlewick, and midnight will not come.',
  levels: '1',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'It is Hogmanay in the market town of Kettlewick, and everyone is crammed into the Corn Hall for the ceilidh: fiddles, reels, a bonfire ' +
    'in the square and the great clock ticking down to the New Year. You have a dance card, a cup of something hot, and no plans beyond midnight. ' +
    'Then the clock strikes twelve, a grey stranger tears a book in half, and the clock strikes eleven.',
  background:
    'Kettlewick keeps the **Almanac of Feasts**, an ancient book that holds the year’s festivals together. At the stroke of midnight on Hogmanay ' +
    'the **Hollow King**, a grey fey lord who feeds on days nobody celebrates, tore it apart. Its leaves scattered across the land, and the town fell into the gap ' +
    'between the years: the last hour of Hogmanay now repeats, over and over.\n' +
    'Only one thing can push Kettlewick into the New Year: the **first-footing**. By custom the first person over the Corn Hall threshold after midnight brings ' +
    'coal, salt, bread and a dram, and that luck carries the town into the year. This year’s first-footer, the tall, dark-haired carter **Tam Dunmore**, ' +
    'was snatched on his way into town by **greylings**, the Hollow King’s frost-sprites, and is held in the old quarry with his basket of gifts scattered.\n' +
    'The Hogmanay leaf of the Almanac blew into the clock tower and jammed the great clock. The greylings guard it.',
  running:
    '**The loop.** Each time the clock reaches midnight without a first-footer, everything resets to 11 p.m. Townsfolk forget; the party remembers. ' +
    'Wounds and spent spells stay spent (be kind: let them take a Short Rest’s benefit at each reset if a fight went badly). Each loop is one hour, ' +
    'so the party can do two or three things per loop. Let them fail a loop or two: that is the fun.\n' +
    '**What they must do.** Learn about first-footing (Scene 2), gather the four gifts (Scene 4), find and free Tam (Scenes 5–6), and get him over the Corn Hall ' +
    'threshold before the last stroke (Scene 8). Freeing the clock (Scene 3) is optional but makes the final run much easier: the clock then strikes slowly enough to finish.\n' +
    '**Scaling.** For 3 characters use one fewer greyling in each fight. For 5, add one.\n' +
    '**Level up.** The party reaches level 2 at the end.\n' +
    yearNote('jammed in the clock tower’s works, freezing Hogmanay in place. It was the first leaf to fall.'),
  npcs: [
    {
      key: 'morag',
      name: 'Provost Morag Bell',
      role: 'Provost (mayor) of Kettlewick',
      race: 'Human',
      attitude: 'Friendly',
      location: 'hall',
      appearance: 'Sixty, silver plaid sash, a voice built for calling dances, a pocket watch she checks constantly.',
      personality: 'Organised, warm, a little bossy. Hates disorder. In each new loop she is cheerfully unaware, and has to be convinced again (DC 12 Persuasion, easier with proof).',
      secrets: 'She keeps the key to the clock tower on her chain. She knows the Almanac lies on a stand in the hall, but has never read it.',
    },
    {
      key: 'granny',
      name: 'Granny Thistle',
      role: 'The oldest woman in town',
      race: 'Halfling',
      attitude: 'Friendly',
      location: 'hall',
      appearance: 'A tiny woman in a tartan shawl, sitting by the fire with a pipe she never lights.',
      personality: 'Sharp, teasing, superstitious. She is the only townsperson who half-remembers the loops: “Have we not had this reel already, dearie?”',
      secrets: 'She explains first-footing: a tall, dark stranger, first over the threshold after midnight, carrying coal (warmth), salt (flavour), bread (plenty) and a dram (good cheer). She knows Tam Dunmore was meant to do it this year and never arrived.',
    },
    {
      key: 'ewan',
      name: 'Ewan Fairlie',
      role: 'The clockmaker',
      race: 'Gnome',
      attitude: 'Friendly',
      location: 'tower',
      appearance: 'Goggles on his forehead, three pencils behind each ear, a cardigan full of small cogs.',
      personality: 'Nervous, brilliant, talks to the clock as if it were a horse. He is terrified of the greylings.',
      secrets: 'He knows the clock has stopped wrongly: “Something is in the escapement. Something cold.” He will lend the party his brass key-wrench (it gives Advantage on checks to work the clock).',
    },
    {
      key: 'tam',
      name: 'Tam Dunmore',
      role: 'The lost first-footer',
      race: 'Human',
      attitude: 'Friendly',
      location: 'quarry',
      appearance: 'Six and a half feet tall, black beard, a carter’s coat frosted white.',
      personality: 'Big, gentle, embarrassed to need rescuing. Very cold.',
      secrets: 'He lost his basket when the greylings took him. He will not go over the threshold without the four gifts: “It’s bad luck, and we’ve had enough of that.”',
    },
    {
      key: 'hollow',
      name: 'The Hollow King',
      role: 'A grey fey lord (the year’s villain)',
      race: 'Fey',
      attitude: 'Hostile',
      location: 'hall',
      appearance: 'A tall grey figure in a moth-eaten crown, with a face like a smudged drawing. Wherever he stands, colours fade.',
      personality: 'Bored, polite and quietly cruel. He speaks of “dull days” with love.',
      secrets: 'He cannot be fought here; he simply fades after tearing the Almanac. He will return through the year.',
    },
  ],
  locations: [
    {
      key: 'town',
      name: 'Kettlewick',
      type: 'Market town',
      description: 'Grey stone houses round a cobbled square, a frozen river, and the Corn Hall with its clock tower looking over everything.',
    },
    {
      key: 'hall',
      name: 'The Corn Hall',
      type: 'Hall',
      parent: 'town',
      description: 'A long hall hung with holly and lanterns, a band on a cart, long tables of black bun and shortbread, and the Almanac of Feasts on an oak stand by the door.',
    },
    {
      key: 'tower',
      name: 'The Clock Tower',
      type: 'Tower',
      parent: 'hall',
      description: 'Ninety steps of spiral stair up to a room of turning brass, ropes and dust, with the four great clock faces glowing like moons.',
    },
    {
      key: 'quarry',
      name: 'The Old Quarry',
      type: 'Quarry',
      parent: 'town',
      description: 'A half-mile out of town, a bowl of cut stone full of frozen pools, old winches and a collapsed cutters’ hut, all furred with grey frost.',
    },
  ],
  monsters: [
    { key: 'greyling', srd: 'goblin-minion', name: 'Greyling', notes: 'Uses Goblin Minion statistics. Frost-sprites of the Hollow King: grey, giggling and cold to touch. Fire makes them flee.' },
    { key: 'smirr', srd: 'goblin-boss', name: 'Smirr, the Greyling Captain', notes: 'Uses Goblin Boss statistics. Wears a crown of icicles. Surrenders when bloodied and offers to “trade the big man back”.' },
    { key: 'bats', srd: 'swarm-of-bats' },
    { key: 'hour', srd: 'shadow', name: 'Lost Hour', notes: 'Uses Shadow statistics. A shadow made of time nobody used. It fades away at the next stroke of the clock.' },
  ],
  items: [
    leaf('Hogmanay', 'you can’t be surprised during the hour before midnight, and once per day you can reroll an initiative roll.'),
    { key: 'wrench', name: 'Ewan’s Brass Key-Wrench', type: 'Tool', rarity: 'Mundane', description: 'A heavy brass wrench shaped like a key. Advantage on checks to work clockwork.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'tower-fight',
      name: 'Greylings in the Works',
      location: 'tower',
      difficulty: 'Easy',
      monsters: [
        { m: 'greyling', count: 4 },
        { m: 'bats', count: 1 },
      ],
      setup: 'The greylings sit in the clockwork like birds, licking frost off the gears. When the party climbs in they shriek, and the bats in the bell loft burst down.',
      tactics: 'Greylings throw icicles and dodge between the gears; anyone fighting on the moving cogs needs a DC 10 Dexterity save each turn or is knocked Prone. They flee from fire.',
    },
    {
      key: 'quarry-fight',
      name: 'Smirr’s Frost Camp',
      location: 'quarry',
      difficulty: 'Medium',
      monsters: [
        { m: 'smirr', count: 1 },
        { m: 'greyling', count: 4 },
      ],
      npcs: ['tam'],
      setup: 'Tam sits frozen to a cutting-block in the middle of the quarry, iced to the waist. Smirr lounges on the old winch, juggling one of Tam’s lumps of coal.',
      tactics: 'Greylings hold the high ledges; Smirr fights from the winch. When Smirr is bloodied he surrenders. Tam can be freed with fire, or a DC 12 Strength (Athletics) check.',
      treasure: ['healing'],
    },
    {
      key: 'final-run',
      name: 'The Last Stroke',
      location: 'town',
      difficulty: 'Easy',
      monsters: [{ m: 'hour', count: 2 }],
      setup: 'As the party brings Tam back across the square, two Lost Hours peel away from the shadows of the stalls to stop him reaching the door.',
      tactics: 'They go for Tam. Each stroke of the clock is one round; on the twelfth, if Tam is not over the threshold, the loop resets.',
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Hour That Repeats',
      scenes: [
        {
          id: 'ceilidh',
          title: 'The Hogmanay Ceilidh',
          location: 'hall',
          npcs: ['morag', 'granny', 'hollow'],
          read: [
            'The Corn Hall is roaring. A fiddler saws away on a cart, dancers spin through the Gay Gordons, and the smell of hot black bun and woodsmoke fills the air. Above the door, the great clock’s hand creeps toward twelve.',
            'The crowd counts down. On the first stroke of midnight the lanterns dim, and a tall grey figure in a crown is suddenly standing by the old book near the door. He smiles at nobody, and tears the book in half. Pages whirl into the night like snow. The clock strikes twelve, then, impossibly, eleven, and the fiddler starts the same reel again.',
          ],
          notes:
            'Let the party enjoy the party first: a dance (Dexterity (Performance) DC 10 to impress), a drinking contest, a chat with the Provost. Then midnight.\n' +
            'The Hollow King does not fight. If attacked, blows pass through him like mist, and he says: “Oh, don’t. Nobody will remember this hour. Nobody ever remembers the dull ones.” Then he fades.\n' +
            'At the reset, the party are where they stood at 11 p.m. (say, the door of the hall), and everyone else is back to the start of the night.',
          checks: [
            { skill: 'Intelligence (Arcana)', dc: 12, text: 'The torn book was a powerful festival relic; tearing it has trapped the town between the years.' },
            { skill: 'Wisdom (Perception)', dc: 10, text: 'Granny Thistle frowns at the fiddler: “Have we not had this one already?”' },
          ],
          next: [{ label: 'The loop begins', to: 'again' }],
        },
        {
          id: 'again',
          title: 'Eleven O’Clock, Again',
          location: 'hall',
          npcs: ['morag', 'granny'],
          read: [
            'Eleven o’clock. The fiddler starts the same reel. The same man spills the same drink on the same boots. Nobody else seems to notice anything at all.',
          ],
          notes:
            'This is the investigation hub, revisited at the start of each loop. What the party can learn:\n' +
            '- **Granny Thistle** half-remembers and explains first-footing (see her secrets). Tam Dunmore never came.\n' +
            '- **Provost Bell**, once convinced, gives them the tower key and tells them Tam was driving in from the quarry road.\n' +
            '- **The Almanac’s stand** is empty in every loop after the first; a few torn threads of gold binding hang from it.\n' +
            '- **The clock** is running fast: Ewan Fairlie is up the tower fussing.',
          checks: [
            { skill: 'Charisma (Persuasion)', dc: 12, text: 'Convince the Provost the night is repeating. Advantage if you predict the next thing that happens.' },
            { skill: 'Intelligence (History)', dc: 10, text: 'Recall what first-footing is, if Granny isn’t asked.' },
          ],
          next: [
            { label: 'Climb the clock tower', to: 'tower' },
            { label: 'Gather the gifts', to: 'gifts' },
            { label: 'Take the quarry road', to: 'road' },
          ],
        },
        {
          id: 'tower',
          title: 'The Clock Tower',
          location: 'tower',
          npcs: ['ewan'],
          encounter: 'tower-fight',
          read: [
            'The clock room is freezing. Grey frost furs every gear, and the great pendulum swings in jerks. Small grey shapes sit in the works, giggling, and up in the escapement a single gold-edged page flutters, caught in the teeth.',
          ],
          notes:
            'Ewan is hiding behind the winding drum. After the fight, freeing the leaf takes a DC 12 Dexterity (Sleight of Hand) or Intelligence check with tools (Advantage with Ewan’s wrench).\n' +
            'Freeing the leaf does not end the loop by itself (the town still needs its first-footer), but now the party keeps the leaf between loops, and the clock strikes slowly: the final run gets 2 extra rounds.',
          items: ['leaf', 'wrench'],
          next: [{ label: 'Back down to the hall', to: 'again' }],
        },
        {
          id: 'gifts',
          title: 'Coal, Salt, Bread and a Dram',
          location: 'town',
          npcs: ['granny'],
          read: ['The square is full of stalls lit by lanterns, the bonfire roaring in the middle. Somewhere in all this are the four gifts a first-footer must carry.'],
          notes:
            'Tam’s basket was scattered; replacements can be found in town, each with a small problem. Each loop the party keeps nothing they gathered unless they carry the leaf, so this is quickest after the tower.\n' +
            '- **Coal:** the coal merchant’s cart has one lump that never burns out; he wants a dance with someone first (Performance DC 10).\n' +
            '- **Salt:** the fishwife sells salt, but a cat has stolen the pouch (Animal Handling or Dexterity DC 12 to get it back).\n' +
            '- **Bread:** the baker’s last loaf is the prize in a tug-of-war (Strength (Athletics) DC 12).\n' +
            '- **A dram:** the innkeeper gives one free to anyone who can name a toast that makes him laugh (Charisma DC 10).',
          checks: [
            { skill: 'Charisma (Performance)', dc: 10, text: 'Win the coal with a dance.' },
            { skill: 'Strength (Athletics)', dc: 12, text: 'Win the loaf at tug-of-war.' },
          ],
          next: [
            { label: 'Take the quarry road', to: 'road' },
            { label: 'Back to the hall', to: 'again' },
          ],
        },
      ],
    },
    {
      title: 'Part 2: The First-Footer',
      scenes: [
        {
          id: 'road',
          title: 'The Quarry Road',
          location: 'quarry',
          read: [
            'The road out of town is white and silent. Half a mile on, a carter’s wagon stands abandoned, its horse gone and its lanterns frosted over. A wicker basket lies on its side in the snow. Small footprints lead away toward the quarry.',
          ],
          notes:
            'Tam’s wagon. The basket is empty but for a sprig of rowan. The tracks are greyling prints: many small bare feet, and one set wearing tiny boots (Smirr).\n' +
            'Following the tracks is easy; getting into the quarry unseen is a DC 12 Dexterity (Stealth) group check, which lets the party start the fight with Surprise.',
          checks: [
            { skill: 'Wisdom (Survival)', dc: 10, text: 'The tracks lead to the quarry; one set wears little boots.' },
            { skill: 'Dexterity (Stealth)', dc: 12, text: 'Group check to creep up on the frost camp.' },
          ],
          next: [{ label: 'Into the quarry', to: 'quarry' }],
        },
        {
          id: 'quarry',
          title: 'Smirr’s Frost Camp',
          location: 'quarry',
          npcs: ['tam'],
          encounter: 'quarry-fight',
          read: [
            'Below you, in the bowl of the quarry, a dozen little grey figures caper around a huge man frozen to a block of stone. On the old winch above them sits a greyling in a crown of icicles, tossing a lump of coal from hand to hand.',
          ],
          notes:
            'A surrendering Smirr offers to “trade the big man back” and admits: “The Grey King wants no new year. Old years are tastier.” He knows nothing more.\n' +
            'Once freed, Tam will walk to town, but won’t cross the threshold without the four gifts (Scene “Coal, Salt, Bread and a Dram”).',
          next: [
            { label: 'Gather the gifts', to: 'gifts' },
            { label: 'Race back for midnight', to: 'midnight' },
          ],
        },
        {
          id: 'midnight',
          title: 'The Last Stroke',
          location: 'hall',
          npcs: ['tam', 'morag', 'granny'],
          encounter: 'final-run',
          read: [
            'The clock begins to strike. Across the square the hall doors stand open, golden light spilling onto the snow, and every shadow between here and there seems to lean toward you.',
          ],
          notes:
            'Twelve strokes = twelve rounds (fourteen if the leaf was freed). The party must get Tam, with the four gifts, through the door. The Lost Hours try to stop him.\n' +
            '**If he makes it:** the last stroke rings out true, the hall erupts into Auld Lang Syne, and the night does not reset. It is the New Year.\n' +
            '**If the leaf is still in the clock**, it falls out of the works as the year turns and floats down into the party’s hands.\n' +
            'Granny Thistle kisses everyone on both cheeks. The Provost pays 10 gp each and the town toasts them until dawn.',
          items: ['leaf'],
          next: [{ label: 'The New Year', to: 'dawn' }],
        },
        {
          id: 'dawn',
          title: 'New Year’s Morning',
          location: 'town',
          npcs: ['granny'],
          read: [
            'The first dawn of the year is pale gold over the frozen river. Kettlewick sleeps late. On the empty stand in the Corn Hall, someone has left a note in grey ink: “One leaf back. Nineteen to go. Happy New Year. — H.K.”',
          ],
          notes:
            'The end of the adventure. The party reaches level 2.\n' +
            'For the Year of Feasts: Granny Thistle tells them the old saying, “As the Almanac goes, so goes the year,” and that if its leaves are lost, every feast will go wrong until they are found.',
          next: [],
        },
      ],
    },
  ],
}

/** A comic one-shot for level 5: a party where wishes come true, badly. */
export const resolutions: Adventure = {
  id: 'resolutions',
  holiday: 'new-year',
  format: 'One-shot',
  title: 'Resolutions',
  tagline: 'A wizard’s New Year party where everyone’s resolutions come horribly true.',
  levels: '5',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'The eccentric wizard Bartholomew Quill throws the best New Year’s party in the city, and this year you are invited. There is a ' +
    'punchbowl the size of a bath, a string quartet of enchanted instruments, and a tradition: at midnight, every guest drops their ' +
    'New Year’s resolution, written on a card, into the bowl. What could go wrong?',
  background:
    'Quill’s new punchbowl is a **mimic** he bought cheaply from a dealer, enchanted by Quill himself to “make resolutions stick”. The spell went wrong. ' +
    'At midnight, every resolution dropped into the bowl came literally true: the duke who resolved to “lose a few pounds” is now worth a few pounds less ' +
    'every minute; the dancer who resolved to “get out more” cannot stop walking out of rooms; Quill himself resolved to “be more organised”, and his ' +
    'tower is rearranging itself alphabetically, with guests inside. The mimic is feeding on the chaos, and getting bigger.',
  running:
    'A light, silly one-shot. Let the party write their own resolutions at the door and drop them in; at midnight, each one comes true literally ' +
    '(be generous and funny, not cruel; each should be a nuisance the player enjoys). Ending the spell needs the punchbowl destroyed or calmed, and every card pulled out of it.\n' +
    '**Scaling.** For 3 characters, remove the animated armor. For 5 or level 6, add a second Flying Sword and give the Punchbowl 30 more hit points.',
  npcs: [
    {
      key: 'quill',
      name: 'Bartholomew Quill',
      role: 'Wizard and host',
      race: 'Human',
      attitude: 'Friendly',
      location: 'tower',
      appearance: 'Enormous white whiskers, a waistcoat embroidered with constellations, slippers that are two different animals.',
      personality: 'Delighted by everything, including disasters. Apologises to furniture.',
      secrets: 'He resolved to be more organised; he is now being filed under Q. He knows the bowl came from a dealer called Mister Smudge and “was really very cheap”.',
    },
    {
      key: 'duke',
      name: 'Duke Ferrand',
      role: 'Pompous guest',
      race: 'Human',
      attitude: 'Indifferent',
      location: 'ballroom',
      appearance: 'Wig, sash, and a purse that gets lighter every minute.',
      personality: 'Furious and loud. Will pay 200 gp to whoever stops his money vanishing.',
      secrets: 'His resolution was to “lose a few pounds”. Coins are flying out of his pockets into the punchbowl.',
    },
    {
      key: 'lark',
      name: 'Lark',
      role: 'A dancer',
      race: 'Elf',
      attitude: 'Friendly',
      location: 'ballroom',
      appearance: 'Silver dress, bare feet, a permanently apologetic expression.',
      personality: 'Cheerful and helpless: she cannot stop leaving rooms. Makes an excellent scout.',
      secrets: 'Because she keeps walking out, she has seen the whole tower: she knows the punchbowl is now in the library, and growing.',
    },
  ],
  locations: [
    {
      key: 'tower',
      name: 'Quill’s Tower',
      type: 'Wizard’s tower',
      description: 'A crooked tower of nine floors full of books, clocks and stuffed owls. Tonight, the floors keep swapping places.',
    },
    {
      key: 'ballroom',
      name: 'The Ballroom',
      type: 'Room',
      parent: 'tower',
      description: 'A round hall with a painted night sky that actually twinkles, a string quartet that plays itself, and a long table of food.',
    },
    {
      key: 'library',
      name: 'The Library',
      type: 'Room',
      parent: 'tower',
      description: 'Shelves to the ceiling, ladders on rails, and in the middle a punchbowl the size of a bath, now the size of a carriage, glugging happily.',
    },
  ],
  monsters: [
    { key: 'bowl', srd: 'mimic', name: 'The Punchbowl', notes: 'Uses Mimic statistics, with 30 extra hit points from all the resolutions it has eaten. Each card pulled from it (an action, DC 13 Strength) deals it 5 damage and ends that resolution.' },
    { key: 'sword', srd: 'animated-flying-sword', name: 'Over-Eager Carving Knife' },
    { key: 'armor', srd: 'animated-armor', name: 'The Butler (Empty)' },
    { key: 'rug', srd: 'animated-rug-of-smothering', name: 'The Hearthrug' },
  ],
  items: [
    { key: 'ring', name: 'Ring of Protection', srd: 'ring-of-protection' },
    { key: 'cards', name: 'The Resolution Cards', type: 'Paper', rarity: 'Mundane', description: 'Dozens of soggy cards. Burn them, and their resolutions end.' },
  ],
  encounters: [
    {
      key: 'staff',
      name: 'The Staff Get Organised',
      location: 'ballroom',
      difficulty: 'Medium',
      monsters: [
        { m: 'armor', count: 1 },
        { m: 'sword', count: 2 },
        { m: 'rug', count: 1 },
      ],
      setup: 'The tower’s enchanted servants have decided the guests are untidy and must be filed away.',
      tactics: 'The rug tries to roll up the smallest guest; the butler herds people toward the stairs; the knives carve anyone who resists.',
    },
    {
      key: 'bowl-fight',
      name: 'The Punchbowl',
      location: 'library',
      difficulty: 'Hard',
      monsters: [{ m: 'bowl', count: 1 }],
      setup: 'The bowl sits in the library amid a lake of punch, cards floating in it, coins pinging into it from every direction.',
      tactics: 'It sticks to whoever comes near and tries to swallow them. Pulling cards out hurts it (see its notes). If Quill shouts “Bad bowl!”, it is Frightened for a round.',
      treasure: ['ring', 'cards'],
    },
  ],
  chapters: [
    {
      title: 'The Party',
      scenes: [
        {
          id: 'arrival',
          title: 'Arrival',
          location: 'ballroom',
          npcs: ['quill', 'duke', 'lark'],
          read: [
            'Quill’s tower blazes with light. Inside, the painted ceiling twinkles, a cello bows itself in the corner, and an empty suit of armour takes your coats. Bartholomew Quill bustles over, beaming, and hands each of you a little card and a pencil.',
            '“Resolutions, my friends! Write them down. At midnight, into the bowl! It’s tradition. Well, it’s my tradition. Since this afternoon.”',
          ],
          notes:
            'Have each player write a real resolution for their character. Collect them. Let them mingle and eat until midnight.\n' +
            'At midnight, read each resolution aloud and decide how it comes true, literally and inconveniently, for the rest of the evening.',
          next: [{ label: 'Midnight', to: 'midnight' }],
        },
        {
          id: 'midnight',
          title: 'Midnight',
          location: 'ballroom',
          npcs: ['duke', 'lark'],
          encounter: 'staff',
          read: [
            'The cards drop into the punch. It fizzes, bubbles, and burps. Somewhere a gong sounds. Then Duke Ferrand shrieks as coins begin to squirt out of his pockets, the dancer Lark walks briskly out of the room, apologising, and the butler turns to face you, holding a feather duster like a sword.',
          ],
          notes: 'Resolutions take effect. The servants attack (see the encounter). The punchbowl has gone, leaving a trail of punch up the stairs.',
          next: [{ label: 'Follow the trail', to: 'shifting' }],
        },
        {
          id: 'shifting',
          title: 'The Shifting Tower',
          location: 'tower',
          npcs: ['quill', 'lark'],
          read: ['The stairs keep going the wrong way. You climb up into the kitchen, then down into the observatory. From behind the observatory door comes a muffled voice: “I’m under Q! Help! I’m between Quilts and Quinces!”'],
          notes:
            'The tower is reorganising itself because of Quill’s resolution. Finding the way to the library is a skill challenge: three successes before three failures (Intelligence (Investigation), Wisdom (Survival), Dexterity (Acrobatics) to leap between moving floors, all DC 13). Lark can give Advantage on one check.\n' +
            'Freeing Quill from the filing cabinet (DC 13 Strength) gets his help against the bowl.\n' +
            'Each failure: one random resolution gets worse for an hour.',
          checks: [
            { skill: 'Intelligence (Investigation)', dc: 13, text: 'Work out the tower’s new (alphabetical) order.' },
            { skill: 'Dexterity (Acrobatics)', dc: 13, text: 'Leap between two floors as they slide past.' },
          ],
          next: [{ label: 'The library', to: 'library' }],
        },
        {
          id: 'library',
          title: 'The Library',
          location: 'library',
          encounter: 'bowl-fight',
          read: ['The library is ankle-deep in punch. In the middle, a punchbowl the size of a hay cart glugs and grins. It has teeth now.'],
          notes: 'Defeating the bowl, or pulling out every card, ends all the resolutions at once.',
          next: [{ label: 'Happy New Year', to: 'aftermath' }],
        },
        {
          id: 'aftermath',
          title: 'Happy New Year',
          location: 'ballroom',
          npcs: ['quill', 'duke'],
          read: ['The tower shudders and settles. Everything is back where it belongs, mostly. Quill emerges from a cupboard covered in index cards, beaming. “Well! That was the best party I have ever thrown.”'],
          notes: 'The Duke pays his reward (200 gp, grudgingly). Quill gives each hero a bottle of his good cordial and swears to make better resolutions. The end.',
          next: [],
        },
      ],
    },
  ],
}
