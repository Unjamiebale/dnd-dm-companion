import type { Adventure } from './types'

/** An original adventure for levels 1–2. */
export const bell: Adventure = {
  id: 'bell-beneath-millbrook',
  title: 'The Bell Beneath Millbrook',
  tagline: 'A drowned chapel, a midnight bell, and a village secret forty years deep.',
  levels: '1–2',
  players: '3–5',
  length: '2 sessions (about 6–8 hours)',
  pitch:
    'Every night for a week, a bell has rung at midnight in the quiet village of Millbrook. There is no bell tower in Millbrook. ' +
    'There is only the millpond, and under it, the chapel that drowned forty years ago. Each time the bell rings, villagers rise ' +
    'from their beds and walk, still asleep, toward the water.',
  background:
    'Forty years ago, the chapel of Saint Ama stood in the low meadow beside the stream. During a spring flood, Mayor Aldric Penn ' +
    'ordered the new mill dam’s gates shut to save the mill and the granary. The water rose over the meadow and drowned the chapel ' +
    '— and Sister Maudra, the chapel’s keeper, who was inside ringing the bell to warn the village. The village called it an ' +
    'accident. Aldric Penn paid for a stone marker and never spoke of the gates again.\n' +
    'The chapel’s bell, Old Ama, had a silver clapper called **the Tongue of Ama**, blessed by the order that founded the chapel. ' +
    'While it hung in the bell, Maudra’s angry spirit slept.\n' +
    'Ten days ago **Tobin Marsh**, the miller’s nephew, deep in debt to a dice-game in the next town, crawled through the old drain ' +
    'tunnel under the mill and into the flooded chapel looking for silver. He took the clapper. Maudra woke. Now she rings the bell ' +
    'each midnight and calls sleepers to the water, to drown as she did. She wants the village to remember what was done to her — and ' +
    'she wants a Penn.\n' +
    'Tobin understood what he had done the first night the bell rang. He tried to put the clapper back and was driven off by the ' +
    'drowned dead. He is hiding in the drain tunnel, starving and terrified, still holding the clapper.',
  running:
    '**The shape of it.** Night one shows the danger (Scene 1). Day two is investigation in the village: talk to people, visit the ' +
    'mill and Widow Crane, find out about Tobin and the old flood (Scenes 2–4). Then the party goes under the water — through the ' +
    'mill’s drain tunnel (Scenes 5–6) or by boat to the top of the drowned bell tower (Scene 7) — to face Maudra (Scene 8).\n' +
    '**Three ways to end it.** (1) Destroy Maudra in a fight. Without the clapper or the truth, she re-forms in 1d10 days. ' +
    '(2) Hang the Tongue of Ama back in the bell and ring it: she sleeps again, for good this time. (3) Speak the truth: if Mayor ' +
    'Penn confesses his father’s order at the chapel, or the party reads Maudra’s name and the truth aloud before her, she lets go and ' +
    'passes on. Any party that does (2) or (3) has done well, even if they never land a blow.\n' +
    '**Scaling.** For 3 characters or a level 1 party that is low on hit points, use one fewer drowned in each fight and let the ' +
    'bell’s ring hurt Maudra twice per round. For 5 characters or level 2, add one drowned to each fight and give Maudra her full ' +
    'hit points plus 10.\n' +
    '**Level up.** Characters who finish at level 1 reach level 2 at the end.',

  npcs: [
    {
      key: 'marta',
      name: 'Marta Reed',
      role: 'Innkeeper of the Fat Goose',
      race: 'Human',
      attitude: 'Friendly',
      location: 'inn',
      appearance: 'Broad, flour-dusted, sleeves rolled to the elbow, a ring of keys at her belt.',
      personality: 'Talks while she works and never sits down. Calls everyone “pet”. Practical, frightened, and furious about being frightened.',
      secrets: 'Her son Pim walked toward the pond two nights ago; she caught him at the door. She will give the party free rooms and meals for as long as it takes.',
    },
    {
      key: 'penn',
      name: 'Mayor Hollis Penn',
      role: 'Mayor of Millbrook',
      race: 'Human',
      attitude: 'Indifferent',
      location: 'village',
      appearance: 'Sixty, neat grey beard, good coat gone thin at the elbows, his late father’s chain of office.',
      personality: 'Smooth, reassuring, wants this handled quietly. Says “now, now” when anyone raises their voice. Avoids looking at the pond.',
      secrets:
        'He was twenty when his father shut the gates, and he was there. He has told no one. He has not slept since the bell started — he hears his own name in it. ' +
        'He offers 25 gp each to end it, and quietly 50 gp more each if “the old business stays buried”. Pressed hard (DC 15 Charisma (Intimidation or Persuasion)) ' +
        'or shown proof from the chapel, he breaks down and confesses. He can be brought to the chapel to say it to Maudra.',
    },
    {
      key: 'edda',
      name: 'Widow Edda Crane',
      role: 'Oldest woman in the village',
      race: 'Human',
      attitude: 'Friendly',
      location: 'cottage',
      appearance: 'Tiny, sharp-eyed, wrapped in three shawls, knitting something that never seems to get longer.',
      personality: 'Sly and funny, enjoys making people wait for the good part. Kind under it.',
      secrets:
        'She was twelve on the night of the flood and saw Sister Maudra ringing the bell as the water rose — and saw the mill gates being wound shut. ' +
        'She knows Maudra’s name and the chapel’s old ways: the silver clapper kept the chapel “quiet”.',
    },
    {
      key: 'ivo',
      name: 'Ivo Marsh',
      role: 'The miller',
      race: 'Human',
      attitude: 'Friendly',
      location: 'mill',
      appearance: 'Huge, gentle, bald, forearms like hams, a nose broken more than once.',
      personality: 'Slow to speak, worried sick, blames himself. Grateful to anyone who helps.',
      secrets: 'His nephew Tobin has been missing for ten days. Ivo knows Tobin owed money to a gambler in Haverby. He has not told the mayor, afraid Tobin is in trouble.',
    },
    {
      key: 'tobin',
      name: 'Tobin Marsh',
      role: 'The miller’s nephew, a thief',
      race: 'Human',
      attitude: 'Indifferent',
      location: 'tunnel',
      appearance: 'Nineteen, filthy, soaked through, hollow-eyed, clutching a silver bar the length of his forearm wrapped in his shirt.',
      personality: 'Jumps at every sound. Lies first out of habit, then confesses everything in a rush.',
      secrets: 'He has the Tongue of Ama. He wants to make things right but is too frightened to go back. With a kind word or a DC 12 Charisma (Persuasion) check he gives it up and tells what he saw.',
    },
    {
      key: 'maudra',
      name: 'Sister Maudra',
      role: 'The drowned keeper (villain)',
      race: 'Specter',
      attitude: 'Hostile',
      location: 'chapel',
      appearance: 'A thin grey shape in a sodden habit, hair floating as if underwater, a bell rope still wound around one wrist.',
      personality: 'She speaks in the toll of the bell and in echoes: “Who shut the gates? Who shut the gates?” Her rage is real, and so is her grief.',
      secrets: 'She does not want to kill strangers; she wants the truth told and the Penns to answer for it. If the truth is spoken to her she stops fighting at once.',
    },
  ],

  locations: [
    {
      key: 'village',
      name: 'Millbrook',
      type: 'Village',
      description:
        'Thirty thatched houses along a slow stream, a green with a well, the Fat Goose inn, and at the bottom of the village the mill and its wide, still pond.',
      notes: 'About 200 people. No temple since the chapel drowned; a travelling priest comes twice a year.',
    },
    {
      key: 'inn',
      name: 'The Fat Goose',
      type: 'Inn',
      parent: 'village',
      description: 'Low beams, a fire that never goes out, the smell of goose fat and woodsmoke. A painted goose over the door with one eye missing.',
      notes: 'Rooms 5 sp a night (free for the party once Marta knows why they’re here).',
    },
    {
      key: 'mill',
      name: 'Marsh’s Mill',
      type: 'Mill',
      parent: 'village',
      description: 'A three-storey stone mill with a great wooden wheel, built on the dam. Below the floor, the millrace roars into a stone channel.',
      notes: 'The cellar has a rusted iron grate over the old drain tunnel. Tobin pried it loose.',
    },
    {
      key: 'cottage',
      name: 'Widow Crane’s Cottage',
      type: 'Cottage',
      parent: 'village',
      description: 'A crooked cottage on the hill above the pond, every windowsill crowded with jars of pickles and dried flowers.',
    },
    {
      key: 'pond',
      name: 'The Millpond',
      type: 'Pond',
      parent: 'village',
      description:
        'Wide, dark and very still. On a calm day, from the hill, you can see a pale shape under the water near the middle: a roof. The tip of a bell tower breaks the surface, crusted with weed.',
    },
    {
      key: 'tunnel',
      name: 'The Old Drain Tunnel',
      type: 'Tunnel',
      parent: 'pond',
      description: 'A brick tunnel, waist-deep in black water, running from the mill cellar under the pond to the chapel’s undercroft. It was built to drain the chapel meadow, long before the dam.',
    },
    {
      key: 'chapel',
      name: 'Chapel of Saint Ama',
      type: 'Ruined chapel (underwater)',
      parent: 'pond',
      description:
        'A small stone chapel under the millpond. Its undercroft and bell chamber hold trapped air, kept by old magic and the shape of the roof. Everything drips. Everything smells of weed and cold stone.',
    },
  ],

  monsters: [
    { key: 'rat', srd: 'giant-rat' },
    { key: 'swarm', srd: 'swarm-of-rats' },
    { key: 'frog', srd: 'giant-frog' },
    { key: 'stirge', srd: 'stirge' },
    {
      key: 'drowned',
      srd: 'zombie',
      name: 'Drowned Villager',
      notes: 'Uses Zombie statistics. Villagers lost in the flood forty years ago, wrapped in weed. They do not leave the chapel.',
    },
    {
      key: 'maudra',
      srd: 'specter',
      name: 'Sister Maudra',
      notes:
        'Uses Specter statistics. Each time the restored bell is rung (an action, Strength DC 10 to pull the rope hard enough), Maudra and every Drowned Villager take 2d6 Radiant damage. ' +
        'If the truth of the flood is spoken to her, she stops fighting and passes on.',
    },
  ],

  items: [
    {
      key: 'tongue',
      name: 'The Tongue of Ama',
      type: 'Wondrous item (relic)',
      rarity: 'Uncommon',
      description:
        'A silver bell clapper the length of a forearm, engraved with waves and a closed eye. Worth 150 gp as silver, but holy to the chapel. ' +
        'While it hangs in Old Ama, restless spirits within 1 mile of the bell cannot rise. Carried, it sheds dim light in a 5-foot radius when undead are within 30 feet.',
    },
    { key: 'healing', name: 'Potion of Healing', srd: 'potions-of-healing' },
    {
      key: 'locket',
      name: 'Maudra’s Locket',
      type: 'Trinket',
      rarity: 'Mundane',
      description: 'A tarnished tin locket on a broken chain. Inside: a curl of dark hair and the words “For M., from the village, with thanks.”',
    },
    {
      key: 'cloak',
      name: 'Cloak of Protection',
      srd: 'cloak-of-protection',
    },
  ],

  encounters: [
    {
      key: 'cellar',
      name: 'Rats in the Mill Cellar',
      location: 'mill',
      difficulty: 'Easy',
      monsters: [
        { m: 'rat', count: 3 },
        { m: 'swarm', count: 1 },
      ],
      setup: 'The cellar is dark and knee-deep in spilled grain. The rats are fat on it and come boiling out of the sacks when the party reaches the grate.',
      tactics: 'The rats fight until half of them are dead, then flee into the walls. The swarm fights to the end.',
    },
    {
      key: 'frogs',
      name: 'Frogs in the Drain',
      location: 'tunnel',
      difficulty: 'Easy',
      monsters: [{ m: 'frog', count: 2 }],
      setup: 'Halfway along the tunnel, the water widens into a pool under a collapsed shaft. Two giant frogs sit in the dark, only their eyes above the water.',
      tactics: 'They grab the smallest character and try to drag them under. A frog that takes 10 or more damage lets go and dives away.',
    },
    {
      key: 'undercroft',
      name: 'The Drowned in the Undercroft',
      location: 'chapel',
      difficulty: 'Medium',
      monsters: [{ m: 'drowned', count: 3 }],
      setup: 'Three shapes stand in the waist-deep water, facing the stairs, as if waiting for a service to begin. They turn together when the party enters.',
      tactics: 'They wade straight at the nearest living creature. Slow in the water: their Speed is 10 feet here. They do not follow anyone up the stairs into the bell chamber.',
    },
    {
      key: 'stirges',
      name: 'Stirges in the Tower',
      location: 'chapel',
      difficulty: 'Easy',
      monsters: [{ m: 'stirge', count: 4 }],
      setup: 'The top of the bell tower is a nest of weed and bones. The stirges hang from the beams and drop on anyone climbing in.',
      tactics: 'Each stirge attaches and drinks until full, then flies off. They flee if two of them die.',
    },
    {
      key: 'bell',
      name: 'Sister Maudra',
      location: 'chapel',
      difficulty: 'Hard',
      monsters: [
        { m: 'maudra', count: 1 },
        { m: 'drowned', count: 2 },
      ],
      npcs: ['maudra'],
      setup:
        'The bell chamber is a round stone room with air in it, open to the black water through the stairwell. Old Ama hangs from a beam in the centre, silent, missing its clapper. ' +
        'Maudra waits by the bell. Two Drowned Villagers rise from the stairwell behind the party.',
      tactics:
        'Maudra focuses on anyone named Penn, then whoever carries the Tongue of Ama. She passes through the walls to strike and retreat. ' +
        'Hanging the clapper back in the bell takes an action and a DC 12 Strength (Athletics) or Dexterity (Sleight of Hand) check. Once it hangs, ringing it hurts her (see her notes).',
      treasure: ['locket', 'cloak'],
    },
  ],

  chapters: [
    {
      title: 'Chapter 1: Millbrook',
      scenes: [
        {
          id: 'midnight',
          title: 'The Midnight Bell',
          location: 'inn',
          npcs: ['marta'],
          read: [
            'Rain has followed you all day along the valley road, and it is dark by the time you see the lights of Millbrook: thirty houses, a green, and an inn with a painted goose over the door. The Fat Goose is warm and nearly empty. The few locals at the bar watch the door, and nobody laughs.',
            'Near midnight, as the fire burns low, a sound rolls across the village — deep, slow, and very close. A bell. Every face in the room turns white. Upstairs, a door opens, and you hear bare feet on the stairs.',
          ],
          notes:
            'Start here whatever the party’s hook: passing through, hired by Mayor Penn’s letter, or sent by a temple that heard of the bell.\n' +
            '**The bell rings twelve times.** On each stroke, sleepers wake into a trance and walk toward the pond. Three villagers come down the inn stairs and out into the rain: Marta’s son **Pim** (10), a carter, and an old man. Others are leaving houses across the green.\n' +
            '**Stopping a sleepwalker** takes a Strength (Athletics) check against DC 10 to hold them, or a DC 12 Wisdom (Medicine) check to wake them (a slap or cold water gives Advantage). They do not fight back, but they keep walking until stopped. Let each character save one or two; the rest of the village stops the others at the water’s edge, just in time.\n' +
            '**From the pond**, anyone who reaches the bank sees a pale light under the water near the middle, and the tip of a stone tower sticking up out of the pond. On the twelfth stroke the light goes out.\n' +
            'Afterwards Marta, shaking, gives them rooms and asks them to help. Mayor Penn arrives, soaked, and asks them to call on him in the morning.',
          checks: [
            { skill: 'Strength (Athletics)', dc: 10, text: 'Hold a sleepwalker back.' },
            { skill: 'Wisdom (Medicine)', dc: 12, text: 'Wake a sleepwalker. Advantage with a slap or cold water.' },
            { skill: 'Wisdom (Perception)', dc: 13, text: 'Under the bell, a woman’s voice, far away, calling words nobody can make out.' },
          ],
          next: [{ label: 'Morning at the Fat Goose', to: 'morning' }],
        },
        {
          id: 'morning',
          title: 'Morning in Millbrook',
          location: 'village',
          npcs: ['marta', 'penn', 'ivo'],
          read: [
            'Morning comes grey and dripping. The village is quiet the way a place is quiet after a funeral. People speak low on the green and keep glancing at the pond, flat and black at the bottom of the hill.',
          ],
          notes:
            'An open scene: let the party ask around. Good things to learn:\n' +
            '**From Marta:** the bell started eight nights ago. Every night more people walk. Nobody has drowned yet — the village has been sitting up to catch them — but everyone is exhausted.\n' +
            '**From Mayor Penn** (at his tidy house on the green): the drowned chapel, “a sad old accident”. He offers 25 gp each. He is nervous and tries to steer them away from the flood itself. A DC 13 Wisdom (Insight) check shows he is hiding something; DC 15 shows he is afraid, not guilty — afraid of what he knows.\n' +
            '**From Ivo the miller** (found pacing outside the mill): his nephew Tobin vanished ten days ago, two days before the bell began. He asks the party to look for him.\n' +
            '**From anyone old:** “Ask Widow Crane. She was there.”\n' +
            'Point the party to the mill and to Widow Crane’s cottage. They can visit either first.',
          checks: [
            { skill: 'Wisdom (Insight)', dc: 13, text: 'Mayor Penn is hiding something about the flood.' },
            { skill: 'Intelligence (Investigation)', dc: 12, text: 'Asking around: every sleepwalker lives in a house that stood before the flood — and Penn’s house is one of them, though he never sleepwalks. He doesn’t sleep at all.' },
          ],
          next: [
            { label: 'Visit Widow Crane', to: 'edda' },
            { label: 'Go to the mill', to: 'mill' },
          ],
        },
        {
          id: 'edda',
          title: 'Widow Crane Remembers',
          location: 'cottage',
          npcs: ['edda'],
          read: [
            'The cottage door opens before you knock. A tiny woman in three shawls looks you up and down, sniffs, and steps aside. “Well, come in. You’ll want tea, and I’ll want to know what you’re going to do about that bell.”',
          ],
          notes:
            'Edda makes them sit, drink tea and eat a pickle before she talks. Then she tells it:\n' +
            '“I was twelve. The rain didn’t stop for a week. The stream came over the meadow, and Sister Maudra was in the chapel ringing Old Ama to warn us. And the water just — kept — coming. Faster than it should have. I was up here on the hill. I saw lanterns on the mill dam, and men winding the gates shut.”\n' +
            '**What she knows:** Maudra’s name; that the chapel’s bell had a silver clapper, “the Tongue”, blessed to keep the chapel quiet, “because the meadow had always had a restless spirit in it, and the Tongue kept the peace”; that the dam was new then and the mayor was Aldric Penn, Hollis’s father.\n' +
            '**What she suspects** (shares only if the party earns her trust — DC 13 Charisma (Persuasion), or if they have been kind): that Aldric ordered the gates shut to save the mill, knowing the meadow would flood. “Hollis was there with him. Ask him who wound the gates.”\n' +
            'She gives them a Potion of Healing “from my late husband’s things — he never needed it, the fool”.',
          checks: [{ skill: 'Charisma (Persuasion)', dc: 13, text: 'Edda shares her suspicion about the gates and the Penns.' }],
          items: ['healing'],
          next: [
            { label: 'Go to the mill', to: 'mill' },
            { label: 'Confront Mayor Penn', to: 'penn' },
            { label: 'Row out to the bell tower', to: 'tower' },
          ],
        },
        {
          id: 'penn',
          title: 'The Mayor’s Secret',
          location: 'village',
          npcs: ['penn'],
          read: [
            'Mayor Penn’s parlour is spotless and cold. He offers you chairs, then stays standing himself, by the window that doesn’t face the pond.',
          ],
          notes:
            'An optional scene, if the party suspects Penn. He denies everything at first, smoothly. He offers them 50 gp more each “to let old business lie”.\n' +
            'A DC 15 Charisma (Intimidation or Persuasion) check — or Advantage if they quote Edda, or automatic success if they show him Maudra’s Locket — breaks him:\n' +
            '“I wound the gates. Father told me to. I was twenty. I could hear the bell the whole time. I could hear it until it stopped.”\n' +
            'If he confesses, he agrees, shaking, to come to the chapel and say it to her. **This gives the party ending (3).** Escorting him through the tunnel is dangerous; he has the Commoner’s statistics. He could also say it from a boat over the chapel at midnight, when the bell rings.',
          checks: [{ skill: 'Charisma (Intimidation or Persuasion)', dc: 15, text: 'Penn confesses. Advantage with Edda’s story; automatic with the locket.' }],
          next: [
            { label: 'Go to the mill', to: 'mill' },
            { label: 'Row out to the bell tower', to: 'tower' },
          ],
        },
      ],
    },
    {
      title: 'Chapter 2: Under the Water',
      scenes: [
        {
          id: 'mill',
          title: 'The Mill Cellar',
          location: 'mill',
          npcs: ['ivo'],
          encounter: 'cellar',
          read: [
            'The mill shakes with the turning of the great wheel. Ivo leads you down a ladder into the cellar, where spilled grain lies knee-deep and the air smells of damp and rot. At the far end, an iron grate in the floor has been wrenched half out of its frame.',
          ],
          notes:
            '**Tobin’s loft** (upstairs, if they look): muddy boots, a candle stub, a pawn ticket from Haverby, and a scrap of paper with a crude drawing of a bell and the words “SILVER — UNDER THE MILL?”. Ivo goes grey when he sees it.\n' +
            '**The grate** leads down into the old drain tunnel. Tool marks show it was forced from above, about ten days ago (DC 12 Wisdom (Survival) or Intelligence (Investigation)).\n' +
            'When the party reaches the grate, the rats attack (run the encounter). Ivo stays at the top of the ladder with a lantern and a hammer and won’t go into the tunnel — “I don’t fit, and I can’t swim.”',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 12, text: 'The grate was forced from above about ten days ago — the day Tobin vanished.' }],
          next: [{ label: 'Into the drain tunnel', to: 'tunnel' }],
        },
        {
          id: 'tunnel',
          title: 'The Drain Tunnel',
          location: 'tunnel',
          npcs: ['tobin'],
          encounter: 'frogs',
          read: [
            'The tunnel is brick, curved, and just tall enough to stand in. The water is waist-deep and so cold it hurts. Your light shows only a few yards ahead, and the sound of the mill fades behind you into dripping silence.',
          ],
          notes:
            'The tunnel runs 300 feet under the pond. Halfway along it opens into a pool under a collapsed shaft: **the frogs** (run the encounter).\n' +
            'Just past the pool, on a dry ledge in a side alcove, is **Tobin**, wrapped in a sodden blanket with a guttering candle. He hears them coming and hides (DC 12 Wisdom (Perception) to spot him). If found, he first claims to be lost; then the story spills out: the silver, the chapel, the dead in the water who drove him back when he tried to return it.\n' +
            'He hands over **the Tongue of Ama** with a kind word or a DC 12 Charisma (Persuasion) check. He begs not to be taken to the mayor. He will go back to the mill on his own.\n' +
            'Past the alcove, the tunnel rises to a flight of steps under the chapel.',
          checks: [
            { skill: 'Wisdom (Perception)', dc: 12, text: 'Spot Tobin hiding in the alcove.' },
            { skill: 'Charisma (Persuasion)', dc: 12, text: 'Tobin hands over the clapper (automatic if the party is kind to him).' },
          ],
          items: ['tongue'],
          next: [{ label: 'Up into the undercroft', to: 'undercroft' }],
        },
        {
          id: 'tower',
          title: 'The Drowned Tower',
          location: 'pond',
          encounter: 'stirges',
          read: [
            'The little boat sits low in the black water. As you row toward the middle, the pond floor drops away, and below you, pale in the murk, is a roof — a whole chapel, standing silent under the water. The tip of its bell tower breaks the surface just ahead, crusted in weed, with a dark gap where a louvre has rotted away.',
          ],
          notes:
            'A second way in, for parties who don’t go through the mill. Any villager will lend a boat. The tower top is 3 feet above the water; the gap leads down a rotten ladder 30 feet to the bell chamber.\n' +
            'The stirges nesting in the tower top attack anyone climbing in (run the encounter).\n' +
            'The ladder is slippery: a DC 10 Dexterity (Acrobatics) check to climb down, or fall 10 feet into the bell chamber (1d6 Bludgeoning damage) — a noisy entrance.\n' +
            '**If the party doesn’t have the clapper,** they can still fight Maudra or speak the truth. You can also let Tobin, hearing the fight, come up the stairs with it.',
          checks: [{ skill: 'Dexterity (Acrobatics)', dc: 10, text: 'Climb down the rotten ladder without falling.' }],
          next: [{ label: 'Down into the bell chamber', to: 'bell' }],
        },
        {
          id: 'undercroft',
          title: 'The Flooded Undercroft',
          location: 'chapel',
          encounter: 'undercroft',
          read: [
            'The steps climb out of the tunnel into a low stone room under the chapel. The water here is waist-deep and perfectly still. Old pews float tangled against the walls. On a raised stone shelf, out of the water, sits a stone marker carved with a name. And in the middle of the room, three figures stand waiting, wrapped in weed, facing the stairs.',
          ],
          notes:
            'Run the encounter as the party comes up the steps.\n' +
            'After the fight, the **stone marker** reads: “SISTER MAUDRA, KEEPER OF SAINT AMA. SHE RANG UNTIL THE END.” Under it, wedged in a crack, is **Maudra’s Locket**.\n' +
            'Scratched into the stone beside the marker, by someone who came down here years ago, are the words: “THE GATES WERE SHUT. SAINT AMA FORGIVE US. — A.P.” (Aldric Penn came here once, years later, and could not bring himself to say it aloud.) **This is proof enough for ending (3)** — or to break Mayor Penn.\n' +
            'A stair leads up to the bell chamber. From above comes a slow creak, like a rope swinging.',
          checks: [{ skill: 'Intelligence (Investigation)', dc: 10, text: 'Find the locket and the scratched confession beside the marker.' }],
          items: ['locket'],
          next: [{ label: 'Up to the bell chamber', to: 'bell' }],
        },
        {
          id: 'bell',
          title: 'Old Ama',
          location: 'chapel',
          npcs: ['maudra'],
          encounter: 'bell',
          read: [
            'The bell chamber is round and dry, and very cold. In its centre hangs a great bronze bell, green with age, its mouth open and empty. Beside it, a grey shape hangs in the air as if floating in water — a woman in a soaked habit, her hair drifting, a bell rope wound around one wrist.',
            'Her voice comes from the bell, not from her mouth, every word a deep, slow toll. “Who… shut… the gates?”',
          ],
          notes:
            '**Before the fight:** if a character speaks first and answers her honestly (or says they have come to find out), she waits one round to listen. If anyone named Penn is present, she attacks him at once.\n' +
            '**Ending (2):** hang the clapper (action, DC 12 Strength (Athletics) or Dexterity (Sleight of Hand)), then ring the bell (action, DC 10 Strength). Each ring deals 2d6 Radiant damage to Maudra and each Drowned Villager. When she drops to 0 Hit Points while the clapper hangs, she sinks into the bell and is gone for good.\n' +
            '**Ending (3):** if Mayor Penn confesses to her face, or a character reads the scratched confession or tells her the truth plainly (no check needed if they have the proof; DC 13 Charisma (Persuasion) if they only suspect), she stops. She looks at Penn for a long time, then says, “Ring for me,” and fades. The Drowned sink and are still.\n' +
            '**Ending (1):** destroyed without the clapper or the truth, she re-forms in 1d10 days. The bell will ring again.\n' +
            'Her locket and an old chest under the bell hold the treasure (a cloak left by the chapel’s founder, and 40 gp in old coin).',
          checks: [
            { skill: 'Strength (Athletics) or Dexterity (Sleight of Hand)', dc: 12, text: 'Hang the Tongue of Ama back in the bell (an action).' },
            { skill: 'Strength', dc: 10, text: 'Ring the restored bell (an action): 2d6 Radiant damage to Maudra and every Drowned Villager.' },
            { skill: 'Charisma (Persuasion)', dc: 13, text: 'Tell Maudra the truth without proof. No check with the proof or Penn’s confession.' },
          ],
          treasure: '40 gp in old coin, Cloak of Protection',
          items: ['cloak'],
          next: [{ label: 'Back to the surface', to: 'dawn' }],
        },
      ],
    },
    {
      title: 'Chapter 3: Aftermath',
      scenes: [
        {
          id: 'dawn',
          title: 'Dawn over Millbrook',
          location: 'village',
          npcs: ['marta', 'penn', 'edda', 'ivo', 'tobin'],
          read: [
            'You come up into grey morning light. The pond is flat and silent. On the bank, half the village is waiting — and when they see you, a ragged cheer goes up, and Marta Reed bursts into tears.',
          ],
          notes:
            '**How it ended changes the village:**\n' +
            '**Ending (2) or (3):** the bell never rings again. That night everyone sleeps. Marta throws a feast at the Fat Goose. If the truth came out, the village argues for a week, and then votes to raise a new stone for Maudra that says what happened. Penn resigns.\n' +
            '**Ending (1) only:** the village is grateful — for now. Edda takes the party aside: “She’ll be back. You know she will.” A good hook to return.\n' +
            '**Rewards:** Mayor Penn’s 25 gp each (he pays even after confessing — “It’s the least of what I owe”). Ivo gives them a sack of the best flour and a promise of free bread for life. If they protected Tobin, he leaves to work off his debt honestly — and might turn up later with a lead.\n' +
            '**Level up:** characters at level 1 reach level 2.\n' +
            '**Hooks onward:** the pawn ticket and the Haverby gambler; the order that blessed the Tongue of Ama would like to know where its relic went; and a caravan master at the Fat Goose mentions the trouble on Kettle Pass (see *The Ember Toll*).',
          treasure: '25 gp each from the mayor; free bread for life',
          next: [],
        },
      ],
    },
  ],
}
