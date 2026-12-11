import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** St George's Day campaign, level 5. */
export const knuckerOfFenwold: Adventure = {
  id: 'knucker-of-fenwold',
  holiday: 'st-georges',
  format: 'Campaign',
  title: 'The Knucker of Fenwold',
  tagline: 'Every year they play at killing a dragon. This year a real one turned up.',
  levels: '5',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'On St George’s Day the fen town of Fenwold puts on its mummers’ play: the Knight, the Dragon, the Doctor and the Fool, and a pasteboard dragon slain on the green to cheers. ' +
    'This year a real dragon came out of the Knucker Hole, ate the pasteboard one, and carried off the town’s best cow. Sir Roland the Bold, a famous knight, has arrived to slay it. ' +
    'Things are not quite what they seem.',
  background:
    'The **knucker** is a fen-dragon (a **wyvern**) that has slept in the Knucker Hole, a bottomless pool in the marsh, for two hundred years. The St George’s leaf of the Almanac ' +
    'fell into the pool and woke it, hungry and furious.\n' +
    '**Sir Roland the Bold** is no knight. He is a con-man, **Roly Gaskin**, who travels from town to town “slaying” monsters he has made up, or that his partner, ' +
    'a hedge-druid called **Mab Fallow**, lures away with herbs. This time the monster is real, and Mab has been taken by it while trying to lure it. Roly is terrified, and has been hiding it with bluster.\n' +
    'The knucker can be killed, or put back to sleep: the old fen folk know a lullaby, and the leaf, pulled from its pool, will let it sleep another two hundred years.',
  running:
    '**The shape of it.** The festival and the dragon’s attack (Scene 1); Sir Roland and the truth (Scene 2); into the fen (Scene 3); the eel-men’s village (Scene 4); ' +
    'the Knucker Hole (Scene 5); and the play performed for real (Scene 6).\n' +
    '**Sir Roland.** Play him big and hollow. He is a coward but not wicked; if the party protects him, he can find real courage at the end.\n' +
    '**Scaling.** For 3 characters, the knucker starts bloodied (it fought something in the fen). For 5, add two eel-man warriors to every fen fight.\n' +
    '**Level up.** The party reaches level 6 at the end.\n' +
    yearNote('at the bottom of the Knucker Hole. A diver can reach it (Athletics DC 15, three rounds holding breath). Taking it lets the knucker sleep again.'),
  npcs: [
    {
      key: 'roland',
      name: '“Sir Roland the Bold”',
      role: 'A famous knight (a fraud)',
      race: 'Human',
      attitude: 'Friendly',
      location: 'green',
      appearance: 'Polished armour two sizes too big, a moustache like a broom, a white horse called Glory.',
      personality: 'Booming, boastful, and secretly shaking.',
      secrets: 'His real name is Roly Gaskin. He has never fought a monster. His partner Mab has been taken by the knucker, and he is desperate to get her back.',
    },
    {
      key: 'reeve',
      name: 'Reeve Alys Thorne',
      role: 'Reeve (headwoman) of Fenwold',
      race: 'Human',
      attitude: 'Friendly',
      location: 'green',
      appearance: 'Wiry, weather-beaten, eel-skin boots and a long pole.',
      personality: 'Dry humour, no patience for show-offs.',
      secrets: 'She suspects Roland is a fraud but has nobody else. Her grandmother knew the knucker’s lullaby; she remembers the first verse.',
    },
    {
      key: 'mab',
      name: 'Mab Fallow',
      role: 'A hedge-druid',
      race: 'Half-Elf',
      attitude: 'Friendly',
      location: 'hole',
      appearance: 'Moss-green cloak, hair full of twigs, a bag of smelly herbs.',
      personality: 'Clever, sharp, fond of Roly despite everything.',
      secrets: 'She is trapped on a ledge in the Knucker Hole. She knows the lullaby’s second verse from the eel-men.',
    },
    {
      key: 'grall',
      name: 'Old Grall',
      role: 'Elder of the eel-men',
      race: 'Lizardfolk',
      attitude: 'Indifferent',
      location: 'village',
      appearance: 'Grey-scaled, ancient, with a necklace of fish bones.',
      personality: 'Slow, wise, suspicious of townsfolk who drain the fen.',
      secrets: 'His people worship the knucker. He will help if the party promises it will not be killed.',
    },
  ],
  locations: [
    { key: 'town', name: 'Fenwold', type: 'Fen town', description: 'A town of reed-thatched houses on stilts, with a church on the only hill for ten miles.' },
    { key: 'green', name: 'The Green', type: 'Village green', parent: 'town', description: 'A muddy green with a stage for the mummers, bunting with red crosses, and an empty cow pen.' },
    { key: 'fen', name: 'The Great Fen', type: 'Marsh', description: 'Endless reeds, black water and mist, with paths only the eel-men know.' },
    { key: 'village', name: 'Grall’s Village', type: 'Lizardfolk village', parent: 'fen', description: 'Reed huts on floating rafts, eel traps, and a shrine to a dragon.' },
    { key: 'hole', name: 'The Knucker Hole', type: 'Pool', parent: 'fen', description: 'A round black pool in the fen, said to have no bottom, ringed by bones.' },
  ],
  monsters: [
    { key: 'knucker', srd: 'wyvern', name: 'The Knucker' },
    { key: 'croc', srd: 'crocodile' },
    { key: 'lizard', srd: 'lizardfolk', name: 'Eel-Man Warrior' },
    { key: 'snake', srd: 'giant-constrictor-snake' },
    { key: 'insects', srd: 'swarm-of-insects', name: 'Fen Midges' },
  ],
  items: [
    leaf('St George’s Day', 'you have Advantage on saves against being Frightened, and once per day you can add 1d6 to an attack roll against a dragon.'),
    { key: 'lance', name: 'Dragon Slayer', srd: 'dragon-slayer' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'attack',
      name: 'The Knucker Strikes',
      location: 'green',
      difficulty: 'Medium',
      monsters: [{ m: 'knucker', count: 1 }],
      setup: 'The knucker swoops down on the green mid-play, grabs the pasteboard dragon, and comes back for the audience.',
      tactics: 'It makes two passes, then grabs a cow and flies off east. It is not trying to fight to the death yet.',
    },
    {
      key: 'fen-fight',
      name: 'The Fen Path',
      location: 'fen',
      difficulty: 'Medium',
      monsters: [
        { m: 'croc', count: 2 },
        { m: 'snake', count: 1 },
        { m: 'insects', count: 1 },
      ],
      setup: 'The path narrows to a causeway between black pools. Something moves in the water on both sides.',
      tactics: 'The crocodiles drag characters off the causeway; the snake drops from a dead willow.',
    },
    {
      key: 'hole-fight',
      name: 'The Knucker Hole',
      location: 'hole',
      difficulty: 'Hard',
      monsters: [
        { m: 'knucker', count: 1 },
        { m: 'lizard', count: 2 },
      ],
      npcs: ['mab'],
      setup: 'The knucker coils at the pool’s edge over the bones of the cow. Two eel-man zealots guard it.',
      tactics: 'The knucker fights hard here: it is its home. The lullaby (both verses, Performance DC 15, sung for 2 rounds) puts it into a deep sleep.',
      treasure: ['lance', 'healing'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Play',
      scenes: [
        {
          id: 'play',
          title: 'The Mummers’ Play',
          location: 'green',
          npcs: ['roland', 'reeve'],
          encounter: 'attack',
          read: [
            'Fenwold’s green is packed. On the stage, a man in a cardboard helmet is fighting a pasteboard dragon while a Fool bangs a drum. Children shriek with delight. The dragon falls. The Doctor comes on with his bottle to raise the dead.',
            'Then a real shadow sweeps across the green, and a real dragon, green-brown and stinking of the marsh, drops out of the sky and bites the pasteboard dragon in half.',
          ],
          notes: 'After the attack, Sir Roland arrives on his white horse, very late, and announces he will slay the beast tomorrow. The Reeve takes the party aside: “Can you go with him? I don’t trust him to find his own boots.” She offers 60 gp each.',
          next: [{ label: 'Talk to Sir Roland', to: 'roland' }],
        },
        {
          id: 'roland',
          title: 'Sir Roland the Bold',
          location: 'town',
          npcs: ['roland'],
          read: ['Sir Roland is in the inn, telling a crowd how he slew the Giant of Gorsedown with a single blow. His hands are shaking so much he spills his ale.'],
          notes: 'Insight DC 13 reveals he is terrified. Pressed, he breaks down: he is Roly Gaskin, his partner Mab went out to lure “a big lizard” away yesterday and never came back. He begs the party to help him find her.',
          checks: [
            { skill: 'Wisdom (Insight)', dc: 13, text: 'He is terrified, and grieving.' },
            { skill: 'Intelligence (History)', dc: 14, text: 'There is no Giant of Gorsedown. There never was.' },
          ],
          next: [{ label: 'Into the fen', to: 'fen' }],
        },
        {
          id: 'fen',
          title: 'The Great Fen',
          location: 'fen',
          encounter: 'fen-fight',
          read: ['The fen swallows you. Reeds taller than a man close in on all sides. The water is black, the mist is white, and somewhere far off a great creature bellows.'],
          notes: 'Navigation: Survival DC 14, or get lost for hours. The path leads to the eel-men’s village.',
          checks: [{ skill: 'Wisdom (Survival)', dc: 14, text: 'Keep to the hidden causeway.' }],
          next: [{ label: 'The eel-men', to: 'village' }],
        },
      ],
    },
    {
      title: 'Part 2: The Knucker Hole',
      scenes: [
        {
          id: 'village',
          title: 'The Eel-Men',
          location: 'village',
          npcs: ['grall'],
          read: ['A village of reed huts floats on the black water. Lizard-folk with spears watch you come. In the middle, a shrine of bones and shells shows a winged dragon carved in bog oak.'],
          notes: 'Old Grall says the knucker is sacred, woken by “the gold page”. He knows part of the lullaby and will teach it if the party promises not to kill it (Persuasion DC 14, or a real promise). Two zealots disagree and go to guard the Hole.',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 14, text: 'Convince Grall you mean the knucker no harm.' }],
          next: [{ label: 'To the Knucker Hole', to: 'hole' }],
        },
        {
          id: 'hole',
          title: 'The Knucker Hole',
          location: 'hole',
          npcs: ['mab', 'roland'],
          encounter: 'hole-fight',
          read: ['The Knucker Hole is a perfect circle of black water ringed with old bones. On a ledge just above the water, a woman in a green cloak waves frantically. On the bank, the knucker lifts its head from a cow’s carcass and hisses.'],
          notes:
            'Fight, sing, or both. At the critical moment, Roly can do one brave thing (take a hit meant for Mab, or distract the knucker). Diving for the leaf lets the knucker sleep for good.',
          items: ['leaf'],
          next: [{ label: 'Back to Fenwold', to: 'finale' }],
        },
        {
          id: 'finale',
          title: 'The Play, Performed Properly',
          location: 'green',
          npcs: ['roland', 'reeve', 'mab'],
          read: ['A week later, Fenwold puts on its play again. This year, the Knight is played by a man in armour two sizes too big, who forgets his lines, and is cheered louder than anyone in living memory.'],
          notes: 'The Reeve pays up. Roly and Mab stay in Fenwold and open an honest inn. The end. The party reaches level 6.',
          next: [],
        },
      ],
    },
  ],
}

/** A comic one-shot for level 3. */
export const mummersPlay: Adventure = {
  id: 'mummers-play',
  holiday: 'st-georges',
  format: 'One-shot',
  title: 'The Mummers’ Play',
  tagline: 'You are the cast. The costumes have other ideas.',
  levels: '3',
  players: '3–5',
  length: '1 session (about 3 hours)',
  pitch:
    'The real cast of the St George’s Day mummers’ play have all gone down with a cold, and the play must go on. You have been volunteered. The costumes are ancient, the script ' +
    'is in rhyme, and as soon as you put the masks on, they begin to speak through you.',
  background:
    'The costumes were made a hundred years ago by a witch who loved the theatre. Each one is enchanted to make its wearer play the part perfectly, and this year the enchantment has gone wrong: ' +
    'the costumes want to play the play for real. The pasteboard dragon has come to life (an animated rug of smothering) and the Doctor’s bottle really does raise the dead.',
  running:
    'A silly one-shot where players are the cast. Give each a role: the Knight (a fighter-type), the Doctor (a healer), the Fool, Beelzebub (with a club and a frying pan), and Bold Slasher. ' +
    'Each costume gives a power and a compulsion (see the item). The play must be finished in order (Prologue, the Fight, the Death, the Cure, the Collection) to break the spell.\n' +
    '**Scaling.** For 3 players, the Fool’s and Slasher’s costumes are worn by villagers who follow orders.',
  npcs: [
    {
      key: 'hettie',
      name: 'Hettie Nash',
      role: 'The play’s director',
      race: 'Human',
      attitude: 'Friendly',
      location: 'green',
      appearance: 'Sixty, a scarf round her neck, a script in one hand and a hankie in the other.',
      personality: 'Theatrical, frantic, loves the play with all her heart.',
      secrets: 'She knows the play’s real ending, which the costumes are trying to reach: the Fool collects coins from the audience, and everyone goes home.',
    },
  ],
  locations: [
    { key: 'green', name: 'Little Wenham Green', type: 'Village green', description: 'A pretty green with an oak tree, a pub, and a crowd of villagers on hay bales.' },
  ],
  monsters: [
    { key: 'dragon', srd: 'animated-rug-of-smothering', name: 'The Pasteboard Dragon' },
    { key: 'skeleton', srd: 'skeleton', name: 'Risen Extra', notes: 'Raised by the Doctor’s bottle from the churchyard next door.' },
    { key: 'armor', srd: 'animated-armor', name: 'The Black Knight' },
  ],
  items: [
    { key: 'costumes', name: 'The Mummers’ Costumes', type: 'Wondrous item', rarity: 'Uncommon', description: 'Knight: +2 AC, must challenge any foe in rhyme. Doctor: cast Cure Wounds once, must boast before each cure. Fool: Advantage on Acrobatics, must make a joke each turn. Beelzebub: frying pan deals 1d8, must say “In comes I”. Slasher: +1 to hit, must announce each blow.' },
    { key: 'bottle', name: 'The Doctor’s Bottle', type: 'Potion', rarity: 'Uncommon', description: 'Three drops left. Each heals 2d4+2 hit points, and tastes of liquorice.' },
  ],
  encounters: [
    {
      key: 'fight',
      name: 'The Fight',
      location: 'green',
      difficulty: 'Medium',
      monsters: [
        { m: 'dragon', count: 1 },
        { m: 'armor', count: 1 },
      ],
      setup: 'The pasteboard dragon flaps up off the stage, and the empty armour of the play’s villain, the Black Knight, clanks after it.',
      tactics: 'The dragon wraps up whoever is centre stage; the Knight challenges the Knight. They stop when the play reaches the Death.',
    },
    {
      key: 'cure',
      name: 'The Cure',
      location: 'green',
      difficulty: 'Easy',
      monsters: [{ m: 'skeleton', count: 4 }],
      setup: 'The Doctor’s bottle splashes the churchyard. Old bones climb out to join the play.',
      tactics: 'They shamble into the audience. They stop when the Fool collects a coin from them.',
      treasure: ['bottle'],
    },
  ],
  chapters: [
    {
      title: 'The Play',
      scenes: [
        {
          id: 'volunteered',
          title: 'Volunteered',
          location: 'green',
          npcs: ['hettie'],
          read: ['“Oh, thank goodness,” says Hettie Nash, pushing a moth-eaten costume into your arms. “The whole cast has the sniffles. You’ll be marvellous. Just put the masks on.” You put the masks on. Your mouth opens. “In comes I!” it says, in a voice that is not yours.'],
          notes: 'Hand out roles and costume powers. Explain that the play must be finished in order.',
          items: ['costumes'],
          next: [{ label: 'The Fight', to: 'fight' }],
        },
        {
          id: 'fight',
          title: 'The Fight',
          location: 'green',
          encounter: 'fight',
          read: ['The pasteboard dragon rears up off the stage with a roar of paper and flaps toward the front row. The audience applauds wildly.'],
          notes: 'The Knight must “slay” the dragon (reduce it to 0, or pin it). Then someone must die on stage (drop a character to 0 hit points or play dead convincingly, Performance DC 13).',
          checks: [{ skill: 'Charisma (Performance)', dc: 13, text: 'Die dramatically and convincingly.' }],
          next: [{ label: 'The Cure', to: 'cure' }],
        },
        {
          id: 'cure',
          title: 'The Cure',
          location: 'green',
          encounter: 'cure',
          read: ['The Doctor uncorks the bottle: “I can cure the itch, the stitch, the palsy and the gout!” It splashes. Over the churchyard wall, bony hands start climbing.'],
          notes: 'Cure the “dead” hero with the bottle, and the play moves on. The Fool must collect a coin from each skeleton.',
          next: [{ label: 'The Collection', to: 'collection' }],
        },
        {
          id: 'collection',
          title: 'The Collection',
          location: 'green',
          npcs: ['hettie'],
          read: ['The Fool goes round with the hat. Every coin that drops in, the masks grow lighter. With the last one, the costumes fall slack and silent.'],
          notes: 'The villagers declare it the best play in a hundred years. Hettie offers them the parts for life. The end.',
          next: [],
        },
      ],
    },
  ],
}
