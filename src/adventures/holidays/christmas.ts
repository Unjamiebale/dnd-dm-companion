import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Christmas campaign, level 10. */
export const stolenStar: Adventure = {
  id: 'stolen-star',
  holiday: 'christmas',
  format: 'Campaign',
  title: 'The Stolen Star',
  tagline: 'Someone has stolen the star off the top of the great tree, and every present in the kingdom with it.',
  levels: '10',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'In the city of Wintermere, the great Yule Tree in the cathedral square is crowned with the Midwinter Star, a jewel that has shone through every longest night for five hundred years. ' +
    'On the night before Christmas Eve, a shadow passed over the city, the Star went out, and in the morning every present under every tree in the kingdom was gone. ' +
    'Old Yule, the gift-bringer himself, has come down from the north to ask for help.',
  background:
    '**Lord Nimbus**, a **cloud giant** with a castle on a cloud above the northern mountains, has always been jealous of Old Yule. Nobody gives Nimbus presents. ' +
    'This year, the Christmas leaf of the Almanac drifted up into his cloud castle, and the Hollow King’s grey whisper came with it: “Take theirs.”\n' +
    'Nimbus stole the Midwinter Star (with it he can make his cloud castle swallow the sun and make the longest night last for ever) and sent his **ogre** servants and a captive **young silver dragon** ' +
    'with a vast sack to collect every present in the kingdom. Without the Star, the longest night (Christmas Eve) will not end.\n' +
    'Nimbus is not wicked, only greedy and lonely. The leaf has made him worse. A gift freely given to him might do more than a sword.',
  running:
    '**The shape of it.** The dark morning in Wintermere (Scene 1); Old Yule’s workshop (Scene 2); the sleigh chase (Scene 3); climbing to the clouds (Scene 4); the cloud castle (Scene 5); ' +
    'Lord Nimbus (Scene 6); and Christmas morning (Scene 7).\n' +
    '**Getting to the clouds.** Old Yule’s reindeer sleigh flies, but his reindeer are exhausted: they can carry the party halfway. The rest is a climb up a frozen waterfall to the cloud bank, or giant eagles if the party has befriended them.\n' +
    '**Lord Nimbus.** He can be fought (Deadly), shamed, or won over with a sincere gift. Give him the first present he has ever had, and he weeps snowflakes.\n' +
    '**Scaling.** For 3 characters, remove an ogre from each fight. For 5, add a third ogre and a winter wolf.\n' +
    '**Level up.** The party reaches level 11 at the end.\n' +
    yearNote('set in the Midwinter Star’s silver mount, in Lord Nimbus’s treasure room. It is what let him steal the Star.'),
  npcs: [
    {
      key: 'yule',
      name: 'Old Yule',
      role: 'The midwinter gift-bringer',
      race: 'Fey',
      attitude: 'Friendly',
      location: 'workshop',
      appearance: 'Huge, white-bearded, in a long green coat trimmed with fur, a crown of holly on his head, eyes bright as stars.',
      personality: 'Jolly, booming, generous, with a deep sadness this year. Weak without the Star.',
      secrets: 'He knows Lord Nimbus has never received a present, because Nimbus’s castle is too high to reach. He has always felt guilty about it.',
    },
    {
      key: 'holly',
      name: 'Holly Brightbell',
      role: 'Old Yule’s chief elf',
      race: 'Gnome',
      attitude: 'Friendly',
      location: 'workshop',
      appearance: 'Tiny, sharp, in a green apron with a pencil behind each ear and a list that is very, very long.',
      personality: 'Efficient, sarcastic, secretly soft.',
      secrets: 'She has a magic list that shows where every present is: all in one place, up in the clouds.',
    },
    {
      key: 'nimbus',
      name: 'Lord Nimbus',
      role: 'A cloud giant (villain)',
      race: 'Giant',
      attitude: 'Hostile',
      location: 'castle',
      appearance: 'Thirty feet tall, silver-haired, in robes of cloud-silk, sitting on a mountain of stolen presents.',
      personality: 'Lonely, proud, sulky. Says “mine” a lot.',
      secrets: 'Nobody has ever given him a present. A sincere gift (Persuasion DC 16 if it is thoughtful) ends the fight.',
    },
    {
      key: 'argent',
      name: 'Argent',
      role: 'A young silver dragon (captive)',
      race: 'Dragon',
      attitude: 'Friendly',
      location: 'castle',
      appearance: 'A silver dragon the size of a carriage, chained to a giant sleigh.',
      personality: 'Proud, polite, furious at being made a carthorse.',
      secrets: 'Freed, she will fly the party home, and fight Nimbus beside them.',
    },
  ],
  locations: [
    { key: 'city', name: 'Wintermere', type: 'City', description: 'A city of white stone and lanterns, its streets hung with holly, its cathedral square crowned with a great Yule Tree.' },
    { key: 'workshop', name: 'Old Yule’s Workshop', type: 'Workshop', description: 'A great timber hall in the northern snows, full of workbenches, elves, and empty shelves.' },
    { key: 'pass', name: 'The Frozen Falls', type: 'Mountain pass', description: 'A frozen waterfall a thousand feet high, rising into the clouds.' },
    { key: 'castle', name: 'Nimbus’s Castle', type: 'Cloud castle', description: 'A castle of white marble on a cloud, with towers lost in mist and a hall full of every present in the kingdom.' },
  ],
  monsters: [
    { key: 'nimbus', srd: 'cloud-giant', name: 'Lord Nimbus' },
    { key: 'ogre', srd: 'ogre', name: 'Present-Snatcher' },
    { key: 'wolf', srd: 'winter-wolf' },
    { key: 'eagle', srd: 'giant-eagle' },
    { key: 'yeti', srd: 'polar-bear', name: 'Snow Bear' },
    { key: 'dragon', srd: 'young-silver-dragon', name: 'Argent' },
  ],
  items: [
    leaf('Christmas', 'once per day, you can give a gift to a creature: while it has the gift, it is Charmed by nothing but kindness and cannot be Frightened.'),
    { key: 'star', name: 'The Midwinter Star', type: 'Wondrous item', rarity: 'Legendary', description: 'A jewel as big as a fist that shines like a star. Set on the Yule Tree, it ends the longest night.' },
    { key: 'cloak', name: 'Cloak of Protection', srd: 'cloak-of-protection' },
    { key: 'boots', name: 'Boots of the Winterlands', srd: 'boots-of-the-winterlands' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'chase',
      name: 'The Sleigh Chase',
      location: 'pass',
      difficulty: 'Hard',
      monsters: [
        { m: 'ogre', count: 3 },
        { m: 'wolf', count: 2 },
      ],
      setup: 'Old Yule’s sleigh catches up with an ogre-driven sleigh pulled by winter wolves, loaded with the last of the presents.',
      tactics: 'Fight sleigh to sleigh at speed. Anyone knocked off falls (Dexterity DC 15 to grab on). The ogres throw presents.',
      treasure: ['boots'],
    },
    {
      key: 'falls',
      name: 'The Frozen Falls',
      location: 'pass',
      difficulty: 'Medium',
      monsters: [
        { m: 'yeti', count: 2 },
        { m: 'eagle', count: 2 },
      ],
      setup: 'Two snow bears den at the foot of the falls. Giant eagles nest at the top, wary of everyone.',
      tactics: 'The bears fight; the eagles watch. If the party protects the eagles’ nest from the bears, the eagles fly them to the clouds.',
    },
    {
      key: 'hall',
      name: 'Lord Nimbus',
      location: 'castle',
      difficulty: 'Deadly',
      monsters: [
        { m: 'nimbus', count: 1 },
        { m: 'ogre', count: 2 },
      ],
      npcs: ['nimbus', 'argent'],
      setup: 'Lord Nimbus sits on a mountain of stolen presents, the Midwinter Star glowing in his hand. His ogres guard the doors.',
      tactics: 'Nimbus uses his spells (fog, invisibility, flying) and his morningstar. Freeing Argent brings a dragon onto the party’s side. A sincere gift ends the fight.',
      treasure: ['cloak', 'healing'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Longest Night',
      scenes: [
        {
          id: 'dark',
          title: 'A Dark Morning',
          location: 'city',
          npcs: ['yule'],
          read: [
            'It should be morning in Wintermere, but the sky is black. The great Yule Tree in the cathedral square is dark, its star gone. Children cry on doorsteps: every present under every tree has vanished.',
            'Then the crowd parts. A huge old man in a green coat and a crown of holly walks through it, leaning on a staff. He looks smaller than he should. “Friends,” he says to you. “I need your help.”',
          ],
          notes: 'Old Yule explains: the Star is stolen, the presents with it, and unless the Star is back by Christmas morning, the night will never end. He offers whatever they wish from his workshop.',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 16, text: 'The Star holds back the longest night. Without it, Christmas Eve will not end.' }],
          next: [{ label: 'To Old Yule’s workshop', to: 'workshop' }],
        },
        {
          id: 'workshop',
          title: 'The Workshop',
          location: 'workshop',
          npcs: ['yule', 'holly'],
          read: ['Old Yule’s sleigh carries you north through the dark. His workshop is a great hall of empty shelves and weeping elves. Holly Brightbell unrolls her list on the floor: every present in the kingdom, and every one has a little red dot on the map at the same place. Up in the clouds.'],
          notes: 'Holly says a sleigh full of the last presents left an hour ago, pulled by wolves. Old Yule says: “Nimbus. It must be Nimbus. Nobody ever gives him anything.”',
          next: [{ label: 'After the sleigh', to: 'chase' }],
        },
        {
          id: 'chase',
          title: 'The Sleigh Chase',
          location: 'pass',
          npcs: ['yule'],
          encounter: 'chase',
          read: ['Old Yule’s reindeer race through the dark over the snowfields. Ahead, a huge sleigh pulled by white wolves thunders toward the mountains, and three ogres in red hats turn round to grin at you.'],
          notes: 'After the chase, the reindeer are exhausted. The party must go on to the Frozen Falls on foot.',
          next: [{ label: 'The Frozen Falls', to: 'falls' }],
        },
      ],
    },
    {
      title: 'Part 2: The Castle in the Clouds',
      scenes: [
        {
          id: 'falls',
          title: 'The Frozen Falls',
          location: 'pass',
          encounter: 'falls',
          read: ['A waterfall frozen solid rises a thousand feet into the clouds. At its foot, two great white bears are snuffling round a nest. At the top, huge eagles watch you with golden eyes.'],
          notes: 'Climb (Athletics DC 16 three times; a failure is a fall of 30 feet), or win the eagles’ friendship.',
          checks: [{ skill: 'Strength (Athletics)', dc: 16, text: 'Climb the frozen falls (three successes).' }],
          next: [{ label: 'Into the clouds', to: 'castle' }],
        },
        {
          id: 'castle',
          title: 'The Cloud Castle',
          location: 'castle',
          npcs: ['argent'],
          read: ['Above the clouds, the stars are bright. A castle of white marble floats on a cloud, its towers lost in mist. In the courtyard, a silver dragon is chained to a sleigh as big as a ship, and she looks up at you, furious and ashamed.'],
          notes: 'Free Argent (the chains are giant-sized: Strength DC 18 or Thieves’ Tools DC 16) and she joins the party. In the treasure room, the leaf in the Star’s empty mount; the Star itself is with Nimbus.',
          items: ['leaf'],
          next: [{ label: 'The great hall', to: 'nimbus' }],
        },
        {
          id: 'nimbus',
          title: 'Lord Nimbus',
          location: 'castle',
          npcs: ['nimbus', 'argent'],
          encounter: 'hall',
          read: ['The great hall is full to the ceiling with presents: mountains of them, in every colour of paper. On the highest sits a silver-haired giant, the Midwinter Star in his hand. “Mine,” he says. “All mine. For once.”'],
          notes: 'Fight, shame, or give. Whatever happens, the Star must go home.',
          next: [{ label: 'Christmas morning', to: 'morning' }],
        },
        {
          id: 'morning',
          title: 'Christmas Morning',
          location: 'city',
          npcs: ['yule', 'holly'],
          read: ['Just before dawn, a silver dragon swoops over Wintermere with the Midwinter Star in her claws, and sets it on top of the great tree. Light pours out over the city, and the sun rises, and in every house in the kingdom, presents are back under every tree.'],
          notes: 'Old Yule gives each hero a present: whatever they most need (a magic item of your choice, rare or below). If Nimbus was won over, he comes to the Christmas feast, and Old Yule gives him his first present. The end. The party reaches level 11.',
          items: ['star'],
          next: [],
        },
      ],
    },
  ],
}

/**
 * The level 3 Christmas one-shot, kept simple so it is easy to change: five scenes in a straight line,
 * three fights, one villain who can be talked round.
 */
export const hollyfordChristmas: Adventure = {
  id: 'hollyford-christmas',
  holiday: 'christmas',
  format: 'One-shot',
  title: 'A Hollyford Christmas',
  tagline: 'Christmas Eve, a toymaker’s workshop, and a goblin who has never had a present.',
  levels: '3',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'It is Christmas Eve in the snowy village of Hollyford. The lanterns are lit, the carol singers are out, and tomorrow morning every child in the village will get a toy from old Tobias Tinkerwell, the toymaker. ' +
    'Or they would have. Tonight someone broke into his workshop and stole every single toy. There are footprints in the snow. Small ones. With claws.',
  background:
    'A goblin called **Grumblesnatch** lives in a cave in the hills above Hollyford with his gang. Every Christmas he has watched the village from the hilltop: the lights, the singing, the children opening presents. ' +
    'Nobody has ever given a goblin a present. This year, he decided to take all of them.\n' +
    'He and his goblins broke into the workshop, wound up some of the toy soldiers by accident (they are now marching around, attacking anything that moves), and carried the toys away on a sledge pulled by a worg.\n' +
    'Grumblesnatch is not evil. He is lonely and jealous. The party can fight him, or give him a Christmas.',
  running:
    '**Made to be changed.** This one-shot is deliberately simple: five scenes in a straight line, three fights, one villain. Everything is copied into your campaign when you start it, ' +
    'so you can rename anyone, change any number, or add scenes. Good places to make it your own:\n' +
    '- **Hollyford and its people** (Scene 1): add your own villagers, a carol, a market, a family the players care about.\n' +
    '- **The workshop** (Scene 2): the toy soldiers can be any toys you like: rocking horses, jack-in-the-boxes, a nutcracker.\n' +
    '- **The trail** (Scene 3): swap the wolves for any winter danger, or add a puzzle.\n' +
    '- **The cave** (Scene 4): Grumblesnatch’s story is the heart of it. Decide how sad or how funny he is.\n' +
    '- **Christmas morning** (Scene 5): how the village treats the goblins is up to your players.\n' +
    '**Balance.** The fights are set for four level 3 characters. For 3 characters, remove one monster from each fight. For 5, add one. Nobody needs to die: knocked-out heroes can wake up in the snow.\n' +
    '**The kind ending.** If the party offers Grumblesnatch a present, or invites the goblins to Christmas (Persuasion DC 13; Advantage if they bring a gift), the fight in the cave ends at once.',
  npcs: [
    {
      key: 'tobias',
      name: 'Tobias Tinkerwell',
      role: 'The village toymaker',
      race: 'Gnome',
      attitude: 'Friendly',
      location: 'workshop',
      appearance: 'Tiny and old, with half-moon spectacles, a long white beard tucked into his apron, and sawdust everywhere.',
      personality: 'Gentle, fussy, heartbroken. Talks to his toys.',
      secrets: 'He will give the party a toy each as thanks, the best he has ever made. He also knows the toy soldiers stop if you turn the key in their backs the wrong way.',
    },
    {
      key: 'mabel',
      name: 'Mabel Frost',
      role: 'Innkeeper of the Holly Bush',
      race: 'Human',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'Big, rosy-cheeked, in a red shawl, holding a tray of mince pies.',
      personality: 'Warm, loud, knows everyone’s business.',
      secrets: 'She has seen small figures watching the village from the hilltop every Christmas for years. She has always left a mince pie out for them on the wall.',
    },
    {
      key: 'grumble',
      name: 'Grumblesnatch',
      role: 'A lonely goblin boss',
      race: 'Goblin',
      attitude: 'Hostile',
      location: 'cave',
      appearance: 'A small green goblin in a stolen red hat too big for him, sitting on a pile of toys, holding a teddy bear.',
      personality: 'Grumpy, boastful, jealous. Underneath, desperate to be included.',
      secrets: 'He has never had a present. He keeps every mince pie wrapper Mabel left out, in a box.',
    },
    {
      key: 'pip',
      name: 'Pip',
      role: 'A little goblin',
      race: 'Goblin',
      attitude: 'Friendly',
      location: 'cave',
      appearance: 'The smallest goblin, with big ears and a runny nose.',
      personality: 'Shy and curious. He likes the toys and feels bad about taking them.',
      secrets: 'If the party is kind to him, he will tell them the way into the cave that avoids the guards.',
    },
  ],
  locations: [
    { key: 'village', name: 'Hollyford', type: 'Village', description: 'A snowy village of crooked cottages round a frozen pond, with lanterns in every window and a great Christmas tree on the green.' },
    { key: 'workshop', name: 'Tinkerwell’s Workshop', type: 'Toyshop', parent: 'village', description: 'A crooked toyshop full of workbenches, shavings and half-painted toys, its door broken open.' },
    { key: 'hills', name: 'The Snowy Hills', type: 'Hills', description: 'White hills above Hollyford, deep in snow, with dark pine woods.' },
    { key: 'cave', name: 'Grumblesnatch’s Cave', type: 'Cave', parent: 'hills', description: 'A cave in the hillside hung with stolen tinsel, with a fire, a pile of toys, and a view of the village lights.' },
  ],
  monsters: [
    { key: 'soldier', srd: 'animated-flying-sword', name: 'Wind-up Toy Soldier', notes: 'Uses Flying Sword statistics, but walks instead of flying. Turning the key in its back the wrong way (an action, DC 12 Dexterity) stops it.' },
    { key: 'wolf', srd: 'wolf' },
    { key: 'goblin', srd: 'goblin-warrior', name: 'Goblin' },
    { key: 'grumble', srd: 'goblin-boss', name: 'Grumblesnatch' },
    { key: 'worg', srd: 'worg', name: 'Snowpaw the Worg' },
  ],
  items: [
    { key: 'toys', name: 'The Stolen Toys', type: 'Treasure', rarity: 'Mundane', description: 'Forty wrapped toys, one for every child in Hollyford, on a goblin sledge.' },
    { key: 'gift', name: 'Tobias’s Best Toy', type: 'Wondrous item', rarity: 'Uncommon', description: 'A little wooden toy made just for you (a horse, a soldier, a bird). Once per day, wind it up and it comes to life for 10 minutes as a tiny helper that can fetch things and keep watch.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'toys-fight',
      name: 'The Toy Soldiers',
      location: 'workshop',
      difficulty: 'Easy',
      monsters: [{ m: 'soldier', count: 4 }],
      npcs: ['tobias'],
      setup: 'Four wind-up toy soldiers march round the wrecked workshop, poking anything that moves with their bayonets.',
      tactics: 'They march at whoever is nearest. Tobias shouts that turning their keys the wrong way stops them.',
    },
    {
      key: 'wolves',
      name: 'Wolves in the Snow',
      location: 'hills',
      difficulty: 'Medium',
      monsters: [{ m: 'wolf', count: 3 }],
      setup: 'Halfway up the hill, three hungry wolves come out of the pine woods.',
      tactics: 'They try to knock heroes down and circle. Throwing them food (the mince pies!) makes one stop to eat.',
    },
    {
      key: 'cave-fight',
      name: 'Grumblesnatch’s Cave',
      location: 'cave',
      difficulty: 'Hard',
      monsters: [
        { m: 'grumble', count: 1 },
        { m: 'goblin', count: 3 },
        { m: 'worg', count: 1 },
      ],
      npcs: ['grumble', 'pip'],
      setup: 'Grumblesnatch sits on the pile of toys, his goblins around the fire, the worg asleep by the sledge. Pip hides behind the toys.',
      tactics: 'The goblins throw snowballs (and spears); the worg guards the sledge; Grumblesnatch hides behind his goblins. The fight ends at once if he is offered a present or an invitation (see How to run it).',
      treasure: ['toys', 'healing'],
    },
  ],
  chapters: [
    {
      title: 'Christmas Eve',
      scenes: [
        {
          id: 'eve',
          title: 'Christmas Eve in Hollyford',
          location: 'village',
          npcs: ['mabel'],
          read: [
            'Snow is falling softly on Hollyford. Lanterns glow in every window, carol singers stand by the great tree on the green, and the Holly Bush inn smells of mince pies and mulled cider.',
            'Then the door bangs open, and a tiny old gnome in a sawdusty apron stumbles in, white as the snow. “The toys!” he cries. “Someone has taken all the toys!”',
          ],
          notes:
            'Let the players enjoy the inn and the village first. Mabel Frost tells them about the small figures she sees on the hilltop every Christmas, and gives them a bag of mince pies for the road.',
          checks: [{ skill: 'Wisdom (Insight)', dc: 10, text: 'Mabel feels sorry for whoever is up on that hill, every Christmas, all alone.' }],
          next: [{ label: 'Go to the workshop', to: 'workshop' }],
        },
        {
          id: 'workshop',
          title: 'Tinkerwell’s Workshop',
          location: 'workshop',
          npcs: ['tobias'],
          encounter: 'toys-fight',
          read: ['The workshop door hangs off its hinges. Inside, the shelves are empty, shavings are everywhere, and four little toy soldiers are marching round and round the room, bayonets out.'],
          notes: 'After the fight, the clues: small clawed footprints, a goblin’s red hat feather, and sledge tracks heading up into the hills.',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 12, text: 'Goblin footprints, and sledge tracks pulled by something big with paws.' }],
          next: [{ label: 'Follow the tracks', to: 'hills' }],
        },
        {
          id: 'hills',
          title: 'Tracks in the Snow',
          location: 'hills',
          encounter: 'wolves',
          read: ['The tracks lead up into the white hills. Behind you, the lights of Hollyford twinkle. Ahead, the pine woods are dark and silent, until something howls.'],
          notes: 'Following the tracks in the falling snow: Wisdom (Survival) DC 12. On a failure the party still finds the cave, but arrives cold and tired (no short rest before the cave).',
          checks: [{ skill: 'Wisdom (Survival)', dc: 12, text: 'Follow the sledge tracks through the falling snow.' }],
          next: [{ label: 'The goblin cave', to: 'cave' }],
        },
        {
          id: 'cave',
          title: 'Grumblesnatch’s Cave',
          location: 'cave',
          npcs: ['grumble', 'pip'],
          encounter: 'cave-fight',
          read: ['A cave mouth glows orange in the hillside, hung with stolen tinsel. Inside, goblins sit round a fire, and on top of a mountain of wrapped toys sits a small goblin in a red hat far too big for him, hugging a teddy bear and staring out at the lights of the village.'],
          notes:
            'Pip can show the party a side way in (no surprise for the goblins). If they talk, Grumblesnatch shouts: “Nobody ever gives goblins presents! So we took them!” Offering him a present or inviting the goblins to Christmas ends the fight (see How to run it).',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 13, text: 'Invite the goblins to Christmas (Advantage with a gift).' }],
          next: [{ label: 'Christmas morning', to: 'morning' }],
        },
        {
          id: 'morning',
          title: 'Christmas Morning',
          location: 'village',
          npcs: ['tobias', 'mabel', 'grumble'],
          read: ['Christmas morning dawns bright and cold over Hollyford. Every child in the village has a toy. And if you look carefully, at the end of the long table in the Holly Bush, there is a row of very small, very green guests in paper hats.'],
          notes: 'Tobias gives each hero his best toy. If the goblins came to Christmas, Grumblesnatch gets his first present ever, and the village has new neighbours. The end.',
          items: ['gift'],
          next: [],
        },
      ],
    },
  ],
}

/** A comic one-shot for level 7: a fey suitor's twelve gifts. */
export const twelveGifts: Adventure = {
  id: 'twelve-gifts',
  holiday: 'christmas',
  format: 'One-shot',
  title: 'The Twelve Gifts',
  tagline: 'A fey lord is courting the baroness with twelve days of gifts. They are getting out of hand.',
  levels: '7',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'Since Christmas Day, Baroness Ivy Holloway has received a gift every morning from a secret admirer: a bird in a pear tree, then two more birds, then three, and on and on. ' +
    'It is now the eighth day. Her castle is full of birds, there are eight milkmaids in the dairy who won’t stop milking, and the cows are exhausted. She would like it to stop before day twelve.',
  background:
    'The admirer is **Lord Tamsin of the Hollies**, a fey noble who fell in love with the Baroness at a midwinter ball. Fey courtship is literal and enormous: twelve days of gifts, each more than the last. ' +
    'Day twelve is “twelve drummers drumming”, and fey drummers drum until the castle falls down. The Baroness must answer him before then, in a way the fey will accept.',
  running:
    'A comic one-shot of escalating chaos. Each scene is one day of gifts going wrong. The answer: find Lord Tamsin and return a gift of equal worth, which fey custom says ends a courtship with honour (or begins a real one: the Baroness rather likes him).\n' +
    '**Scaling.** For 3 characters, halve the gift creatures. For 5, add more.',
  npcs: [
    {
      key: 'ivy',
      name: 'Baroness Ivy Holloway',
      role: 'The courted baroness',
      race: 'Human',
      attitude: 'Friendly',
      location: 'castle',
      appearance: 'Forty, sharp-eyed, birds on both shoulders, very tired.',
      personality: 'Dry wit, strong will. Secretly flattered.',
      secrets: 'She danced with Tamsin once and has thought about him every day since.',
    },
    {
      key: 'tamsin',
      name: 'Lord Tamsin of the Hollies',
      role: 'A fey lord',
      race: 'Fey',
      attitude: 'Indifferent',
      location: 'grove',
      appearance: 'Tall, holly-green, with red berries in his hair and a crown of mistletoe.',
      personality: 'Romantic, dramatic, completely sincere.',
      secrets: 'He does not understand why mortals find twelve drummers alarming.',
    },
  ],
  locations: [
    { key: 'castle', name: 'Holloway Castle', type: 'Castle', description: 'A small castle in the snow, every battlement covered in birds.' },
    { key: 'grove', name: 'The Holly Grove', type: 'Fey grove', description: 'A ring of ancient hollies in the forest, where midwinter never ends.' },
  ],
  monsters: [
    { key: 'swans', srd: 'swarm-of-ravens', name: 'Seven Swans a-Swimming (Angry)' },
    { key: 'geese', srd: 'giant-goat', name: 'Gift Goose', notes: 'Uses Giant Goat statistics. Six of them, laying golden eggs and charging anyone near the eggs.' },
    { key: 'lords', srd: 'animated-armor', name: 'Leaping Lord', notes: 'Uses Animated Armor statistics, with a jump of 30 feet.' },
    { key: 'pipers', srd: 'satyr', name: 'Piper Piping' },
    { key: 'guard', srd: 'dryad', name: 'Holly Dryad' },
  ],
  items: [
    { key: 'ring', name: 'Golden Ring', type: 'Wondrous item', rarity: 'Uncommon', description: 'One of five gold rings from the fifth day. Once per day, the wearer can cast Charm Person (DC 14).' },
    { key: 'pipes', name: 'Pipes of Haunting', srd: 'pipes-of-haunting' },
  ],
  encounters: [
    {
      key: 'courtyard',
      name: 'Days Six and Seven',
      location: 'castle',
      difficulty: 'Medium',
      monsters: [
        { m: 'geese', count: 3 },
        { m: 'swans', count: 2 },
      ],
      setup: 'The courtyard is a battlefield of geese and swans who all hate each other.',
      tactics: 'Everything attacks everything, especially anyone in the middle.',
      treasure: ['ring'],
    },
    {
      key: 'day-ten',
      name: 'Day Ten',
      location: 'castle',
      difficulty: 'Hard',
      monsters: [
        { m: 'lords', count: 4 },
        { m: 'pipers', count: 3 },
      ],
      setup: 'The ten lords a-leaping arrive, leaping over the walls. The pipers pipe them on.',
      tactics: 'They leap at anyone in the way and will not stop until the music does.',
      treasure: ['pipes'],
    },
    {
      key: 'grove-fight',
      name: 'The Holly Grove',
      location: 'grove',
      difficulty: 'Medium',
      monsters: [{ m: 'guard', count: 2 }],
      npcs: ['tamsin'],
      setup: 'Two holly dryads guard Tamsin’s grove and test whether visitors are worthy.',
      tactics: 'They charm, then fight. Answering them in rhyme earns passage.',
    },
  ],
  chapters: [
    {
      title: 'Twelve Days',
      scenes: [
        {
          id: 'day8',
          title: 'The Eighth Day',
          location: 'castle',
          npcs: ['ivy'],
          read: ['Holloway Castle is a feathery chaos: partridges in the pear trees, doves in the chapel, hens in the hall, songbirds in the chimneys, and eight milkmaids in the dairy, milking very determinedly. Baroness Ivy Holloway brushes a feather off her shoulder. “Please,” she says, “make it stop.”'],
          notes: 'Ivy explains. The gifts come with a card: “From one who danced with you under the holly.” She hires the party (100 gp each).',
          next: [{ label: 'Clear the courtyard', to: 'courtyard' }],
        },
        {
          id: 'courtyard',
          title: 'Swans and Geese',
          location: 'castle',
          encounter: 'courtyard',
          read: ['The courtyard is at war: six geese laying golden eggs and seven swans who think the eggs are theirs.'],
          notes: 'Afterwards, the party can follow the fey road the gifts arrive by (Arcana DC 15 to find it).',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 15, text: 'Find the fey road the gifts come by.' }],
          next: [{ label: 'Day ten arrives', to: 'day10' }],
        },
        {
          id: 'day10',
          title: 'Lords a-Leaping',
          location: 'castle',
          encounter: 'day-ten',
          read: ['On the tenth morning, the walls shake as ten armoured lords come leaping over them, pipers piping behind.'],
          notes: 'Survive the leaping. Then follow the fey road to Tamsin before day twelve.',
          next: [{ label: 'The Holly Grove', to: 'grove' }],
        },
        {
          id: 'grove',
          title: 'Lord Tamsin',
          location: 'grove',
          npcs: ['tamsin', 'ivy'],
          encounter: 'grove-fight',
          read: ['In a ring of ancient hollies where it is always midwinter, a tall green lord sits writing a list. Under “Day Twelve” he has written “drummers (many)”, and underlined it twice.'],
          notes: 'Return a gift of equal worth (the party and Ivy must find something precious and heartfelt; Persuasion DC 15). Tamsin is overjoyed: a returned gift means the courtship is accepted, or politely declined, as the Baroness chooses.',
          next: [{ label: 'Twelfth Night', to: 'twelfth' }],
        },
        {
          id: 'twelfth',
          title: 'Twelfth Night',
          location: 'castle',
          npcs: ['ivy', 'tamsin'],
          read: ['On Twelfth Night, twelve drummers arrive at Holloway Castle, and drum very softly, for a dance.'],
          notes: 'Whatever the Baroness chose, the party is the guest of honour. The end.',
          next: [],
        },
      ],
    },
  ],
}
