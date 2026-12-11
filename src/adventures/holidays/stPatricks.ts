import type { Adventure } from '../types'
import { leaf, yearNote } from './common'

/** St Patrick's Day campaign, level 4. */
export const serpentsReturn: Adventure = {
  id: 'serpents-return',
  holiday: 'st-patricks',
  format: 'Campaign',
  title: 'The Serpents’ Return',
  tagline: 'The snakes were driven out a thousand years ago. Someone has let them back in.',
  levels: '4',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'On the green isle of Inishmore there have been no snakes for a thousand years, not since the saint drove them into the sea with his staff and sealed them in a cave ' +
    'below the Cliffs of Carraig. Tomorrow is the saint’s feast: parades, music, shamrock on every coat. Tonight, a fisherman found a snake in his boat. By morning there are hundreds.',
  background:
    'The saint sealed the serpents in the Sea Cave with a stone carved with a shamrock. The St Patrick’s leaf of the Almanac, tumbling across the sea, struck the stone and cracked it, ' +
    'and the serpents began to wake.\n' +
    'Inside the cave sleeps their queen, **Nathair**, a **lamia** who was once a sea-priestess. She has been whispering to the town’s new harbourmaster, **Declan Rourke**, ' +
    'promising him gold from the drowned temple under the cliffs if he finishes breaking the seal. He is trying to do just that, tonight, before the feast.',
  running:
    '**The shape of it.** The eve of the feast and the first snakes (Scene 1); finding out where they come from (Scene 2); the saint’s staff in the old abbey (Scene 3); ' +
    'the harbourmaster’s betrayal (Scene 4); the Sea Cave and Nathair (Scenes 5–6); and the parade (Scene 7).\n' +
    '**The saint’s staff.** The party can find the saint’s blackthorn staff in the ruined abbey. Struck on the ground, it frightens snakes (each snake within 30 feet must make a DC 13 Wisdom save or be Frightened for a minute). Three uses.\n' +
    '**Scaling.** For 3 characters, remove one snake swarm from each fight. For 5, add a giant constrictor snake to the final fight.\n' +
    '**Level up.** The party reaches level 5 at the end.\n' +
    yearNote('wedged in the crack of the shamrock stone. Taking it out lets the seal be mended.'),
  npcs: [
    {
      key: 'siobhan',
      name: 'Siobhán Ní Bhriain',
      role: 'Keeper of the Green Lantern pub',
      race: 'Human',
      attitude: 'Friendly',
      location: 'town',
      appearance: 'Dark curls, a green ribbon, a fiddle never far from her hand.',
      personality: 'Quick-witted, fond of teasing, knows everybody.',
      secrets: 'Her grandmother taught her the saint’s old blessing, which completes the seal if spoken over the mended stone.',
    },
    {
      key: 'declan',
      name: 'Declan Rourke',
      role: 'The new harbourmaster (traitor)',
      race: 'Human',
      attitude: 'Hostile',
      location: 'harbour',
      appearance: 'Handsome, smiling, with gold rings on every finger and salt-water stains on his boots.',
      personality: 'Friendly, eager to help, too eager. Greedy underneath.',
      secrets: 'He is breaking the seal for Nathair’s promised gold. Caught, he begs, then tries to escape by boat.',
    },
    {
      key: 'brother',
      name: 'Brother Fiachra',
      role: 'The last monk of the old abbey',
      race: 'Dwarf',
      attitude: 'Friendly',
      location: 'abbey',
      appearance: 'Ancient, bald, a white beard to his knees, a hive of bees for company.',
      personality: 'Gentle and deaf; you have to shout.',
      secrets: 'He guards the saint’s staff and will lend it to anyone who answers him honestly why they want it.',
    },
    {
      key: 'nathair',
      name: 'Nathair',
      role: 'The serpent queen (villain)',
      race: 'Lamia',
      attitude: 'Hostile',
      location: 'cave',
      appearance: 'A beautiful woman to the waist, a great green serpent below, with a crown of sea-glass.',
      personality: 'Patient, cold, bitter about her thousand-year prison.',
      secrets: 'She can be bargained with: if she is allowed to go far out to sea and never return, she will take her serpents with her.',
    },
  ],
  locations: [
    { key: 'town', name: 'Carraig Harbour', type: 'Fishing town', description: 'A bright fishing town of painted houses on the harbour, bunting strung for the feast.' },
    { key: 'harbour', name: 'The Harbour', type: 'Docks', parent: 'town', description: 'Fishing boats, lobster pots and nets, and the harbourmaster’s office with its lamp burning late.' },
    { key: 'abbey', name: 'The Old Abbey', type: 'Ruin', parent: 'town', description: 'A ruined stone abbey on the headland, roofless, with a round tower and an old beehive in the cloister.' },
    { key: 'cave', name: 'The Sea Cave', type: 'Sea cave', parent: 'town', description: 'A great cave under the cliffs, half drowned at high tide, with a cracked stone carved with a shamrock in its mouth.' },
  ],
  monsters: [
    { key: 'swarm', srd: 'swarm-of-venomous-snakes' },
    { key: 'constrictor', srd: 'giant-constrictor-snake', name: 'Sea Serpent' },
    { key: 'naga', srd: 'lamia', name: 'Nathair, Queen of Serpents' },
    { key: 'thug', srd: 'tough', name: 'Rourke’s Bully' },
    { key: 'snake', srd: 'giant-venomous-snake' },
  ],
  items: [
    leaf('St Patrick’s Day', 'snakes and serpentine creatures are Indifferent to you, and you have Advantage on saves against poison.'),
    { key: 'staff', name: 'The Saint’s Staff', type: 'Wondrous item', rarity: 'Rare', description: 'A blackthorn staff. As an action, strike the ground: every snake within 30 feet must make a DC 13 Wisdom save or be Frightened for 1 minute. 3 charges; when the last is spent it puts out shamrock leaves and becomes an ordinary staff.' },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
    { key: 'antitoxin', name: 'Periapt of Proof against Poison', srd: 'periapt-of-proof-against-poison' },
  ],
  encounters: [
    {
      key: 'pub',
      name: 'Snakes in the Pub',
      location: 'town',
      difficulty: 'Easy',
      monsters: [
        { m: 'swarm', count: 1 },
        { m: 'snake', count: 2 },
      ],
      setup: 'Snakes boil up out of the cellar of the Green Lantern in the middle of the music.',
      tactics: 'They strike at whoever is nearest. Fire and loud music drive them back.',
    },
    {
      key: 'docks',
      name: 'Rourke’s Boat',
      location: 'harbour',
      difficulty: 'Medium',
      monsters: [
        { m: 'thug', count: 3 },
        { m: 'snake', count: 2 },
      ],
      npcs: ['declan'],
      setup: 'Rourke and his bullies load picks and a keg of blasting powder onto a boat bound for the Sea Cave.',
      tactics: 'The bullies fight; Rourke tries to cast off. If the keg is hit by fire, it explodes (4d6 fire damage, DC 13 Dexterity save for half, 10-foot radius).',
      treasure: ['healing'],
    },
    {
      key: 'queen',
      name: 'The Serpent Queen',
      location: 'cave',
      difficulty: 'Hard',
      monsters: [
        { m: 'naga', count: 1 },
        { m: 'constrictor', count: 1 },
        { m: 'swarm', count: 1 },
      ],
      npcs: ['nathair'],
      setup: 'Nathair coils on the cracked shamrock stone as the tide comes in. Her serpents fill the water.',
      tactics: 'Nathair charms the strongest hero and fights from the water. The sea serpent grapples. Every 3 rounds the tide rises: the cave floor becomes difficult terrain, then deep water.',
      treasure: ['antitoxin'],
    },
  ],
  chapters: [
    {
      title: 'Part 1: Snakes on Inishmore',
      scenes: [
        {
          id: 'eve',
          title: 'The Eve of the Feast',
          location: 'town',
          npcs: ['siobhan'],
          encounter: 'pub',
          read: [
            'The Green Lantern is packed. Siobhán Ní Bhriain is fiddling on a table, the floor is shaking with dancing, and every coat has a shamrock pinned to it. Tomorrow is the saint’s feast, and Carraig has started early.',
            'Then a woman screams. Out of the cellar door, a glistening green river of snakes is pouring across the floor.',
          ],
          notes: 'After the fight, Siobhán is shaken: “There are no snakes on Inishmore. There haven’t been for a thousand years.” She tells the legend of the Sea Cave.',
          checks: [{ skill: 'Intelligence (History)', dc: 12, text: 'The saint drove the snakes into the Sea Cave and sealed them with a shamrock stone.' }],
          next: [{ label: 'Find where they come from', to: 'trail' }],
        },
        {
          id: 'trail',
          title: 'The Trail of Scales',
          location: 'harbour',
          npcs: ['declan'],
          read: ['By lantern light, the snakes’ trails lead down to the harbour. The new harbourmaster, Declan Rourke, comes out of his office smiling. “Snakes? Probably off a foreign ship. Nothing to worry about.”'],
          notes: 'Clues: the trails come up out of the sea; Rourke has been rowing out to the cliffs at night; the chandler sold him picks and blasting powder. Rourke is friendly and lies (Insight DC 14).',
          checks: [
            { skill: 'Wisdom (Insight)', dc: 14, text: 'Rourke is lying, and nervous.' },
            { skill: 'Wisdom (Survival)', dc: 12, text: 'The snakes come up out of the sea, from the direction of the cliffs.' },
          ],
          next: [
            { label: 'Ask at the old abbey', to: 'abbey' },
            { label: 'Watch the harbourmaster', to: 'docks' },
          ],
        },
        {
          id: 'abbey',
          title: 'The Old Abbey',
          location: 'abbey',
          npcs: ['brother'],
          read: ['The abbey ruins stand on the headland against the stars. In the cloister an old dwarf monk is talking to his bees. “EH?” he shouts, when you greet him.'],
          notes: 'Brother Fiachra lends the saint’s staff to anyone who answers honestly why they want it. He also says the stone can be mended with the saint’s blessing, “which the Ní Bhriain family still knows”.',
          items: ['staff'],
          next: [{ label: 'Back to the harbour', to: 'docks' }],
        },
      ],
    },
    {
      title: 'Part 2: The Sea Cave',
      scenes: [
        {
          id: 'docks',
          title: 'Rourke’s Boat',
          location: 'harbour',
          npcs: ['declan'],
          encounter: 'docks',
          read: ['Past midnight, a boat with no lights slips its mooring. On board: three big men, picks, and a keg marked with a skull. Declan Rourke is at the tiller.'],
          notes: 'Catch Rourke and he confesses Nathair’s bargain. Or follow him (Stealth DC 13) to the Sea Cave by boat.',
          next: [{ label: 'Row to the Sea Cave', to: 'cave' }],
        },
        {
          id: 'cave',
          title: 'The Sea Cave',
          location: 'cave',
          read: ['The cave mouth gapes under the cliffs. Across it lies a great flat stone carved with a shamrock, split down the middle, and wedged in the crack, a gold-edged page that glows. Beyond it, in the dark water, something very large is moving.'],
          notes: 'Pulling the leaf out lets Siobhán (if she came) speak the blessing; the crack begins to heal, slowly. Nathair rises to stop it.',
          items: ['leaf'],
          next: [{ label: 'The serpent queen', to: 'queen' }],
        },
        {
          id: 'queen',
          title: 'Nathair',
          location: 'cave',
          npcs: ['nathair', 'siobhan'],
          encounter: 'queen',
          read: ['The water heaves, and a woman rises out of it: a crown of sea-glass, long dark hair, and below the waist a green serpent’s body thick as a tree. “A thousand years,” she says. “And you would put me back?”'],
          notes: 'Fight her, or bargain (see her secrets; Persuasion DC 15 with the staff in hand). Either way, once she is gone the seal heals and the snakes slither back into the sea.',
          next: [{ label: 'The feast', to: 'parade' }],
        },
        {
          id: 'parade',
          title: 'The Saint’s Parade',
          location: 'town',
          npcs: ['siobhan', 'brother'],
          read: ['The morning of the feast is bright and green. The parade winds down to the harbour with pipes and drums, and at its head, very slowly, walks Brother Fiachra with the saint’s staff, while the whole town cheers.'],
          notes: 'The town gives the party 60 gp each and free drinks for a year. The end. The party reaches level 5.',
          next: [],
        },
      ],
    },
  ],
}

/** A heist one-shot for level 5. */
export const endOfTheRainbow: Adventure = {
  id: 'end-of-the-rainbow',
  holiday: 'st-patricks',
  format: 'One-shot',
  title: 'The End of the Rainbow',
  tagline: 'Every rainbow ends somewhere. This one ends in a bandit’s vault.',
  levels: '5',
  players: '3–5',
  length: '1 session (about 3–4 hours)',
  pitch:
    'A tiny furious man in a green coat has been sitting in the corner of the pub all evening, drinking and swearing. His crock of gold has been stolen, and without it, ' +
    'he says, the rainbows of the whole county will fade. He wants it back. He will pay. He will even pay in gold, once he has some.',
  background:
    'The little man is **Cormac**, a clurichaun: a fey cousin of the shoemaker-fairies, who guards the gold at the end of the rainbow. The bandit queen **Maeve Ashby** caught him napping and stole his crock. ' +
    'She has locked it in the vault of her hideout, a fortified mill, guarded by her gang and some clever traps. Cormac can lead the party there by rainbow.',
  running:
    'A heist. Let the party plan: case the mill, choose a way in, and improvise when it goes wrong. Cormac is a rude, cowardly, very useful ally: he can turn invisible, pick locks, and once per heist he can “borrow” the party’s luck (one reroll each).\n' +
    '**Scaling.** For 3 characters, remove two bandits. For 5, add a second bandit captain.',
  npcs: [
    {
      key: 'cormac',
      name: 'Cormac',
      role: 'A clurichaun',
      race: 'Fey',
      attitude: 'Friendly',
      location: 'mill',
      appearance: 'Knee-high, red-nosed, green coat with brass buttons, a battered hat with a buckle.',
      personality: 'Rude, funny, sulky, brave when it really matters.',
      secrets: 'If the party is honest and kind to him, he gives them each a gold coin that always comes back to the pocket it was taken from.',
    },
    {
      key: 'maeve',
      name: 'Maeve Ashby',
      role: 'The bandit queen',
      race: 'Human',
      attitude: 'Hostile',
      location: 'mill',
      appearance: 'Tall, red-haired, wearing a stolen lord’s coat and a rapier.',
      personality: 'Proud, witty, fair in her way. Would rather duel than murder.',
      secrets: 'She does not know the crock is cursed: whoever keeps stolen fey gold cannot leave the place it is stored. She has not left the mill for a week and thinks it is nerves.',
    },
  ],
  locations: [
    { key: 'county', name: 'Glendree', type: 'County', description: 'Green hills, stone walls and rain, and more rainbows than anywhere else in the world.' },
    { key: 'mill', name: 'The Old Mill', type: 'Fortified mill', parent: 'county', description: 'A stone mill on the river, its wheel jammed, its windows barred, its yard full of bandits.' },
    { key: 'vault', name: 'The Vault', type: 'Cellar', parent: 'mill', description: 'An old grain cellar with an iron door, trapped floor, and a pedestal in the middle.' },
  ],
  monsters: [
    { key: 'bandit', srd: 'bandit' },
    { key: 'captain', srd: 'bandit-captain', name: 'Maeve Ashby' },
    { key: 'mastiff', srd: 'mastiff', name: 'Guard Dog' },
    { key: 'pedestal', srd: 'mimic', name: 'The Pedestal', notes: 'Uses Mimic statistics. Maeve bought it as a strongbox, not realising.' },
    { key: 'rust', srd: 'rust-monster', name: 'Old Rusty', notes: 'A rust monster Maeve keeps in the vault to eat intruders’ swords.' },
  ],
  items: [
    { key: 'crock', name: 'Cormac’s Crock of Gold', type: 'Treasure', rarity: 'Rare', description: 'A black iron pot full of fey gold. Anyone who keeps it without permission cannot leave the place it is stored.' },
    { key: 'luck', name: 'Stone of Good Luck', srd: 'stone-of-good-luck-(luckstone)' },
    { key: 'boots', name: 'Boots of Elvenkind', srd: 'boots-of-elvenkind' },
  ],
  encounters: [
    {
      key: 'yard',
      name: 'The Mill Yard',
      location: 'mill',
      difficulty: 'Medium',
      monsters: [
        { m: 'bandit', count: 6 },
        { m: 'mastiff', count: 2 },
      ],
      setup: 'Bandits play cards round a fire in the yard; dogs sleep by the gate.',
      tactics: 'If the alarm is raised, they ring the mill bell and Maeve arrives in 3 rounds.',
    },
    {
      key: 'vault-fight',
      name: 'The Vault',
      location: 'vault',
      difficulty: 'Hard',
      monsters: [
        { m: 'pedestal', count: 1 },
        { m: 'rust', count: 1 },
      ],
      setup: 'The crock sits on a stone pedestal in the middle of the room. The rust monster sleeps in a corner on a pile of eaten swords.',
      tactics: 'The rust monster goes for metal weapons and armour. The pedestal grabs whoever touches the crock.',
      treasure: ['crock', 'boots'],
    },
    {
      key: 'duel',
      name: 'Maeve’s Duel',
      location: 'mill',
      difficulty: 'Medium',
      monsters: [
        { m: 'captain', count: 1 },
        { m: 'bandit', count: 2 },
      ],
      npcs: ['maeve'],
      setup: 'Maeve blocks the way out, rapier drawn. “One of you. Me. Winner takes the pot.”',
      tactics: 'If the party accepts a fair duel, her bandits stand back. If not, they all fight.',
      treasure: ['luck'],
    },
  ],
  chapters: [
    {
      title: 'The Heist',
      scenes: [
        {
          id: 'pub',
          title: 'The Little Man in Green',
          location: 'county',
          npcs: ['cormac'],
          read: ['In the corner of the pub, a man no taller than your knee is standing on a chair, drinking from a thimble and swearing at the rain. “Thieves!” he shouts at nobody. “Thieves and robbers! My pot! My lovely pot!”'],
          notes: 'Cormac explains: his crock was stolen by Maeve Ashby’s gang, and the county’s rainbows are fading. He offers “a fortune” (he means 100 gp each, once he has it back).',
          next: [{ label: 'Follow the rainbow', to: 'case' }],
        },
        {
          id: 'case',
          title: 'Casing the Mill',
          location: 'mill',
          npcs: ['cormac'],
          encounter: 'yard',
          read: ['Cormac whistles, and a faded rainbow slides down out of the clouds and ends, with a soft fizz, on the roof of a fortified mill by the river. “There,” he says. “She’s in there. Thief.”'],
          notes: 'Let the party plan. Ways in: over the roof (Athletics DC 14), through the millrace (Athletics DC 13, holding breath), disguised as bandits (Deception DC 14), or straight through the yard.',
          checks: [
            { skill: 'Dexterity (Stealth)', dc: 14, text: 'Slip through the yard unseen.' },
            { skill: 'Charisma (Deception)', dc: 14, text: 'Pass as new recruits.' },
          ],
          next: [{ label: 'Into the vault', to: 'vault' }],
        },
        {
          id: 'vault',
          title: 'The Vault',
          location: 'vault',
          encounter: 'vault-fight',
          read: ['The iron door creaks open. On a stone pedestal in the middle of the cellar sits a black pot full of gold, glowing like sunshine. In the corner, a heap of chewed swords shifts, and something with long feelers sniffs the air.'],
          notes: 'The floor is trapped: pressure plates ring the bell upstairs (Investigation DC 14 to find, Cormac can disarm them).',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 14, text: 'Find the pressure plates around the pedestal.' }],
          next: [{ label: 'Get out!', to: 'duel' }],
        },
        {
          id: 'duel',
          title: 'Maeve Ashby',
          location: 'mill',
          npcs: ['maeve', 'cormac'],
          encounter: 'duel',
          read: ['You come up the stairs into the mill and stop. Maeve Ashby is leaning on the millstone, rapier in hand, smiling. “I wondered when somebody would come for it.”'],
          notes: 'If the party tells her about the curse, she is horrified and lets the crock go (she can leave the mill again). Otherwise, the duel.',
          next: [{ label: 'The end of the rainbow', to: 'rainbow' }],
        },
        {
          id: 'rainbow',
          title: 'The Rainbow Comes Back',
          location: 'county',
          npcs: ['cormac'],
          read: ['Outside, the rain stops. Cormac sets his pot down on the grass, and a rainbow so bright it hurts to look at it arcs up out of it across the whole sky.'],
          notes: 'Cormac pays up, grumbling, and vanishes with a pop. The end.',
          next: [],
        },
      ],
    },
  ],
}
