import type { Adventure } from './types'

/** An original adventure for levels 3–4. */
export const ember: Adventure = {
  id: 'ember-toll',
  title: 'The Ember Toll',
  tagline: 'A mountain pass, a hobgoblin toll fort, and the young dragon that eats the profits.',
  levels: '3–4',
  players: '3–5',
  length: '2–3 sessions (about 8–12 hours)',
  pitch:
    'Kettle Pass is the only road over the Greyspine Hills, and for a month nothing has come down it but smoke. ' +
    'Hobgoblins hold the old toll fort at the top, and any caravan that won’t pay their price burns — wagons, oxen and all. ' +
    'The town of Brackwater, at the foot of the pass, is running out of everything. The reeve is offering good money to anyone who can open the road.',
  background:
    'A month ago, a red dragon wyrmling named **Skarrath** took a cave above Kettle Pass, where hot springs keep the rock warm. ' +
    'A tribe of kobolds, the **Cinder Tails**, found it and began to worship it.\n' +
    'Soon after, **Vorga Ironjaw**, a hobgoblin captain whose warband was broken in a war in the east, came over the hills with fifteen soldiers looking for somewhere to hold. ' +
    'She took Cinderwatch, the abandoned toll fort at the top of the pass, and began charging caravans. Skarrath noticed. The wyrmling offered a bargain through its kobolds: ' +
    'Vorga sends up half of every toll and a beast each week; in return, the dragon burns anyone who refuses to pay. It has worked very well for both of them.\n' +
    'But Skarrath is growing, and greedy. Last week it demanded **all** the toll, and one of Vorga’s soldiers. She sent the soldier. She has not slept since. ' +
    'Vorga is looking for a way out of the bargain, and the party may be it.',
  running:
    '**The shape of it.** Chapter 1 is Brackwater and the climb up the pass. Chapter 2 is Cinderwatch: the party can storm the gate, sneak in through the cistern, or walk up and talk. ' +
    'Talking leads to a deal with Vorga: help her kill the dragon and she will leave the pass. Fighting her works too, but then the party faces the dragon without her help, and her soldiers fight on. ' +
    'Chapter 3 is the kobold warrens and the dragon’s lair.\n' +
    '**Endings.** Best: the dragon dies, Vorga’s band leaves (or stays as honest guards, paid by the town — the reeve hates it, but it works). ' +
    'Good: the dragon dies and the fort is taken by force. Bad: Vorga is killed but the dragon lives — the pass stays shut, and Skarrath now hunts for tribute itself.\n' +
    '**Scaling.** For 3 characters or level 3: one fewer soldier or kobold in each fight, and Skarrath starts at 60 Hit Points. ' +
    'For 5 characters or level 4: add one hobgoblin to each fort fight and two kobolds to the lair, and give Skarrath its lair actions every round instead of every other round.\n' +
    '**Level up.** Characters reach level 4 after Cinderwatch (or level 5 at the end if they started at 4).',

  npcs: [
    {
      key: 'anselm',
      name: 'Reeve Anselm Toller',
      role: 'Reeve of Brackwater (quest giver)',
      race: 'Human',
      attitude: 'Friendly',
      location: 'brackwater',
      appearance: 'Fifties, thin, ink-stained fingers, spectacles pushed up into wild white hair.',
      personality: 'Anxious, honest, does sums out loud. Hates waste and hates the hobgoblins more.',
      secrets: 'Offers 100 gp each to open the pass, half now. He would rather not pay a hobgoblin a copper — but if the party proves it is the only way to keep the road safe, he can be talked round (DC 15 Charisma (Persuasion)).',
    },
    {
      key: 'dagny',
      name: 'Dagny Fenwick',
      role: 'Caravan master',
      race: 'Dwarf',
      attitude: 'Friendly',
      location: 'brackwater',
      appearance: 'Short, stocky, braided red-grey beard, one hand bandaged, smells of smoke.',
      personality: 'Blunt, loud, swears creatively. Loyal to her drivers. Wants her wagons back, or revenge.',
      secrets:
        'Her caravan refused the toll two weeks ago. She saw a red shape the size of a horse come out of the smoke above the road, and small reptiles with torches. ' +
        'She will guide the party up the pass to the burnt wagons, and she knows the fort’s old cistern drain — she used to haul water there as a girl.',
    },
    {
      key: 'vorga',
      name: 'Vorga Ironjaw',
      role: 'Hobgoblin captain, master of Cinderwatch',
      race: 'Hobgoblin',
      attitude: 'Hostile',
      location: 'fort',
      appearance: 'Tall, grey-orange skin, iron-capped tusks, a soldier’s coat patched with care, a scar where her left ear was.',
      personality: 'Clipped, precise, military. Respects strength and honesty; despises begging. Tired to the bone.',
      secrets:
        'She wants the dragon dead and her soldiers out of its bargain. She will offer the party a deal: kill Skarrath with her help and she leaves the pass, or stays as paid guards if the town will have it. ' +
        'She keeps her word. She will not surrender her soldiers to the town’s justice.',
    },
    {
      key: 'tikka',
      name: 'Tikka',
      role: 'Kobold tribute-runner',
      race: 'Kobold',
      attitude: 'Indifferent',
      location: 'pass',
      appearance: 'Small, rust-red scales, a too-big helmet made of a cooking pot, a satchel of stolen spoons.',
      personality: 'Chatters, boasts, cringes, then boasts again. Terrified of Skarrath and of being bored.',
      secrets:
        'Tikka carries messages between the fort and the lair. Captured and treated kindly, it will guide the party through the warrens and point out the traps — ' +
        'in exchange for its life and a shiny reward. It knows Skarrath sleeps in the hot pool after eating.',
    },
    {
      key: 'skarrath',
      name: 'Skarrath',
      role: 'Red dragon wyrmling (villain)',
      race: 'Dragon',
      attitude: 'Hostile',
      location: 'lair',
      appearance: 'The size of a draft horse, scales like cooling iron, eyes like coals. Its wings are still a little too big for it.',
      personality: 'Vain, petulant, clever. Talks about itself in the third person. Loves flattery and counting coins.',
      secrets:
        'It is younger and less sure than it acts. Flattery buys a round of talk (DC 14 Charisma (Persuasion)). It flees if brought below 20 Hit Points, swearing revenge.',
    },
  ],

  locations: [
    {
      key: 'brackwater',
      name: 'Brackwater',
      type: 'Town',
      description: 'A market town of 800 at the foot of the Greyspine Hills, built where the river turns. Its warehouses are empty and its market square is half-shut.',
    },
    {
      key: 'pass',
      name: 'Kettle Pass',
      type: 'Mountain road',
      description: 'A switchback road climbing 2,000 feet through pine and bare rock. Steam rises from cracks in the stone near the top, and it smells faintly of eggs.',
      notes: 'Half a day’s climb from Brackwater to Cinderwatch.',
    },
    {
      key: 'fort',
      name: 'Cinderwatch',
      type: 'Toll fort',
      parent: 'pass',
      description:
        'A squat stone fort across the road at the top of the pass: a gatehouse, a yard, a two-storey hall and one tower. New timber patches the old walls. Hobgoblin banners hang from the tower — and under them, a ring of red paint.',
      notes: 'Garrison: Vorga, about a dozen hobgoblins, two worgs, an ogre gate-keeper named Gutch. The old cistern drain comes out in the rocks below the north wall.',
    },
    {
      key: 'warrens',
      name: 'The Cinder Tail Warrens',
      type: 'Caves',
      parent: 'pass',
      description: 'Narrow, steaming tunnels in the cliff above the fort, painted with crude red dragons and lit by fungus. Too low for anyone Medium to stand upright.',
    },
    {
      key: 'lair',
      name: 'Skarrath’s Lair',
      type: 'Dragon’s lair',
      parent: 'pass',
      description: 'A great cave with a hot, sulphur-yellow pool, curtains of steam, and a hoard of coins and caravan goods piled on a ledge above the water.',
    },
  ],

  monsters: [
    { key: 'worg', srd: 'worg' },
    { key: 'goblin', srd: 'goblin-warrior' },
    { key: 'hob', srd: 'hobgoblin-warrior' },
    { key: 'ogre', srd: 'ogre', name: 'Gutch', notes: 'Uses Ogre statistics. The fort’s gate-keeper. Slow-witted, loyal to Vorga, loves cheese.' },
    { key: 'vorga', srd: 'hobgoblin-captain', name: 'Vorga Ironjaw', notes: 'Uses Hobgoblin Captain statistics.' },
    { key: 'centipede', srd: 'giant-centipede' },
    { key: 'spider', srd: 'giant-spider' },
    { key: 'kobold', srd: 'kobold-warrior' },
    { key: 'mephit', srd: 'magma-mephit' },
    {
      key: 'skarrath',
      srd: 'red-dragon-wyrmling',
      name: 'Skarrath',
      notes:
        'Uses Red Dragon Wyrmling statistics. Lair actions (on initiative 20, every other round): (1) a burst of steam fills a 20-foot cube the dragon can see — Heavily Obscured until the next lair action; ' +
        '(2) the pool boils over — each creature standing in the water makes a DC 12 Constitution save, taking 2d6 Fire damage on a failure or half on a success. Flees below 20 Hit Points.',
    },
  ],

  items: [
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
    { key: 'resistance', name: 'Potion of Resistance (Fire)', srd: 'potion-of-resistance' },
    { key: 'javelin', name: 'Javelin of Lightning', srd: 'javelin-of-lightning' },
    { key: 'boots', name: 'Boots of the Winterlands', srd: 'boots-of-the-winterlands' },
    { key: 'wand', name: 'Wand of Magic Missiles', srd: 'wand-of-magic-missiles' },
    {
      key: 'ledger',
      name: 'Vorga’s Toll Ledger',
      type: 'Document',
      rarity: 'Mundane',
      description:
        'A neat soldier’s ledger listing every caravan stopped, what was paid, and — in a column headed “UPSTAIRS” — half of every toll, sent up to the dragon. The last entry reads: “All. And Krell.”',
    },
  ],

  encounters: [
    {
      key: 'ambush',
      name: 'Ambush at the Burnt Wagons',
      location: 'pass',
      difficulty: 'Easy',
      monsters: [
        { m: 'worg', count: 2 },
        { m: 'goblin', count: 3 },
      ],
      npcs: ['tikka'],
      setup: 'Goblin scouts riding worgs watch the burnt caravan from the rocks above the road. They wait until the party is busy among the wagons.',
      tactics: 'The goblins shoot from cover while the worgs charge. If two goblins fall, the rest flee toward the fort. Tikka, hiding in a wagon, tries to slip away during the fight.',
    },
    {
      key: 'gate',
      name: 'Storming the Gate',
      location: 'fort',
      difficulty: 'Medium',
      monsters: [
        { m: 'ogre', count: 1 },
        { m: 'hob', count: 3 },
      ],
      setup: 'Gutch the ogre guards the gate with a tree-trunk club. Three hobgoblins on the wall walk above have longbows. A horn hangs by the gate.',
      tactics: 'The hobgoblins shoot from the wall (half cover) and blow the horn on the first round: Vorga arrives with her hall guard 3 rounds later unless the horn is silenced.',
    },
    {
      key: 'cistern',
      name: 'The Old Cistern',
      location: 'fort',
      difficulty: 'Easy',
      monsters: [
        { m: 'spider', count: 1 },
        { m: 'centipede', count: 2 },
      ],
      setup: 'The dry cistern under the fort is a web-choked brick chamber. A giant spider has made it home, and giant centipedes hunt in the rubble.',
      tactics: 'The spider webs the first creature through the drain and drags it up into the dark. Noise here is muffled — the fort above does not hear the fight.',
    },
    {
      key: 'hall',
      name: 'Vorga’s Hall',
      location: 'fort',
      difficulty: 'Hard',
      monsters: [
        { m: 'vorga', count: 1 },
        { m: 'hob', count: 3 },
        { m: 'worg', count: 1 },
      ],
      npcs: ['vorga'],
      setup: 'The long hall has a fire pit, trestle tables and a map of the pass pinned to the wall. Vorga stands at the far end with her guard and her worg.',
      tactics:
        'The hobgoblins fight in a line, shields together, and gang up on one enemy at a time. Vorga calls for a truce if she drops below half her Hit Points: ' +
        '“Enough. You fight well. I have a better use for that.” This is a second chance at the deal.',
      treasure: ['ledger', 'healing'],
    },
    {
      key: 'warrens',
      name: 'The Cinder Tail Warrens',
      location: 'warrens',
      difficulty: 'Medium',
      monsters: [
        { m: 'kobold', count: 6 },
        { m: 'mephit', count: 2 },
      ],
      setup:
        'Kobolds in low tunnels, with magma mephits drawn up from the hot vents. Medium creatures must crawl or squeeze (Disadvantage on attack rolls) in the low tunnels.',
      tactics:
        'The kobolds fight in packs, never alone, and fall back to lure the party over a **scree trap** (DC 13 Wisdom (Perception) to spot; DC 13 Dexterity save or 2d6 Bludgeoning damage and knocked Prone). ' +
        'The mephits explode when they die — keep that in mind in tight tunnels.',
    },
    {
      key: 'lair',
      name: 'Skarrath',
      location: 'lair',
      difficulty: 'Hard',
      monsters: [
        { m: 'skarrath', count: 1 },
        { m: 'kobold', count: 4 },
      ],
      npcs: ['skarrath'],
      setup:
        'The cave floor is a ring of rock around a hot pool, 60 feet across. Skarrath rests in the water or on its hoard ledge, 15 feet up. Four kobold priests chant on the rocks.',
      tactics:
        'Skarrath opens with its breath from above, then fights on the wing over the pool where it is hard to reach. It uses steam to hide and recharge. ' +
        'Below 20 Hit Points it flies out through a smoke-hole in the roof and flees. If Vorga is with the party, she and two of her soldiers fight the kobolds and draw some of the dragon’s attention.',
      treasure: ['javelin', 'boots', 'wand'],
    },
  ],

  chapters: [
    {
      title: 'Chapter 1: The Road Up',
      scenes: [
        {
          id: 'brackwater',
          title: 'A Town Holding Its Breath',
          location: 'brackwater',
          npcs: ['anselm', 'dagny'],
          read: [
            'Brackwater should be busy this time of year. Instead, the market square is half empty, the warehouse doors are chained, and every face turns to look at you as you come in. Above the town, the Greyspine Hills rise grey and green — and from the notch of the pass at the top, a thin line of smoke climbs into the sky.',
          ],
          notes:
            '**Reeve Anselm** finds the party (or they answer his notice: “SWORDS WANTED — KETTLE PASS — GOOD PAY”). He offers **100 gp each** to open the pass, half now.\n' +
            'What the town knows: hobgoblins took Cinderwatch a month ago. Caravans that pay a heavy toll get through; those that don’t are burned on the road. People speak of “a red demon in the smoke”.\n' +
            '**Dagny Fenwick**, in the tavern with her bandaged hand, tells of her caravan: she refused the toll, and a red winged shape came down out of the smoke with small reptiles carrying torches. Four of her drivers died. She offers to guide the party to the wreck and mentions the old cistern drain into the fort.\n' +
            'The apothecary sells Potions of Healing at 50 gp — and has one Potion of Resistance (Fire), 300 gp, which Anselm will buy for the party if asked nicely.',
          checks: [
            { skill: 'Intelligence (History)', dc: 12, text: 'Cinderwatch was built a hundred years ago and abandoned forty years ago. It had a cistern fed by a drain under the north wall.' },
            { skill: 'Intelligence (Nature)', dc: 14, text: 'Dagny’s “red demon” sounds like a young red dragon — and hot springs near the pass would attract one.' },
          ],
          items: ['resistance'],
          next: [{ label: 'Climb the pass', to: 'wagons' }],
        },
        {
          id: 'wagons',
          title: 'The Burnt Wagons',
          location: 'pass',
          npcs: ['dagny', 'tikka'],
          encounter: 'ambush',
          read: [
            'Halfway up the pass, the road bends around a shoulder of rock, and there they are: six wagons, black and twisted, their oxen bones scattered across the road. Everything is coated in grey ash. The smell of old burning hangs in the still air.',
          ],
          notes:
            '**Clues among the wagons:** great claw marks gouged in the stone (DC 12 Wisdom (Survival): a dragon, young, horse-sized); many small clawed footprints — kobolds — heading up a goat-path toward the cliffs; hobgoblin boot prints heading toward the fort. ' +
            'The two sets of tracks cross but don’t fight.\n' +
            'While the party searches, the goblin scouts attack (run the encounter).\n' +
            '**Tikka** the kobold is hiding in a wagon, sent to collect anything shiny. Spotting it takes DC 13 Wisdom (Perception) — or it gives itself away by sneezing ash. Captured, it chatters, threatens, then bargains. ' +
            'Kept alive, it explains the deal between Vorga and “the Great Skarrath” and offers to guide the party to the warrens.',
          checks: [
            { skill: 'Wisdom (Survival)', dc: 12, text: 'The claw marks are a young dragon’s. Kobold tracks lead up toward the cliffs; hobgoblin tracks toward the fort.' },
            { skill: 'Wisdom (Perception)', dc: 13, text: 'Spot Tikka hiding in a wagon.' },
            { skill: 'Charisma (Intimidation or Persuasion)', dc: 10, text: 'Tikka talks (it really wants to).' },
          ],
          next: [{ label: 'On to Cinderwatch', to: 'approach' }],
        },
      ],
    },
    {
      title: 'Chapter 2: Cinderwatch',
      scenes: [
        {
          id: 'approach',
          title: 'Cinderwatch',
          location: 'fort',
          read: [
            'At the top of the pass, a squat stone fort sits right across the road. A gatehouse, a tower, banners of black and orange — and painted under the banners, a crude ring of red. Hobgoblins walk the wall with longbows. In the gateway, sitting on an upturned barrel and eating a whole cheese, is an ogre.',
          ],
          notes:
            'A choice for the party:\n' +
            '**Talk:** walk up openly. Gutch shouts for Vorga, who comes to the wall, looks them over, and invites the leader in under truce. Go to *Parley*.\n' +
            '**Sneak:** Dagny or a DC 12 Intelligence (Investigation) search of the rocks finds the old cistern drain below the north wall. Go to *The Old Cistern*.\n' +
            '**Fight:** storm the gate. Go to *The Gate*.\n' +
            'From a hiding place, a DC 13 Wisdom (Insight) check watching the hobgoblins: they are nervous, constantly glancing up at the cliffs — not down the road.',
          checks: [
            { skill: 'Intelligence (Investigation)', dc: 12, text: 'Find the old cistern drain in the rocks below the north wall.' },
            { skill: 'Wisdom (Insight)', dc: 13, text: 'The hobgoblins are afraid of something up on the cliffs, not of attackers.' },
          ],
          next: [
            { label: 'Parley with Vorga', to: 'parley' },
            { label: 'Sneak in through the cistern', to: 'cistern' },
            { label: 'Storm the gate', to: 'gate' },
          ],
        },
        {
          id: 'gate',
          title: 'The Gate',
          location: 'fort',
          encounter: 'gate',
          read: ['The ogre stands, cheese forgotten, and picks up a club made from an entire young pine. On the wall above, bowstrings creak. Someone reaches for a horn.'],
          notes:
            'Run the encounter. If the horn is blown, Vorga arrives 3 rounds later with her hall guard — go straight to *Vorga’s Hall* and run that fight in the yard.\n' +
            'If the horn is silenced (kill or stop the hobgoblin reaching for it), the party can push into the hall and catch Vorga off guard: her side rolls initiative with Disadvantage.',
          next: [{ label: 'Into the hall', to: 'hall' }],
        },
        {
          id: 'cistern',
          title: 'The Old Cistern',
          location: 'fort',
          npcs: ['dagny'],
          encounter: 'cistern',
          read: [
            'The drain is a round brick pipe, choked with dead leaves, just wide enough to crawl through. It climbs into darkness. After forty feet it opens into a brick chamber, dry and cold — and filled from wall to wall with grey, dusty web.',
          ],
          notes:
            'Run the encounter. The fight is not heard above.\n' +
            'A rusted ladder leads up to a trapdoor into the fort’s storeroom. From there, characters can sneak (DC 13 Dexterity (Stealth), as a group) to the hall, where they can overhear Vorga arguing with her sergeant: ' +
            '“It wants everything now. Everything and Krell. Next week it will want you.” — a strong hint that she can be dealt with.\n' +
            'From here the party can burst in (they get Surprise) or step out and talk.',
          checks: [{ skill: 'Dexterity (Stealth)', dc: 13, text: 'The party sneaks from the storeroom to the hall unseen (group check).' }],
          next: [
            { label: 'Step out and talk', to: 'parley' },
            { label: 'Attack the hall', to: 'hall' },
          ],
        },
        {
          id: 'parley',
          title: 'Parley',
          location: 'fort',
          npcs: ['vorga'],
          read: [
            'Vorga Ironjaw’s hall is bare and orderly: weapons racked, tables scrubbed, a map of the pass pinned to the wall with daggers. She sits with her back to the fire and does not offer you a seat. “You have come to kill me,” she says. “Or to pay. Which?”',
          ],
          notes:
            'Vorga is blunt and wants the same from them. She respects honesty; flattery or threats make her colder (Disadvantage on checks with her).\n' +
            'Once she sees they could be useful (DC 13 Charisma (Persuasion), or Advantage if they mention the dragon, or automatic if they overheard her in the cistern), she tells the truth: the bargain with Skarrath, its new demand, the soldier Krell she sent up last week.\n' +
            '**Her offer:** “Help me kill the beast. My soldiers and I will fight beside you. When it is dead, we leave the pass — or we stay and guard it, if your town will pay honest wages.” She shows them her toll ledger as proof.\n' +
            'A DC 14 Wisdom (Insight) check: she means it, and she will keep her word.\n' +
            'If the party refuses or attacks, run *Vorga’s Hall*.',
          checks: [
            { skill: 'Charisma (Persuasion)', dc: 13, text: 'Vorga tells the truth about the dragon and offers her deal.' },
            { skill: 'Wisdom (Insight)', dc: 14, text: 'Vorga means every word.' },
          ],
          items: ['ledger'],
          next: [
            { label: 'Make the deal and go after the dragon', to: 'warrens' },
            { label: 'Refuse — fight Vorga', to: 'hall' },
          ],
        },
        {
          id: 'hall',
          title: 'Vorga’s Hall',
          location: 'fort',
          npcs: ['vorga'],
          encounter: 'hall',
          read: ['Benches go over. Shields lock together into a wall of iron and leather. At the far end of the hall, Vorga Ironjaw draws her sword and says one word in her own tongue, and her soldiers advance as one.'],
          notes:
            'Run the encounter. When Vorga drops below half her Hit Points she calls for a truce and makes her offer (see *Parley*). If the party accepts, the fight stops and her surviving soldiers stand down.\n' +
            'If they fight on and win, the remaining hobgoblins flee down the far side of the pass. In the hall: the toll ledger, a Potion of Healing, and the toll chest — 340 gp, owed back to the caravans (Anselm will ask).\n' +
            '**Level up:** characters reach the next level after Cinderwatch.',
          treasure: '340 gp in the toll chest (taken from caravans)',
          items: ['ledger', 'healing'],
          next: [{ label: 'Up to the warrens', to: 'warrens' }],
        },
      ],
    },
    {
      title: 'Chapter 3: The Steaming Cave',
      scenes: [
        {
          id: 'warrens',
          title: 'The Cinder Tail Warrens',
          location: 'warrens',
          npcs: ['tikka'],
          encounter: 'warrens',
          read: [
            'The goat-path climbs past the fort to a crack in the cliff, warm air breathing out of it like the mouth of an oven. Inside, the tunnels are low and wet and glowing faintly orange. Crude red dragons are painted on every wall, and somewhere ahead, small voices are chanting.',
          ],
          notes:
            'If **Tikka** guides them, it points out the scree trap and a side tunnel that skips half the kobolds (use 3 kobolds and 1 mephit instead).\n' +
            'Run the encounter. The kobolds’ shrine at the end of the warrens holds offerings to Skarrath: 60 gp in mixed coin, a broken caravan lantern, and a nest of dragon-shaped clay figures.\n' +
            'Beyond the shrine, the tunnel opens up and fills with yellow steam. It is very hot.',
          checks: [{ skill: 'Wisdom (Perception)', dc: 13, text: 'Spot the scree trap before the kobolds spring it.' }],
          treasure: '60 gp in mixed coin',
          next: [{ label: 'Into the dragon’s lair', to: 'lair' }],
        },
        {
          id: 'lair',
          title: 'Skarrath',
          location: 'lair',
          npcs: ['skarrath', 'vorga'],
          encounter: 'lair',
          read: [
            'The tunnel opens into a cave so big your light doesn’t reach the roof. A pool of steaming yellow water fills the middle. On a ledge above it, among heaps of coins and split crates, something stirs: red scales, a long neck, eyes like coals.',
            '“Little things,” it says, in a voice that is trying very hard to sound older than it is. “Skarrath did not order any little things. Have you brought Skarrath’s toll?”',
          ],
          notes:
            '**Talking:** Skarrath loves flattery. A DC 14 Charisma (Persuasion) check buys a round of conversation, and the party might learn it is lonely, young, and was driven out of its mother’s territory. It will not give up the pass, but a clever party might trick it into a bad position.\n' +
            '**Fighting:** run the encounter. Use its lair actions every other round (see its notes). It flees below 20 Hit Points.\n' +
            '**If it flees,** the pass is open — for now. It will come back in a year, bigger, and it will remember their faces. A strong hook for a later adventure.\n' +
            '**The hoard:** 600 gp in coin, 4 garnets (100 gp each), bolts of silk from Dagny’s caravan, a Javelin of Lightning, Boots of the Winterlands and a Wand of Magic Missiles.',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 14, text: 'Flatter Skarrath into a round of talk instead of fire.' }],
          treasure: '600 gp, 4 garnets (100 gp each), silk from Dagny’s caravan',
          items: ['javelin', 'boots', 'wand'],
          next: [{ label: 'Back down to Brackwater', to: 'return' }],
        },
        {
          id: 'return',
          title: 'The Road Reopens',
          location: 'brackwater',
          npcs: ['anselm', 'dagny', 'vorga'],
          read: [
            'You come down the pass in the late afternoon, and someone in Brackwater sees you on the switchbacks long before you arrive. By the time you reach the gate, the whole town is waiting — and behind you, for the first time in a month, the sky over Kettle Pass is clear.',
          ],
          notes:
            '**Rewards:** Anselm pays the rest: 50 gp each, more if they bring back the toll chest (he returns it to the merchants, who add 10% as thanks). Dagny gets her silk back and swears to carry the party’s goods free for a year.\n' +
            '**Vorga’s fate:** if the party made the deal and Vorga survived, she keeps her word. She either leaves with her soldiers — or, if the party talked Anselm round (DC 15 Charisma (Persuasion)), stays on as the pass’s paid guard. Either way, the party has a dangerous friend.\n' +
            '**If Skarrath fled:** the town celebrates, but the party knows it will return.\n' +
            '**Level up:** characters reach the next level.\n' +
            '**Hooks onward:** Skarrath’s mother; Vorga’s old war in the east; Tikka, who now insists on following the party everywhere.',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 15, text: 'Talk Anselm into hiring Vorga’s band as honest guards.' }],
          treasure: '50 gp each from Anselm; 10% of the toll chest from the merchants',
          next: [],
        },
      ],
    },
  ],
}
