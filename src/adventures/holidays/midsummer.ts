import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Midsummer campaign, level 7. */
export const shortestNight: Adventure = {
  id: 'shortest-night',
  holiday: 'midsummer',
  format: 'Campaign',
  title: 'The Shortest Night',
  tagline: 'On Midsummer Eve the night is meant to last a few hours. This one has lasted a week.',
  levels: '7',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'Every Midsummer, folk gather at the Sarsen Ring, a circle of giant standing stones on the downs, to watch the sun rise through the Heel Stone. ' +
    'This year the sun never rose. It has been midnight on Midsummer Eve for seven days. The fey revel in the stones has not stopped dancing, and every mortal who joins it cannot leave.',
  background:
    'Under the Sarsen Ring lies **Ysolde of the Coils**, a **spirit naga** bound there by the stone-raisers three thousand years ago. Each Midsummer dawn, the first sunbeam through the Heel Stone renews her binding.\n' +
    'The Midsummer leaf of the Almanac fell into the circle and froze the night at midnight. With no dawn, the binding weakens, and Ysolde is rising. She has bewitched the fey revel to keep dancing, ' +
    'drawing mortals in so their life feeds her. In three more nights she will be free.\n' +
    'To end the night: break the revel, find the leaf (held by the revel’s queen, a vain fey called **Lady Moth**), and set it on the altar stone. Dawn will come; the binding holds; Ysolde must be beaten back into the earth.',
  running:
    '**The shape of it.** The endless night (Scene 1); the revel in the stones (Scene 2); the barrow of the stone-raisers (Scene 3); Lady Moth’s bargain (Scene 4); ' +
    'under the stones (Scene 5); and the dawn (Scene 6).\n' +
    '**The revel.** Anyone who hears the music must make a DC 15 Wisdom save each hour or join the dance (as the Otto’s Irresistible Dance spell, but lasting until dawn). Earplugs give Advantage; deaf characters are immune.\n' +
    '**Scaling.** For 3 characters, remove the wraith from the final fight. For 5, add a second wraith.\n' +
    '**Level up.** The party reaches level 8 at the end.\n' +
    yearNote('held by Lady Moth, the revel’s queen, who has made it her crown. She will trade it, for something lovelier.'),
  npcs: [
    {
      key: 'moth',
      name: 'Lady Moth',
      role: 'Queen of the revel',
      race: 'Fey',
      attitude: 'Indifferent',
      location: 'ring',
      appearance: 'A tall pale woman with grey-brown moth wings, a crown of gold vellum, and a gown made of moonlight.',
      personality: 'Vain, bored, delighted by gifts and flattery. She does not know she is bewitched.',
      secrets: 'She will trade the leaf-crown for a gift she has never seen before (a song written for her, a true secret, a mortal’s memory of the sun). Insight DC 16 reveals she is under another’s spell.',
    },
    {
      key: 'gideon',
      name: 'Gideon Hale',
      role: 'A shepherd who escaped the dance',
      race: 'Human',
      attitude: 'Friendly',
      location: 'downs',
      appearance: 'A young man in a smock, feet bleeding, eyes wide.',
      personality: 'Exhausted, shaking, grateful.',
      secrets: 'He stuffed his ears with wool and got away. His sweetheart Bess is still dancing.',
    },
    {
      key: 'druid',
      name: 'Old Sarra',
      role: 'The last stone-keeper',
      race: 'Elf',
      attitude: 'Friendly',
      location: 'barrow',
      appearance: 'Ancient, white-haired, with blue spiral tattoos and a staff of yew.',
      personality: 'Grim, patient, speaks of thousands of years as yesterday.',
      secrets: 'She knows about Ysolde, and that the dawn binding needs the Heel Stone, the altar stone, and something of the year’s turning (the leaf).',
    },
    {
      key: 'ysolde',
      name: 'Ysolde of the Coils',
      role: 'A spirit naga (villain)',
      race: 'Naga',
      attitude: 'Hostile',
      location: 'under',
      appearance: 'A great black serpent with a woman’s face, pale as the moon.',
      personality: 'Ancient, hungry, polite and contemptuous.',
      secrets: 'If killed, she reforms in days unless the binding is renewed at dawn.',
    },
  ],
  locations: [
    { key: 'downs', name: 'The Wiltmoor Downs', type: 'Chalk hills', description: 'Rolling chalk hills under a sky of fixed stars, the moon stuck at its height.' },
    { key: 'ring', name: 'The Sarsen Ring', type: 'Stone circle', parent: 'downs', description: 'A great ring of standing stones capped with lintels, full of firelight, music and dancing figures.' },
    { key: 'barrow', name: 'The Long Barrow', type: 'Barrow', parent: 'downs', description: 'A long chambered barrow a mile from the Ring, where the stone-raisers are buried.' },
    { key: 'under', name: 'Under the Stones', type: 'Underground temple', parent: 'ring', description: 'A great hall carved in the chalk beneath the Ring, its ceiling held by the roots of the stones themselves.' },
  ],
  monsters: [
    { key: 'satyr', srd: 'satyr', name: 'Revel Piper' },
    { key: 'wisp', srd: 'will-o-wisp' },
    { key: 'wraith', srd: 'wraith', name: 'Stone-Raiser Wraith' },
    { key: 'wight', srd: 'wight', name: 'Barrow Guardian' },
    { key: 'naga', srd: 'spirit-naga', name: 'Ysolde of the Coils' },
    { key: 'blink', srd: 'blink-dog' },
  ],
  items: [
    leaf('Midsummer', 'you can cast Daylight once per day, and you do not need to sleep on the night of a solstice.'),
    { key: 'sunstone', name: 'Sunstone Amulet', type: 'Wondrous item', rarity: 'Rare', description: 'An amber amulet with a sunbeam trapped inside. Once per day, release it to cast Sunbeam (save DC 15).' },
    { key: 'cloak', name: 'Cloak of Displacement', srd: 'cloak-of-displacement' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'revel-fight',
      name: 'The Revel',
      location: 'ring',
      difficulty: 'Medium',
      monsters: [
        { m: 'satyr', count: 4 },
        { m: 'wisp', count: 2 },
      ],
      setup: 'If the party tries to drag dancers out, the revel’s pipers and wisps turn on them.',
      tactics: 'Satyrs play the dance music (see How to run it); wisps zap anyone not dancing. Breaking every pipe ends the dance for the mortals.',
    },
    {
      key: 'barrow-fight',
      name: 'The Long Barrow',
      location: 'barrow',
      difficulty: 'Hard',
      monsters: [
        { m: 'wight', count: 3 },
        { m: 'blink', count: 2 },
      ],
      npcs: ['druid'],
      setup: 'The barrow’s guardians have woken with Ysolde. Old Sarra holds them at the door of the inner chamber with her staff.',
      tactics: 'The wights fight to keep the living out; the blink dogs (Sarra’s, terrified) attack anything that is not her.',
      treasure: ['sunstone', 'healing'],
    },
    {
      key: 'naga-fight',
      name: 'Ysolde Rising',
      location: 'under',
      difficulty: 'Deadly',
      monsters: [
        { m: 'naga', count: 1 },
        { m: 'wraith', count: 1 },
      ],
      npcs: ['ysolde'],
      setup: 'In the hall beneath the stones, Ysolde coils around the central root as the first grey light leaks down from above.',
      tactics: 'She casts from a distance and bites anyone who climbs toward the light. Once the leaf is on the altar above, every round of light deals her 10 radiant damage.',
      treasure: ['cloak'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Endless Night',
      scenes: [
        {
          id: 'night',
          title: 'Seven Midnights',
          location: 'downs',
          npcs: ['gideon'],
          read: [
            'The stars have not moved for a week. The moon hangs fat and still above the downs. The crickets sing the same song, over and over. And from the Sarsen Ring on the hill, music is drifting: pipes and drums and laughter, the same tune it has been playing for seven days.',
            'A young man staggers out of the dark toward your fire, his feet bloody, his ears stuffed with wool. “Don’t listen,” he gasps. “Whatever you do, don’t listen to the music.”',
          ],
          notes: 'Gideon explains: the Midsummer revel began, the sun did not rise, and everyone who went into the Ring is still dancing. His sweetheart Bess is one. He mentions the old stone-keeper in the Long Barrow.',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 15, text: 'Time itself is held still here. Something is anchoring the night.' }],
          next: [
            { label: 'Go to the Ring', to: 'revel' },
            { label: 'Find the stone-keeper', to: 'barrow' },
          ],
        },
        {
          id: 'revel',
          title: 'The Revel in the Stones',
          location: 'ring',
          npcs: ['moth'],
          encounter: 'revel-fight',
          read: ['Inside the Ring, a hundred figures whirl round a bonfire: fey in silks and leaves, and among them mortals in their Midsummer best, exhausted, feet bleeding, still dancing. On a throne of turf sits a pale woman with moth wings, wearing a crown of gold-edged vellum.'],
          notes: 'Each hour here, the music save (see How to run it). Lady Moth is delighted to meet newcomers. Attacking openly triggers the fight. She will talk about trading her crown.',
          next: [
            { label: 'Find the stone-keeper', to: 'barrow' },
            { label: 'Bargain with Lady Moth', to: 'moth' },
          ],
        },
        {
          id: 'barrow',
          title: 'The Long Barrow',
          location: 'barrow',
          npcs: ['druid'],
          encounter: 'barrow-fight',
          read: ['The Long Barrow’s great stone door is open. Inside, an old woman with blue tattoos stands in the passage with her staff blazing, and pale shapes in rotted furs press toward her.'],
          notes: 'Saved, Old Sarra tells them about Ysolde, the binding, and what must be done: the crown on the altar stone, and someone to hold Ysolde below while dawn breaks.',
          next: [{ label: 'Bargain with Lady Moth', to: 'moth' }],
        },
      ],
    },
    {
      title: 'Part 2: Dawn',
      scenes: [
        {
          id: 'moth',
          title: 'Lady Moth’s Bargain',
          location: 'ring',
          npcs: ['moth'],
          read: ['Lady Moth leans forward on her turf throne, delighted. “You want my crown? How bold. What will you give me for it? It must be something I have never seen before.”'],
          notes:
            'Any truly new gift will do (Persuasion DC 16, or DC 12 for something heartfelt). Breaking her bewitchment (Dispel Magic DC 15, or Insight then persuading her) makes her an ally, furious at Ysolde. Once the crown is off her head, the music falters, and below, something roars.',
          items: ['leaf'],
          next: [{ label: 'Down beneath the stones', to: 'under' }],
        },
        {
          id: 'under',
          title: 'Under the Stones',
          location: 'under',
          npcs: ['ysolde'],
          encounter: 'naga-fight',
          read: ['A stair opens in the altar stone, down into the chalk. Far below, in a hall held up by the roots of the stones, a great black serpent with a woman’s face uncoils. “Too late,” she says. “I am almost awake.”'],
          notes: 'Someone must set the leaf on the altar above while others hold Ysolde below. When the first sunbeam strikes the Heel Stone, she is dragged back into the earth.',
          next: [{ label: 'Sunrise', to: 'dawn' }],
        },
        {
          id: 'dawn',
          title: 'Sunrise',
          location: 'ring',
          npcs: ['moth', 'gideon'],
          read: ['The sun comes up over the downs, a sliver of gold, and its first beam shoots straight through the Heel Stone into the heart of the Ring. Everywhere, exhausted dancers fall into the grass, laughing and crying. The fey are gone, all but a single grey-brown moth on the altar stone.'],
          notes: 'Gideon finds Bess. The villages of the downs reward the party (100 gp each). The end. The party reaches level 8.',
          next: [],
        },
      ],
    },
  ],
}

/** A fey one-shot for level 4. */
export const changeling: Adventure = {
  id: 'changeling',
  holiday: 'midsummer',
  format: 'One-shot',
  title: 'The Changeling',
  tagline: 'A baby swapped on Midsummer Eve. Until dawn to swap him back.',
  levels: '4',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'On Midsummer Eve, Martha Cole went to check on her baby and found him gone. In his cradle was another baby: thin, sharp-eared, giggling, and eating the curtains. ' +
    'The old women of the village know what it means. If the real child is not fetched back from the fairy hill by dawn, he will never come back.',
  background:
    'The Midsummer folk of **Hob’s Hill** took baby Tom Cole and left one of their own, a fey child called **Nip**, in his place. They did it because their queen, **Lady Rowan**, ' +
    'is childless and lonely. The hill opens only on Midsummer night. To get Tom back, the party must enter, find him, and either win him back in a fey game, or trade Nip back with honour.',
  running:
    'A fairy-tale one-shot. The fey are tricky but not evil: they love games, bargains and manners. Breaking rules of hospitality (eating fey food, giving your name) has consequences.\n' +
    '**Scaling.** For 3 characters, remove the bugbear. For 5, add two more sprites.',
  npcs: [
    {
      key: 'martha',
      name: 'Martha Cole',
      role: 'A frantic mother',
      race: 'Human',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'A young woman in a nightgown, hair wild, holding a strange baby at arm’s length.',
      personality: 'Desperate, fierce, will go to the hill herself.',
      secrets: 'She has grown fond of the changeling in spite of herself. If Nip is treated kindly, the fey will be kinder.',
    },
    {
      key: 'rowan',
      name: 'Lady Rowan',
      role: 'Queen of Hob’s Hill',
      race: 'Fey',
      attitude: 'Indifferent',
      location: 'hill',
      appearance: 'Red berries in silver hair, a gown of leaves, eyes like a cat’s.',
      personality: 'Proud, lonely, loves riddles and games.',
      secrets: 'She will play a game for the child: three riddles, a race, or a dance. If the party loses, they must stay a year and a day.',
    },
    {
      key: 'nip',
      name: 'Nip',
      role: 'The changeling',
      race: 'Fey',
      attitude: 'Friendly',
      location: 'village',
      appearance: 'A baby with pointed ears, green eyes, and a mouthful of curtain.',
      personality: 'Giggly, hungry, chaotic.',
      secrets: 'If carried back to the hill, he will help the party by being very, very loud.',
    },
  ],
  locations: [
    { key: 'village', name: 'Coleford', type: 'Village', description: 'A sleepy village of thatched cottages, with Midsummer bonfires on every hill.' },
    { key: 'hill', name: 'Hob’s Hill', type: 'Fairy hill', description: 'A round green hill that, tonight, has a door in it, and inside, a hall of gold light and music.' },
  ],
  monsters: [
    { key: 'sprite', srd: 'sprite' },
    { key: 'bugbear', srd: 'bugbear-stalker', name: 'Hob the Doorkeeper' },
    { key: 'blink', srd: 'blink-dog', name: 'Rowan’s Hound' },
  ],
  items: [
    { key: 'cradle', name: 'Fey Cradle Charm', type: 'Wondrous item', rarity: 'Uncommon', description: 'A twist of rowan and red thread. A creature carrying it can’t be charmed by fey.' },
    { key: 'bag', name: 'Bag of Tricks', srd: 'bag-of-tricks' },
  ],
  encounters: [
    {
      key: 'door',
      name: 'The Hill Door',
      location: 'hill',
      difficulty: 'Medium',
      monsters: [
        { m: 'bugbear', count: 1 },
        { m: 'sprite', count: 3 },
      ],
      setup: 'Hob the doorkeeper, a great hairy goblin-thing, guards the door in the hill, with three sprites.',
      tactics: 'Hob only lets in those who answer his question (“What did you bring for the Queen?”). Otherwise, he fights.',
    },
    {
      key: 'chase',
      name: 'The Hounds',
      location: 'hill',
      difficulty: 'Medium',
      monsters: [{ m: 'blink', count: 3 }],
      setup: 'If the party steals Tom instead of winning him, Lady Rowan’s hounds give chase.',
      tactics: 'They teleport around the fleeing party and nip at heels. They stop at the hill’s edge.',
      treasure: ['bag'],
    },
  ],
  chapters: [
    {
      title: 'Midsummer Night',
      scenes: [
        {
          id: 'cradle',
          title: 'The Wrong Baby',
          location: 'village',
          npcs: ['martha', 'nip'],
          read: ['In the Coles’ cottage, by candlelight, a baby is sitting up in a cradle that is not his own, eating the curtain and giggling. His ears are pointed. His eyes are green as glass.'],
          notes: 'The village wise-woman explains: a changeling. The hill is open until dawn. She gives the party rowan charms and the rules: be polite, eat nothing, never give your true name.',
          items: ['cradle'],
          next: [{ label: 'To Hob’s Hill', to: 'door' }],
        },
        {
          id: 'door',
          title: 'The Door in the Hill',
          location: 'hill',
          encounter: 'door',
          read: ['A door of light stands open in the side of Hob’s Hill. In front of it squats a huge hairy goblin with a lantern. “Who comes to the Queen on Midsummer night?”'],
          notes: 'Bring Nip, and Hob is delighted to see him.',
          next: [{ label: 'The hall', to: 'hall' }],
        },
        {
          id: 'hall',
          title: 'The Hall Under the Hill',
          location: 'hill',
          npcs: ['rowan'],
          read: ['Inside, a golden hall full of music and feasting. On a throne of roots sits a woman with berries in her silver hair, rocking a cradle. In it sleeps a very ordinary, very human baby.'],
          notes: 'Bargain or play: three riddles (Intelligence DC 14 each), a race round the hall (Athletics DC 15), or a dance (Performance DC 15). Win two out of three. Or steal Tom and run (the hounds).',
          checks: [
            { skill: 'Intelligence', dc: 14, text: 'Answer one of Lady Rowan’s riddles.' },
            { skill: 'Charisma (Performance)', dc: 15, text: 'Out-dance the fey.' },
          ],
          next: [
            { label: 'Win him fairly', to: 'dawn' },
            { label: 'Grab him and run', to: 'run' },
          ],
        },
        {
          id: 'run',
          title: 'Run!',
          location: 'hill',
          encounter: 'chase',
          read: ['Behind you, a horn blows, and out of the light come silver hounds that flicker in and out of the air.'],
          notes: 'Reach the edge of the hill and the hounds stop.',
          next: [{ label: 'Dawn', to: 'dawn' }],
        },
        {
          id: 'dawn',
          title: 'Dawn',
          location: 'village',
          npcs: ['martha'],
          read: ['As the sun rises, you lay a sleeping baby in Martha Cole’s arms. She looks at him for a long time. Then she laughs and cries at once.'],
          notes: 'If the party treated Nip and the fey kindly, the Cole family has luck for ever after, and finds a bag of tricks on the doorstep. The end.',
          next: [],
        },
      ],
    },
  ],
}
