import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** Halloween campaign, level 8. Darker. */
export const nightTheDeadCameHome: Adventure = {
  id: 'night-the-dead-came-home',
  holiday: 'halloween',
  format: 'Campaign',
  title: 'The Night the Dead Came Home',
  tagline: 'Every Hallowe’en the dead visit Blackmere for one night. This year they will not leave.',
  levels: '8',
  players: '3–5',
  length: '2–3 sessions (about 8–10 hours)',
  pitch:
    'In the marsh village of Blackmere, All Hallows’ Eve is a family night. Candles in every window, an empty place laid at every table, and at midnight the dead come home: ' +
    'pale, quiet and loving, to sit by the fire for one night. At cockcrow they go back to the churchyard. This year, cockcrow came and went. The dead are still in the houses. ' +
    'And they are getting hungry.',
  background:
    'Blackmere’s gravedigger, **Sexton Silas Crowe**, lost his wife and daughter to fever ten years ago. Every Hallowe’en he has watched them come home and leave again at dawn, ' +
    'and every year it has broken his heart. This year, the Halloween leaf of the Almanac fell into his hands, and with it, a whisper from the Hollow King: “Keep them.”\n' +
    'Crowe used the leaf to bind the church bell so it cannot ring the dead home at cockcrow. The kindly dead are trapped among the living, and the longer they stay, the more they change: ' +
    'into **ghouls**, **ghasts** and **wights**. The worst of them, the old Lord of the Marsh buried in the crypt, has become a **wraith** and is gathering an army.\n' +
    'Crowe’s own wife and daughter are beginning to change too. He cannot bear it, and he cannot let them go.',
  running:
    'A darker campaign. Keep it sad as well as scary: the monsters were people’s grandparents.\n' +
    '**The shape of it.** Hallowe’en night and the morning after (Scene 1); the turning dead (Scene 2); the church and the silent bell (Scene 3); the sexton’s house (Scene 4); ' +
    'the crypt of the Marsh Lord (Scene 5); and ringing them home (Scene 6).\n' +
    '**The clock.** Each night the bell stays silent, more of the dead turn. Night 1: a few ghouls. Night 2: ghasts and wights. Night 3: the wraith leads them on the living.\n' +
    '**Scaling.** For 3 characters, remove a wight from each fight. For 5, add two ghouls to each.\n' +
    '**Level up.** The party reaches level 9 at the end.\n' +
    yearNote('in Sexton Crowe’s hands, wrapped round the bell-rope as a binding. It is his last link with his family; taking it from him by force is easy, getting him to give it up is kinder.'),
  npcs: [
    {
      key: 'crowe',
      name: 'Sexton Silas Crowe',
      role: 'The gravedigger',
      race: 'Human',
      attitude: 'Indifferent',
      location: 'sexton',
      appearance: 'A tall bony man in a black coat, a spade over his shoulder, grief carved into his face.',
      personality: 'Gentle, broken, stubborn. He is not evil; he cannot let go.',
      secrets: 'He holds the leaf. If his wife Mary asks him to let them go (she can, if the party reaches her before she turns), he does.',
    },
    {
      key: 'mary',
      name: 'Mary Crowe',
      role: 'The sexton’s dead wife',
      race: 'Human',
      attitude: 'Friendly',
      location: 'sexton',
      appearance: 'A pale woman in a blue dress, translucent, her hands getting longer and sharper.',
      personality: 'Kind, sad, frightened of what she is becoming.',
      secrets: 'She knows what is happening to her. She wants to go home.',
    },
    {
      key: 'vicar',
      name: 'Reverend Ann Lowe',
      role: 'The vicar of Blackmere',
      race: 'Half-Elf',
      attitude: 'Friendly',
      location: 'church',
      appearance: 'Young, practical, sleeves rolled up, holding a lantern and a cricket bat.',
      personality: 'Brave, funny, tired.',
      secrets: 'She has been sheltering children in the church tower. She knows the bell has been bound.',
    },
    {
      key: 'lord',
      name: 'The Marsh Lord',
      role: 'A wraith (villain)',
      race: 'Undead',
      attitude: 'Hostile',
      location: 'crypt',
      appearance: 'A tall shadow in rusted armour and a crown, with eyes like marsh-lights.',
      personality: 'Cold, ambitious, contemptuous of the living.',
      secrets: 'He was a tyrant in life. He has no family to go home to, and wants the village for himself.',
    },
  ],
  locations: [
    { key: 'village', name: 'Blackmere', type: 'Marsh village', description: 'A huddle of cottages on an island in the marsh, every window lit with candles.' },
    { key: 'church', name: 'St Hild’s Church', type: 'Church', parent: 'village', description: 'An old flint church with a squat tower and a great bronze bell, and a churchyard of leaning stones.' },
    { key: 'sexton', name: 'The Sexton’s Cottage', type: 'Cottage', parent: 'village', description: 'A small cottage at the churchyard gate, its table laid for three.' },
    { key: 'crypt', name: 'The Marsh Lord’s Crypt', type: 'Crypt', parent: 'church', description: 'A vaulted crypt beneath the church, its tombs broken open.' },
  ],
  monsters: [
    { key: 'ghoul', srd: 'ghoul', name: 'Turning Dead' },
    { key: 'ghast', srd: 'ghast' },
    { key: 'wight', srd: 'wight' },
    { key: 'wraith', srd: 'wraith', name: 'The Marsh Lord' },
    { key: 'specter', srd: 'specter' },
  ],
  items: [
    leaf('All Hallows’ Eve', 'you can see and speak with the ghosts of the dead, and you have Advantage on saves against being Frightened by undead.'),
    { key: 'lantern', name: 'Lantern of Revealing', srd: 'lantern-of-revealing' },
    { key: 'mace', name: 'Mace of Disruption', srd: 'mace-of-disruption' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
  ],
  encounters: [
    {
      key: 'cottages',
      name: 'Guests Who Won’t Leave',
      location: 'village',
      difficulty: 'Medium',
      monsters: [
        { m: 'ghoul', count: 4 },
        { m: 'ghast', count: 1 },
      ],
      setup: 'A family barricaded in their kitchen; their dead grandparents, now ghouls, scratching at the door.',
      tactics: 'They want the living, but hesitate at their own names (a successful DC 14 Persuasion makes one stop for a round).',
    },
    {
      key: 'churchyard',
      name: 'The Churchyard',
      location: 'church',
      difficulty: 'Hard',
      monsters: [
        { m: 'wight', count: 2 },
        { m: 'ghoul', count: 3 },
        { m: 'specter', count: 2 },
      ],
      npcs: ['vicar'],
      setup: 'The dead besiege the church tower, where the vicar and the children are hiding.',
      tactics: 'The wights lead; the ghouls climb the walls; the specters slip through.',
      treasure: ['lantern', 'healing'],
    },
    {
      key: 'crypt-fight',
      name: 'The Marsh Lord',
      location: 'crypt',
      difficulty: 'Deadly',
      monsters: [
        { m: 'wraith', count: 1 },
        { m: 'wight', count: 2 },
        { m: 'specter', count: 2 },
      ],
      npcs: ['lord'],
      setup: 'In the crypt, the Marsh Lord sits on his broken tomb, raising specters from the slain.',
      tactics: 'The wraith drains life and makes specters of the fallen; the wights guard him.',
      treasure: ['mace'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: The Guests',
      scenes: [
        {
          id: 'morning',
          title: 'The Morning After',
          location: 'village',
          read: [
            'Last night you watched Blackmere’s dead come home: pale figures walking out of the churchyard mist, through gates held open for them, to sit at their families’ tables in the candlelight. It was beautiful.',
            'This morning, the cock crowed, and the bell did not ring, and the dead are still here. In the cottage across the lane, a little girl is crying. “Granny won’t go,” she says. “And she’s got so thin.”',
          ],
          notes: 'Set the scene: the dead are still in every home, sitting quietly. Ask around: the bell rings the dead home at cockcrow every year, but it did not this year. The vicar is in the church. The sexton has not been seen.',
          checks: [{ skill: 'Intelligence (Religion)', dc: 14, text: 'The dead were bound here by something, and the longer they stay, the more they will turn.' }],
          next: [{ label: 'Nightfall', to: 'turning' }],
        },
        {
          id: 'turning',
          title: 'The Turning',
          location: 'village',
          encounter: 'cottages',
          read: ['As night falls, the candles in the windows gutter. In house after house, the dead stand up from the table. Their faces have grown thin and grey. Their nails have grown long.'],
          notes: 'Save the family. After the fight, a dying ghoul (a grandmother) says: “The bell. Ring the bell. Let us go.”',
          next: [{ label: 'To the church', to: 'church' }],
        },
        {
          id: 'church',
          title: 'St Hild’s',
          location: 'church',
          npcs: ['vicar'],
          encounter: 'churchyard',
          read: ['The churchyard is full of the dead, swarming round the church tower. At the top of the tower, a lantern swings. A woman’s voice yells down: “I’ve got a cricket bat and I’m not afraid to use it!”'],
          notes: 'Saved, the vicar shows them the bell: its rope is wound with a gold-edged page, and it will not move. “Silas did this,” she says. “The sexton. I saw him.”',
          checks: [{ skill: 'Intelligence (Arcana)', dc: 16, text: 'The page binds the bell. Only the one who bound it, or its destruction, can free it.' }],
          next: [{ label: 'The sexton’s cottage', to: 'sexton' }],
        },
      ],
    },
    {
      title: 'Part 2: Letting Go',
      scenes: [
        {
          id: 'sexton',
          title: 'Three Places at the Table',
          location: 'sexton',
          npcs: ['crowe', 'mary'],
          read: ['In the sexton’s cottage, a tall man in black sits at a table laid for three. Opposite him, a pale woman and a pale girl are holding his hands. They are changing. He knows it. He will not let go.'],
          notes:
            'This is the heart of the campaign. Crowe will not fight, only plead. Mary can be reached (Persuasion DC 15, Advantage with the leaf’s ghost-speech) and asks him to let them go. If he does, he unwinds the leaf from the bell-rope himself.\n' +
            'But the Marsh Lord will not let the bell ring: he gathers the dead to stop it.',
          items: ['leaf'],
          next: [{ label: 'Into the crypt', to: 'crypt' }],
        },
        {
          id: 'crypt',
          title: 'The Marsh Lord',
          location: 'crypt',
          npcs: ['lord'],
          encounter: 'crypt-fight',
          read: ['Under the church, the tombs have burst open. On the largest sits a shadow in a rusted crown, and around him, the specters of the slain bow low. “This village is mine now,” he says. “The living will serve the dead.”'],
          notes: 'Destroy the Marsh Lord. While he exists, the bell cannot ring.',
          next: [{ label: 'Ring them home', to: 'bell' }],
        },
        {
          id: 'bell',
          title: 'Ring Them Home',
          location: 'church',
          npcs: ['crowe', 'mary', 'vicar'],
          read: ['At cockcrow, Silas Crowe climbs the tower and pulls the rope. The great bell rings out over the marsh, and all through Blackmere, pale figures stand up from the tables, kiss their families, and walk home through the mist to the churchyard. The last to go are a woman in a blue dress and a little girl, waving.'],
          notes: 'The village pays the party what it can (150 gp each) and the vicar blesses them. Crowe gives up his spade and lays a fourth place at his table every Hallowe’en: for the heroes. The end. The party reaches level 9.',
          next: [],
        },
      ],
    },
  ],
}

/** A light spooky one-shot for level 3. */
export const trickOrTreat: Adventure = {
  id: 'trick-or-treat',
  holiday: 'halloween',
  format: 'One-shot',
  title: 'Trick or Treat',
  tagline: 'The witch at the end of the lane gives the best sweets. This year she is giving out tricks.',
  levels: '3',
  players: '2–5',
  length: '1 session (about 3 hours)',
  pitch:
    'Every Hallowe’en, the children of Little Hallow go guising door to door in masks, and every year the last house they visit is Granny Hob’s cottage at the end of the lane, ' +
    'where she gives out the best toffee apples in the land. This year the children went in, and came out as pumpkins. Talking pumpkins. Very upset talking pumpkins.',
  background:
    'Granny Hob is a kindly hedge-witch. Her new apprentice, a mischievous **imp** called **Snigget** disguised as a black cat, has switched her treat cauldron for a trick cauldron, ' +
    'and locked Granny in her own cellar. Snigget wants to turn the whole village into pumpkins and rule them as the Pumpkin King.',
  running:
    'A light Hallowe’en one-shot, good for young players. Scary but silly. The pumpkin children are fine once the spell is broken.\n' +
    '**Scaling.** For 2 players, use 2 scarecrows (awakened shrubs). For 5, add a shadow.',
  npcs: [
    {
      key: 'granny',
      name: 'Granny Hob',
      role: 'A kindly witch',
      race: 'Gnome',
      attitude: 'Friendly',
      location: 'cottage',
      appearance: 'Tiny, round, pointy hat, apron covered in toffee.',
      personality: 'Kind, absent-minded, furious when she gets out of the cellar.',
      secrets: 'She knows the counter-spell: the pumpkins must eat a toffee apple from the real treat cauldron.',
    },
    {
      key: 'snigget',
      name: 'Snigget',
      role: 'An imp disguised as a cat',
      race: 'Fiend',
      attitude: 'Hostile',
      location: 'cottage',
      appearance: 'A black cat with a crooked smile. In truth, a small red imp with a pumpkin on its head.',
      personality: 'Giggly, sneaky, very full of itself.',
      secrets: 'It is terrified of Granny Hob.',
    },
  ],
  locations: [
    { key: 'village', name: 'Little Hallow', type: 'Village', description: 'A crooked village of thatched cottages, lit with carved turnip lanterns.' },
    { key: 'cottage', name: 'Granny Hob’s Cottage', type: 'Cottage', parent: 'village', description: 'A crooked cottage with a pumpkin patch, a cauldron by the door, and a very large black cat on the step.' },
  ],
  monsters: [
    { key: 'imp', srd: 'imp', name: 'Snigget' },
    { key: 'scarecrow', srd: 'awakened-shrub', name: 'Scarecrow' },
    { key: 'bats', srd: 'swarm-of-bats' },
    { key: 'shadow', srd: 'shadow' },
  ],
  items: [
    { key: 'apple', name: 'Toffee Apple', type: 'Food', rarity: 'Common', description: 'From Granny Hob’s real cauldron. Ends any transformation spell on whoever eats it.' },
    { key: 'broom', name: 'Broom of Flying', srd: 'broom-of-flying' },
  ],
  encounters: [
    {
      key: 'patch',
      name: 'The Pumpkin Patch',
      location: 'cottage',
      difficulty: 'Medium',
      monsters: [
        { m: 'scarecrow', count: 4 },
        { m: 'bats', count: 1 },
      ],
      setup: 'Scarecrows in the pumpkin patch turn their heads to watch the party come up the path.',
      tactics: 'They lurch and grab. Fire scares them (and it is a pumpkin patch, so careful).',
    },
    {
      key: 'kitchen',
      name: 'The Pumpkin King',
      location: 'cottage',
      difficulty: 'Medium',
      monsters: [
        { m: 'imp', count: 1 },
        { m: 'shadow', count: 1 },
      ],
      npcs: ['snigget'],
      setup: 'Snigget sits on the kitchen table wearing a crown, stirring the trick cauldron. A shadow lurks in the corner.',
      tactics: 'Snigget turns invisible and throws pumpkin seeds; the shadow drains strength. Saying “Granny’s coming!” makes Snigget panic.',
      treasure: ['broom'],
    },
  ],
  chapters: [
    {
      title: 'Hallowe’en Night',
      scenes: [
        {
          id: 'pumpkins',
          title: 'The Pumpkin Children',
          location: 'village',
          read: ['A dozen pumpkins are sitting in the lane outside the village hall, crying. One of them has a little witch’s hat on. “We went to Granny Hob’s,” sobs the pumpkin, “and she gave us treats, and the treats were TRICKS!”'],
          notes: 'The pumpkin children explain. The parents beg the party to go to the cottage.',
          next: [{ label: 'Up the lane', to: 'patch' }],
        },
        {
          id: 'patch',
          title: 'The Pumpkin Patch',
          location: 'cottage',
          encounter: 'patch',
          read: ['At the end of the lane, Granny Hob’s cottage glows orange. A black cat sits on the step, grinning. In the pumpkin patch, the scarecrows are moving.'],
          notes: 'The cat vanishes indoors when the fight starts.',
          next: [{ label: 'Into the cottage', to: 'cellar' }],
        },
        {
          id: 'cellar',
          title: 'The Cellar',
          location: 'cottage',
          npcs: ['granny'],
          read: ['From under the kitchen floor comes a thumping and a muffled voice: “Let me OUT, you little horror!”'],
          notes: 'Freeing Granny (the trapdoor is locked, Thieves’ Tools DC 13 or Strength DC 14) gets the counter-spell and her help in the fight.',
          next: [{ label: 'The kitchen', to: 'king' }],
        },
        {
          id: 'king',
          title: 'The Pumpkin King',
          location: 'cottage',
          npcs: ['snigget'],
          encounter: 'kitchen',
          read: ['In the kitchen, on the table, sits a small red imp with a pumpkin crown, cackling over a bubbling cauldron.'],
          notes: 'Defeat Snigget, and the real treat cauldron is under the table.',
          next: [{ label: 'Treats for all', to: 'treats' }],
        },
        {
          id: 'treats',
          title: 'Treats for All',
          location: 'village',
          npcs: ['granny'],
          read: ['One by one, the pumpkins eat their toffee apples, and one by one, with a pop, they turn back into children, sticky and grinning.'],
          notes: 'Granny Hob gives the party her old broom as thanks. The end.',
          items: ['apple'],
          next: [],
        },
      ],
    },
  ],
}

/** A dark, high-level one-shot for level 12. */
export const gallowsHill: Adventure = {
  id: 'gallows-hill',
  holiday: 'halloween',
  format: 'One-shot',
  title: 'The House on Gallows Hill',
  tagline: 'One night a year the old house opens its doors. Its master is always hungry.',
  levels: '12',
  players: '3–5',
  length: '1 long session (about 4–5 hours)',
  pitch:
    'Gallows Hill House has stood empty for a hundred years. Every Hallowe’en its windows light up, music plays, and carriages arrive from nowhere carrying guests in old-fashioned clothes. ' +
    'Tonight, the Duke of Ambry’s daughter was seen getting into one of the carriages. The Duke will give anything to have her back before dawn.',
  background:
    'The house belongs to **Count Valerian Morne**, a **vampire** who holds a masked ball every Hallowe’en. His guests are his spawn and his victims’ ghosts. Each year he chooses a new bride from the living. ' +
    'This year he chose **Lady Celia Ambry**, who was charmed through her bedroom window. At dawn, after the last dance, he will drink her dry, and she will rise as his newest spawn.\n' +
    'Morne’s coffin lies in the chapel crypt under the house. The house itself is alive with his will.',
  running:
    'A horror one-shot for experienced players. Morne is a real threat: let the party feel hunted. The ball is the centrepiece: masks, dancing, whispers, and every guest a monster.\n' +
    '**Scaling.** For 3 characters, remove two vampire spawn. For 5, add a third.',
  npcs: [
    {
      key: 'morne',
      name: 'Count Valerian Morne',
      role: 'A vampire (villain)',
      race: 'Vampire',
      attitude: 'Hostile',
      location: 'house',
      appearance: 'Tall, beautiful, dressed in black velvet and an antique silver mask.',
      personality: 'Courteous, witty, merciless. He loves a challenge and hates boredom.',
      secrets: 'He sleeps in the chapel crypt; his coffin is beneath the altar.',
    },
    {
      key: 'celia',
      name: 'Lady Celia Ambry',
      role: 'The Count’s chosen bride',
      race: 'Human',
      attitude: 'Friendly',
      location: 'house',
      appearance: 'Nineteen, in a white ballgown, dancing with blank eyes.',
      personality: 'Charmed. Underneath, terrified and fighting.',
      secrets: 'If she hears her own name spoken by someone who loves her (or a hero who succeeds at DC 17 Persuasion), she can fight the charm for one round.',
    },
    {
      key: 'ghost',
      name: 'The Last Bride',
      role: 'A ghost',
      race: 'Undead',
      attitude: 'Friendly',
      location: 'house',
      appearance: 'A pale young woman in a wedding dress a hundred years out of date.',
      personality: 'Sad and desperate to help.',
      secrets: 'She can show the party the secret way into the crypt.',
    },
  ],
  locations: [
    { key: 'house', name: 'Gallows Hill House', type: 'Mansion', description: 'A tall black house on a hill, every window lit, music spilling out into the dark.' },
    { key: 'crypt', name: 'The Chapel Crypt', type: 'Crypt', parent: 'house', description: 'A chapel under the house, desecrated, with a black coffin under the altar.' },
  ],
  monsters: [
    { key: 'vampire', srd: 'vampire', name: 'Count Valerian Morne' },
    { key: 'spawn', srd: 'vampire-spawn', name: 'Masked Guest' },
    { key: 'ghost', srd: 'ghost', name: 'Ballroom Ghost' },
    { key: 'familiar', srd: 'vampire-familiar', name: 'Butler' },
    { key: 'swarm', srd: 'swarm-of-bats' },
  ],
  items: [
    { key: 'sunblade', name: 'Sun Blade', srd: 'sun-blade' },
    { key: 'amulet', name: 'Amulet of Proof against Detection and Location', srd: 'amulet-of-proof-against-detection-and-location' },
  ],
  encounters: [
    {
      key: 'ball',
      name: 'The Masked Ball',
      location: 'house',
      difficulty: 'Hard',
      monsters: [
        { m: 'spawn', count: 3 },
        { m: 'ghost', count: 2 },
        { m: 'familiar', count: 1 },
      ],
      setup: 'If the party is unmasked or attacks, the ball turns: the guests take off their masks, and they all have fangs.',
      tactics: 'The spawn surround; the ghosts possess heroes and make them dance; the butler bars the doors.',
    },
    {
      key: 'crypt-fight',
      name: 'The Count',
      location: 'crypt',
      difficulty: 'Deadly',
      monsters: [
        { m: 'vampire', count: 1 },
        { m: 'swarm', count: 2 },
      ],
      npcs: ['morne', 'celia'],
      setup: 'In the chapel crypt, the Count leans over Celia on the altar. Bats fill the vaults.',
      tactics: 'He charms, bites and turns to mist when hurt. He will return to his coffin; destroying it is the only way to end him.',
      treasure: ['sunblade', 'amulet'],
    },
  ],
  chapters: [
    {
      title: 'The Ball',
      scenes: [
        {
          id: 'duke',
          title: 'The Duke’s Plea',
          location: 'house',
          read: ['The Duke of Ambry stands at the bottom of Gallows Hill, a grey old man in a fur coat, gripping his cane. Above, the house blazes with light, and a waltz drifts down. “My daughter is in there,” he says. “Bring her back before dawn and I will give you anything I own.”'],
          notes: 'The Duke offers 5,000 gp. He gives the party four masks, invitations he bought from a dead man, and tells them what he knows: the house wakes every Hallowe’en; nobody who has gone in has come out.',
          checks: [{ skill: 'Intelligence (Religion)', dc: 15, text: 'A vampire, and its weaknesses.' }],
          next: [{ label: 'Enter the ball', to: 'ball' }],
        },
        {
          id: 'ball',
          title: 'The Masked Ball',
          location: 'house',
          npcs: ['morne', 'celia', 'ghost'],
          encounter: 'ball',
          read: ['A ballroom of black and gold, a hundred masked dancers turning slowly under chandeliers. At the centre, a tall man in a silver mask dances with a girl in white. Her eyes are empty. None of the dancers cast shadows.'],
          notes: 'Mingle (Deception DC 15 to pass as a guest). The Last Bride’s ghost finds the party and shows them the way to the crypt. The Count notices the party and enjoys the game.',
          checks: [{ skill: 'Charisma (Deception)', dc: 15, text: 'Pass as a guest at the ball.' }],
          next: [{ label: 'Follow the ghost', to: 'crypt' }],
        },
        {
          id: 'crypt',
          title: 'The Chapel Crypt',
          location: 'crypt',
          npcs: ['morne', 'celia'],
          encounter: 'crypt-fight',
          read: ['Behind a panel, stairs wind down to a chapel. The altar has been overturned, and on it lies Celia Ambry. Above her, the Count takes off his silver mask. “You came,” he says. “How very kind. I was getting bored.”'],
          notes: 'Save Celia, destroy the coffin, and end the Count.',
          next: [{ label: 'Dawn', to: 'dawn' }],
        },
        {
          id: 'dawn',
          title: 'Dawn on Gallows Hill',
          location: 'house',
          npcs: ['celia'],
          read: ['As the sun rises, the house groans, and its lights go out one by one. By the time you reach the bottom of the hill with Celia, it is a ruin, as it has been for a hundred years.'],
          notes: 'The Duke pays. If the Count was destroyed in his coffin, the house never lights up again. If not, next Hallowe’en, the music plays again. The end.',
          next: [],
        },
      ],
    },
  ],
}
