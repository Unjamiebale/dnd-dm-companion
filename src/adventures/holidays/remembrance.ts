import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Remembrance campaign, level 9. Serious in tone. */
export const fieldsOfRedFlowers: Adventure = {
  id: 'fields-of-red-flowers',
  holiday: 'remembrance',
  format: 'Campaign',
  title: 'The Fields of Red Flowers',
  tagline: 'They gave their lives a hundred years ago. Someone has come to collect their souls.',
  levels: '9',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'A hundred years ago the Long War ended on the Vell Plain, at the eleventh hour of the eleventh day of the eleventh month. Every year since, the people of both kingdoms that fought there ' +
    'gather at the great memorial on the plain, wear red field-flowers, and keep two minutes of silence for the fallen of both sides. ' +
    'This year, as the silence began, the names on the memorial started to fade, one by one. And out on the plain, the fallen began to stand up.',
  background:
    'During the war, a desperate king made a pact with a devil, **Marshal Skarn**, for victory. The war ended in peace before Skarn could collect, and the pact was buried with the king. ' +
    'Skarn has waited a century. Now he has found the Remembrance leaf of the Almanac, which fell onto the memorial, and with it he can unpick the names of the fallen one by one, ' +
    'and every soldier whose name is forgotten becomes his to take, to fight in the endless wars of the Nine Hells.\n' +
    'The fallen are rising not to attack, but because they are being pulled out of their rest. They are confused and frightened. Some have been turned into Skarn’s soldiers.\n' +
    'To stop him: protect the memorial, find the old king’s pact in his tomb, and confront Skarn in the ruined fort where the last battle was fought. Every name the party restores is a soul saved.',
  running:
    '**Tone.** This is a campaign about remembrance, loss, and peace. Treat the fallen of both sides with dignity: they are not monsters, they are soldiers who were somebody’s children. ' +
    'Most of the fighting is against Skarn’s devils and the soldiers he has already claimed. Avoid gore; focus on courage, grief and honour. Many fallen can be laid to rest by speaking their names.\n' +
    '**The shape of it.** The silence broken (Scene 1); the risen soldiers (Scene 2); the king’s tomb (Scene 3); the last fort (Scene 4); Marshal Skarn (Scene 5); and the silence kept (Scene 6).\n' +
    '**Names.** Each scene, the party can restore names to the memorial: Intelligence (History) or Wisdom (Religion) DC 15, or by learning a soldier’s name from their ghost. Track names restored; at the end, each 5 names weakens Skarn (–10 hit points).\n' +
    '**Scaling.** For 3 characters, remove one bearded devil from each fight. For 5, add one.\n' +
    '**Level up.** The party reaches level 10 at the end.\n' +
    yearNote('in Marshal Skarn’s hand, the pen he uses to unwrite the names. Taking it from him ends his power over the memorial.'),
  npcs: [
    {
      key: 'ines',
      name: 'Inès Varga',
      role: 'Keeper of the memorial',
      race: 'Human',
      attitude: 'Friendly',
      location: 'memorial',
      appearance: 'Seventy, upright, in a long grey coat with a red flower pinned to it.',
      personality: 'Quiet, dignified, unshakeable. Knows every name on the memorial.',
      secrets: 'Her grandfather fought on the other side from her grandmother. Both names are on the memorial.',
    },
    {
      key: 'corporal',
      name: 'Corporal Tom Archer',
      role: 'A risen soldier',
      race: 'Undead',
      attitude: 'Friendly',
      location: 'plain',
      appearance: 'A young man in a mud-stained uniform a hundred years out of date, pale and translucent.',
      personality: 'Polite, frightened, brave. Wants to go home.',
      secrets: 'He was killed in the last hour of the war. He remembers the king’s pact being whispered about in the trenches.',
    },
    {
      key: 'skarn',
      name: 'Marshal Skarn',
      role: 'A devil (villain)',
      race: 'Fiend',
      attitude: 'Hostile',
      location: 'fort',
      appearance: 'A towering figure in black plate armour with horns and wings, carrying a long pen of black iron and a ledger.',
      personality: 'Cold, bureaucratic, contemptuous of mortals and their “sentimental” memorials.',
      secrets: 'His power depends on the names being forgotten. Speaking the names aloud at him weakens him.',
    },
    {
      key: 'general',
      name: 'General Ilse Haldane',
      role: 'A risen general',
      race: 'Undead',
      attitude: 'Hostile',
      location: 'fort',
      appearance: 'A grey-haired woman in a general’s coat, eyes burning with hellfire.',
      personality: 'Commanding. Claimed by Skarn, she fights for him unwillingly.',
      secrets: 'If her name is spoken by someone who knows it (Inès does), she remembers herself, and turns on Skarn.',
    },
  ],
  locations: [
    { key: 'plain', name: 'The Vell Plain', type: 'Old battlefield', description: 'A wide plain of grass and red field-flowers, scarred with old trenches and craters a hundred years healed.' },
    { key: 'memorial', name: 'The Memorial', type: 'Monument', parent: 'plain', description: 'A great white stone arch carved with forty thousand names, the fallen of both armies, side by side.' },
    { key: 'tomb', name: 'The King’s Tomb', type: 'Tomb', parent: 'plain', description: 'A royal tomb in a chapel at the edge of the plain, sealed for a hundred years.' },
    { key: 'fort', name: 'Fort Ardent', type: 'Ruined fort', parent: 'plain', description: 'A ruined star-shaped fort on a ridge, where the last battle of the war was fought.' },
  ],
  monsters: [
    { key: 'skarn', srd: 'horned-devil', name: 'Marshal Skarn' },
    { key: 'bearded', srd: 'bearded-devil', name: 'Hell Sergeant' },
    { key: 'claimed', srd: 'wight', name: 'Claimed Soldier', notes: 'Uses Wight statistics. A fallen soldier claimed by Skarn. Speaking its name (if known) ends the claim; it falls to the ground at rest.' },
    { key: 'general', srd: 'wraith', name: 'General Ilse Haldane' },
    { key: 'imp', srd: 'imp', name: 'Clerk Imp' },
    { key: 'horse', srd: 'warhorse-skeleton' },
  ],
  items: [
    leaf('Remembrance', 'you can always recall the name of any creature you have met, and once per day you can cast Speak with Dead.'),
    { key: 'pact', name: 'The King’s Pact', type: 'Document', rarity: 'Rare', description: 'A contract signed in blood. Burned on the memorial at the eleventh hour, it cancels Skarn’s claim.' },
    { key: 'shield', name: 'Spellguard Shield', srd: 'spellguard-shield' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'clerks',
      name: 'The Clerks at the Memorial',
      location: 'memorial',
      difficulty: 'Medium',
      monsters: [
        { m: 'imp', count: 4 },
        { m: 'bearded', count: 2 },
      ],
      npcs: ['ines'],
      setup: 'Invisible imps with tiny pens are rubbing out names on the memorial; two devils guard them.',
      tactics: 'The imps keep unwriting names (one per round) until stopped. The devils protect them.',
    },
    {
      key: 'tomb-fight',
      name: 'The King’s Tomb',
      location: 'tomb',
      difficulty: 'Hard',
      monsters: [
        { m: 'claimed', count: 3 },
        { m: 'horse', count: 3 },
      ],
      setup: 'The king’s honour guard, claimed by Skarn, ride skeletal horses around the tomb.',
      tactics: 'They charge. Their names are carved on the tomb’s walls (Investigation DC 14 each); speaking one ends that rider’s claim.',
      treasure: ['pact', 'healing'],
    },
    {
      key: 'fort-fight',
      name: 'Fort Ardent',
      location: 'fort',
      difficulty: 'Deadly',
      monsters: [
        { m: 'skarn', count: 1 },
        { m: 'general', count: 1 },
        { m: 'bearded', count: 2 },
      ],
      npcs: ['skarn', 'general'],
      setup: 'In the ruined fort, Skarn writes in his ledger at a camp table. General Haldane stands beside him. Devils hold the walls.',
      tactics: 'Skarn fights from the air with his hellfire. The General leads his devils. Speaking the General’s name turns her. Restored names weaken Skarn (see How to run it).',
      treasure: ['shield'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Silence Broken',
      scenes: [
        {
          id: 'silence',
          title: 'The Eleventh Hour',
          location: 'memorial',
          npcs: ['ines'],
          read: [
            'Thousands stand on the Vell Plain in the cold November sun, red flowers on every coat. Old soldiers in their medals, children on their parents’ shoulders, people from both kingdoms side by side. At the eleventh hour, a bugle sounds, and the whole plain falls silent.',
            'In the silence, Inès Varga, keeper of the memorial, gasps. On the white arch, one by one, the carved names are fading, as if a hand were rubbing them out.',
          ],
          notes: 'The party sees the invisible imps (Perception DC 16, or detect magic) and fights the clerks. Inès asks for their help.',
          encounter: 'clerks',
          next: [{ label: 'Out on the plain', to: 'plain' }],
        },
        {
          id: 'plain',
          title: 'The Fallen Rise',
          location: 'plain',
          npcs: ['corporal'],
          read: ['As dusk falls on the plain, pale figures are standing up out of the old trenches: soldiers in uniforms a hundred years old, looking around, lost. One of them, a young corporal, walks up to you. “Excuse me,” he says. “Is the war over? Can I go home now?”'],
          notes:
            'Talk to the risen soldiers. Most are confused and gentle; they feel something pulling at them. Corporal Archer remembers the pact whispered in the trenches, and the king’s tomb. Learning soldiers’ names and saying them lets them rest (track names restored).',
          checks: [
            { skill: 'Wisdom (Insight)', dc: 14, text: 'These soldiers are not hostile. Something is pulling them out of their rest.' },
            { skill: 'Intelligence (History)', dc: 16, text: 'Rumours of the old king’s desperate pact.' },
          ],
          next: [{ label: 'The king’s tomb', to: 'tomb' }],
        },
        {
          id: 'tomb',
          title: 'The King’s Tomb',
          location: 'tomb',
          encounter: 'tomb-fight',
          read: ['The chapel at the edge of the plain has stood sealed for a hundred years. Tonight, its door stands open, and around it ride the king’s honour guard on horses made of bones, their eyes burning red.'],
          notes: 'Inside the tomb, in the king’s hands, the pact: signed in blood, with Skarn’s seal. Burned on the memorial at the eleventh hour, it ends the claim. But Skarn must still be faced.',
          next: [{ label: 'To Fort Ardent', to: 'fort' }],
        },
      ],
    },
    {
      title: 'Part 2: The Last Battle',
      scenes: [
        {
          id: 'fort',
          title: 'Fort Ardent',
          location: 'fort',
          npcs: ['general'],
          read: ['The ruined fort stands on its ridge against a red sky. Campfires burn along its walls, and around them stand soldiers with burning eyes: the claimed. In the courtyard, under a black banner, a general in a grey coat is giving orders.'],
          notes: 'The party can sneak in (Stealth DC 16), or rally the gentle risen soldiers to march with them (Persuasion DC 15: a moving speech). If Inès is with them, she can name the General.',
          checks: [
            { skill: 'Charisma (Persuasion)', dc: 15, text: 'Rally the fallen to march with you one last time.' },
            { skill: 'Dexterity (Stealth)', dc: 16, text: 'Slip into the fort unseen.' },
          ],
          next: [{ label: 'Face Marshal Skarn', to: 'skarn' }],
        },
        {
          id: 'skarn',
          title: 'Marshal Skarn',
          location: 'fort',
          npcs: ['skarn', 'general'],
          encounter: 'fort-fight',
          read: ['At a camp table in the courtyard, a towering horned figure in black armour writes in a ledger with a long iron pen. He does not look up. “Forty thousand names,” he says. “Do you know, nobody misses them? Not really. Not after a hundred years.”'],
          notes: 'Defeat Skarn, or banish him by burning the pact. Taking his pen (the leaf, rolled tight) ends his power over the names.',
          items: ['leaf'],
          next: [{ label: 'The eleventh hour', to: 'peace' }],
        },
        {
          id: 'peace',
          title: 'We Will Remember Them',
          location: 'memorial',
          npcs: ['ines', 'corporal'],
          read: ['At the eleventh hour of the next day, the plain is silent again. On the memorial, every name is back, sharp and clear. Out on the grass, forty thousand pale figures stand in silence among the living, and as the bugle sounds, they fade, one by one, into the red flowers.'],
          notes: 'Corporal Archer salutes the party before he goes. Both kingdoms honour the party (200 gp each, and a red enamel flower that never fades). The end. The party reaches level 10.',
          next: [],
        },
      ],
    },
  ],
}

/** A quiet one-shot for level 6. */
export const lastLetter: Adventure = {
  id: 'last-letter',
  holiday: 'remembrance',
  format: 'One-shot',
  title: 'The Last Letter',
  tagline: 'A letter written a hundred years ago, still waiting to be delivered.',
  levels: '6',
  players: '2–5',
  length: '1 session (about 3 hours)',
  pitch:
    'Every Remembrance night, a ghostly postman is seen walking the old road across the battlefield, carrying a single letter. He never reaches the end. ' +
    'This year, he stopped, turned, and held out the letter to you.',
  background:
    'The postman is **Private Sam Ridley**, killed carrying the post on the last day of the war. The letter is from a soldier, **Will Penhallow**, to his sweetheart **Rose** in the village of Ashby Cross, ' +
    'telling her he would be home by Christmas. Will died the next morning. The letter was never delivered, and neither Sam nor Will can rest until it is.\n' +
    'Rose is still alive, a hundred and eighteen years old (she is half-elf), in the village at the end of the road.',
  running:
    'A gentle, sad one-shot about delivering one letter across one night. The dangers are the old battlefield itself (unexploded spells, collapsing trenches) and the restless dead who mistake the living for the enemy. ' +
    'Many fights can be avoided by speaking calmly; the dead respond to the words “the war is over”.\n' +
    '**Scaling.** For 2 characters, halve the numbers in each fight.',
  npcs: [
    {
      key: 'sam',
      name: 'Private Sam Ridley',
      role: 'A ghostly postman',
      race: 'Undead',
      attitude: 'Friendly',
      location: 'road',
      appearance: 'A young soldier with a post bag, translucent, his boots never quite touching the ground.',
      personality: 'Cheerful, dutiful. He chats about the weather and the post.',
      secrets: 'He cannot cross the old front line by himself. He needs the living to carry the letter over.',
    },
    {
      key: 'rose',
      name: 'Rose Penhallow',
      role: 'An old woman',
      race: 'Half-Elf',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'Tiny and frail, in a shawl, with a red flower in her buttonhole.',
      personality: 'Sharp, funny, has waited a long time.',
      secrets: 'She never married. She has kept Will’s photograph on her mantelpiece for a hundred years.',
    },
  ],
  locations: [
    { key: 'road', name: 'The Post Road', type: 'Old road', description: 'An old road across the battlefield, lined with broken trees and red flowers, misty at night.' },
    { key: 'line', name: 'The Old Front Line', type: 'Trenches', parent: 'road', description: 'Two lines of old trenches facing each other across a strip of ground where nothing grows.' },
    { key: 'village', name: 'Ashby Cross', type: 'Village', description: 'A small village at the end of the road, with a war memorial on the green.' },
  ],
  monsters: [
    { key: 'skeleton', srd: 'skeleton', name: 'Restless Soldier' },
    { key: 'specter', srd: 'specter', name: 'Lost Sentry' },
    { key: 'wisp', srd: 'will-o-wisp', name: 'Flare' },
  ],
  items: [
    { key: 'letter', name: 'The Last Letter', type: 'Letter', rarity: 'Uncommon', description: 'A muddy envelope addressed to Miss Rose Penhallow, Ashby Cross. It is warm to the touch.' },
    { key: 'periapt', name: 'Periapt of Wound Closure', srd: 'periapt-of-wound-closure' },
  ],
  encounters: [
    {
      key: 'trench',
      name: 'The Trench',
      location: 'line',
      difficulty: 'Medium',
      monsters: [
        { m: 'skeleton', count: 6 },
        { m: 'specter', count: 2 },
      ],
      setup: 'The restless dead of the old front line, still keeping watch, rise as the party crosses.',
      tactics: 'They challenge, then attack. Saying “the war is over” (Persuasion DC 14) makes each one lay down its weapon and rest.',
      treasure: ['periapt'],
    },
    {
      key: 'flares',
      name: 'Flares',
      location: 'road',
      difficulty: 'Medium',
      monsters: [{ m: 'wisp', count: 2 }],
      setup: 'Old battle-spells hang over the road like flares, drifting toward anything warm.',
      tactics: 'They zap and vanish. Moving in darkness and silence avoids them (Stealth DC 15).',
    },
  ],
  chapters: [
    {
      title: 'The Post Road',
      scenes: [
        {
          id: 'postman',
          title: 'The Postman',
          location: 'road',
          npcs: ['sam'],
          read: ['On Remembrance night, the mist lies low on the post road. A young soldier with a post bag walks out of it, whistling, and stops in front of you. He holds out an envelope. “Would you mind?” he says. “I can never seem to get past the line.”'],
          notes: 'Sam explains. He walks with the party, chatting.',
          items: ['letter'],
          next: [{ label: 'Walk the road', to: 'flares' }],
        },
        {
          id: 'flares',
          title: 'Lights on the Road',
          location: 'road',
          encounter: 'flares',
          read: ['Pale lights drift over the broken trees like flares that never come down.'],
          notes: 'Sam tells them about Will and Rose as they walk.',
          next: [{ label: 'The old front line', to: 'line' }],
        },
        {
          id: 'line',
          title: 'The Old Front Line',
          location: 'line',
          encounter: 'trench',
          read: ['The road drops into a strip of grey ground between two lines of old trenches. As you step into it, helmets rise along both lines, and a voice calls out: “Halt! Who goes there?”'],
          notes: 'Cross the line. Sam can go no further; he waves them on.',
          next: [{ label: 'Ashby Cross', to: 'rose' }],
        },
        {
          id: 'rose',
          title: 'Miss Rose Penhallow',
          location: 'village',
          npcs: ['rose'],
          read: ['In a little cottage at Ashby Cross, by a low fire, a very old woman opens a muddy envelope with shaking fingers, and reads. Then she reads it again. Then she laughs, and cries, and holds it to her heart. “Home by Christmas,” she says. “The silly boy.”'],
          notes: 'Outside, on the road, two figures in uniform wave, and walk away together into the morning. The end.',
          next: [],
        },
      ],
    },
  ],
}
