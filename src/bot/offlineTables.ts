/**
 * Tables for the offline Bot DM. All original writing. Kept apart from the
 * logic so they are easy to add to.
 */

/** Yes/no answers, worst to best; several phrasings each so the oracle doesn't sound the same every time. */
export const ORACLE: string[][] = [
  ['No, and things get worse.', 'No, and someone notices you asking.', 'Definitely not, and it costs you something to find out.'],
  ['No.', 'Not this time.', 'No, it isn’t.', 'Nothing points that way.'],
  ['No, but there is a small consolation.', 'No, but you spot something else useful.', 'Not quite, but you’re close.'],
  ['Yes, but there is a cost or a complication.', 'Yes, but it won’t be easy.', 'Yes, but someone else wants it too.'],
  ['Yes.', 'Yes, it is.', 'It looks that way.', 'Yes, as far as you can tell.'],
  ['Yes, and something extra goes your way.', 'Yes, and better than you hoped.', 'Absolutely, and you learn something more besides.'],
]

/** For open questions (who, what, why…): two words to spark an answer. */
export const MEANING_VERBS = [
  'Betray', 'Protect', 'Hide', 'Steal', 'Seek', 'Repay', 'Escape', 'Guard', 'Deceive', 'Rescue', 'Bargain', 'Destroy',
  'Build', 'Remember', 'Forget', 'Follow', 'Warn', 'Summon', 'Corrupt', 'Heal', 'Hunt', 'Reveal', 'Abandon', 'Unite',
  'Trap', 'Celebrate', 'Mourn', 'Challenge', 'Inherit', 'Awaken',
]
export const MEANING_NOUNS = [
  'a secret', 'an old debt', 'a family', 'a treasure', 'the dead', 'a promise', 'a rival', 'the law', 'a stranger', 'power',
  'a map', 'a curse', 'love', 'a god', 'the past', 'a child', 'a monster', 'trade', 'a key', 'the weather', 'an animal',
  'a letter', 'a crown', 'a ship', 'the truth', 'a name', 'a home', 'magic', 'a weapon', 'a festival',
]

export const EVENTS = [
  'A sudden downpour drives everyone under the nearest roof, where strangers are already sheltering.',
  'A child runs up, presses a folded note into the nearest hand, and vanishes into the crowd.',
  'Smoke rises on the horizon: something is burning, and it is not a campfire.',
  'A merchant’s cart has lost a wheel across the road. The merchant looks very nervous about the cargo.',
  'Someone has been following the party for an hour. They duck out of sight when noticed.',
  'A bell rings three times in the distance. The locals stop what they are doing and go quiet.',
  'An old soldier recognises one of you, or claims to, and insists on buying a drink.',
  'Tracks cross the path: large, clawed, and fresh. They lead toward water.',
  'A wanted poster on a post shows a face the party has seen before.',
  'The ground shakes briefly. Birds burst from the trees all at once.',
  'A wounded messenger staggers in with a sealed letter for someone who is not here.',
  'Two rival guild members are about to come to blows in the street, and each wants the party on their side.',
  'A stray dog adopts the party and refuses to leave. It seems to know the way somewhere.',
  'Strange music drifts from a building that everyone insists has been empty for years.',
  'A shrine by the road has fresh offerings, and one of them is a weapon still wet with blood.',
  'Fog rolls in thick and fast. Voices call out from inside it, using the party’s names.',
  'A noble’s carriage stops beside the party, and a gloved hand beckons from the window.',
  'The party’s next meal tastes strange. Someone nearby is watching closely to see if they finish it.',
  'A map falls out of a passing traveller’s pack. An X is marked in fresh ink.',
  'Lightning strikes a tree nearby, splitting it open to show something hidden inside the trunk.',
  'A herald reads out a proclamation: a reward for a missing heir, last seen near here.',
  'A pickpocket brushes past. Someone’s purse is noticeably lighter.',
  'A travelling circus has broken down by the road. The bear cage is open, and empty.',
  'A funeral procession passes. The coffin knocks, once, from the inside.',
  'An apprentice wizard runs past, chased by a flock of very angry, very small birds.',
  'Someone has painted a strange symbol on every door in the street overnight.',
  'A well-dressed stranger offers to buy one of the party’s weapons for three times its worth.',
  'A crowd has gathered round a fortune-teller, who stops mid-sentence and points straight at the party.',
  'The bridge ahead has been cut. On the far side, someone is waiting with a lantern.',
  'A cart full of cabbages overturns. Under the cabbages is something wrapped in chains.',
  'A cold wind blows out every candle and torch at once. When they are relit, one person is missing.',
  'An enormous bird circles overhead, very slowly, and does not go away.',
  'A villager begs the party to find their goat. The goat, it turns out, can talk.',
  'Soldiers are searching everyone on the road. They are looking for something small and silver.',
  'A ghostly figure is seen at the same window every night at the same hour.',
  'A crate falls from a passing wagon and splits open: it is full of masks, all of the same face.',
  'Market day: the square is packed, and someone is selling maps to places that don’t exist. Probably.',
  'A rival adventuring party arrives, loudly, and announces they are here for the same job.',
  'A trapdoor creaks open in the floor of the inn. Nobody admits to knowing it was there.',
  'An eclipse begins, though no almanac predicted it. Animals everywhere fall silent.',
  'A young knight challenges the toughest-looking member of the party to a friendly duel.',
  'The river has turned red overnight. The fishermen say it has happened before, once, long ago.',
  'Someone leaves a basket on the party’s doorstep. Inside, something is ticking.',
  'A scholar offers good coin for any old books, scrolls or bones the party can find.',
  'Snow falls out of a clear summer sky, for exactly one minute.',
  'A beggar quietly tells one of the party their real name, which they have told nobody here.',
  'A fire breaks out across the street. Shouts: there are people still inside.',
  'A sealed door in the old town wall stands open this morning for the first time in living memory.',
]

export const PLACE_LOOKS = [
  'Moss-covered stones lean together like old men sharing a secret.',
  'The air smells of wet ash, and the only sound is dripping water.',
  'Lanterns burn in the windows, but no one answers a knock.',
  'Wildflowers grow here in a perfect ring, and nothing else grows inside it.',
  'Carvings on the walls show a battle; someone has scratched out every face.',
  'The floor is scattered with old bones, picked clean and neatly sorted by size.',
  'A cold wind blows from a crack in the ground, carrying a faint hum.',
  'Everything is covered in dust except one chair, which looks recently used.',
  'A stream runs right through the middle of the building, and fish swim in it.',
  'Hundreds of tiny bells hang from the branches. None of them ring, even in the wind.',
  'The walls are painted with stars, and the stars move slowly when nobody is looking.',
  'A table is laid for a feast, the food fresh, the chairs empty.',
  'Thick roots have pushed up through the flagstones and wrapped around a rusted suit of armour.',
  'The doors are all slightly too small, as if built for someone shorter.',
  'A garden grows inside, under a glass roof, full of plants with teeth.',
  'Every mirror in the room has been turned to face the wall.',
  'Old banners hang in tatters from the rafters, the colours long gone.',
  'The smell of fresh bread fills the air, though there is no oven anywhere.',
  'A deep well sits in the middle of the room, and something down there is humming a tune.',
  'Footprints in the dust lead to the wall and stop.',
  'The ceiling is lost in darkness, and something up there drips slowly onto the floor.',
  'Shelves of jars line the walls, each one holding something that is still moving.',
  'A great stone face is carved into the cliff, its mouth a dark doorway.',
  'The grass here is silver, and crunches underfoot like frost in summer.',
  'An old cart sits in the middle of the clearing, its horse skeletons still in harness.',
  'A circle of standing stones hums faintly when anyone steps inside.',
  'Washing hangs on a line between two trees, deep in the wild, miles from any house.',
  'Water drips from the walls and freezes before it reaches the floor.',
  'Birdcages hang everywhere, all open, all empty.',
  'The whole place leans slightly to one side, and so do you after a while.',
]

export const SIGHTS = [
  'a flicker of movement at the edge of your vision',
  'a thin thread of smoke rising from somewhere nearby',
  'a glint of metal half-buried in the mud',
  'fresh scratch marks at shoulder height',
  'a dark stain that someone has tried to scrub away',
  'a single boot, neatly placed, with no owner in sight',
  'a carved symbol, freshly cut, of an eye inside a circle',
  'a crow watching you, far too closely',
  'a broken arrow with black feathers',
  'a candle burning in a window that should be empty',
]
export const SOUNDS = [
  'distant chanting, rising and falling',
  'the creak of a door, somewhere close',
  'running water under the floor',
  'a dog barking, then stopping suddenly',
  'whispering that stops whenever you listen for it',
  'a heavy tread, pacing back and forth',
  'the clink of coins being counted',
  'a child humming a song you almost recognise',
  'wings, lots of them, all at once',
  'your own names, called very softly',
]
export const SMELLS = [
  'woodsmoke and roasting meat',
  'damp earth and old leaves',
  'something sweet and rotten',
  'hot metal, like a forge',
  'perfume, expensive and out of place',
  'sea salt, though the sea is miles away',
  'wet fur',
  'incense, the kind burned at funerals',
  'fresh rain on stone',
  'sulphur, faint but unmistakable',
]

export const MANNERS = [
  'speaks in a whisper and keeps glancing at the door',
  'laughs too loudly at everything',
  'is suspicious of strangers but loves to gossip',
  'wants something from the party and is bad at hiding it',
  'is kind, tired, and owed money by half the town',
  'answers every question with another question',
  'is very proud of a small and unimpressive achievement',
  'is plainly lying about something, but seems frightened rather than wicked',
  'talks to an animal on their shoulder more than to people',
  'is cheerfully rude and completely honest',
  'keeps trying to sell the party something',
  'has a cold and sneezes at the worst moments',
  'quotes old sayings that nobody else has heard of',
  'is far too interested in the party’s weapons',
  'is grieving, and trying very hard not to show it',
  'thinks one of the party is someone else, and won’t be told otherwise',
  'speaks only in short, careful sentences, like someone paying by the word',
  'is enormously friendly and slightly sinister',
  'is a terrible liar and a worse singer, and does both constantly',
  'has a secret they are desperate to tell someone',
  'is very old and remembers everything, out of order',
  'is very young and very determined to come along',
  'collects something odd: teeth, keys, or buttons',
  'is clearly a person of rank in disguise, and bad at it',
]

export const OCCUPATIONS = [
  'a blacksmith', 'a tavern keeper', 'a travelling tinker', 'a farmer', 'a priest', 'a retired soldier', 'a fisher', 'a scholar',
  'a herbalist', 'a guard', 'a minstrel', 'a merchant', 'a ferryman', 'a gravedigger', 'a hunter', 'a baker', 'a beggar',
  'a noble’s servant', 'a shepherd', 'a ratcatcher', 'a cartographer', 'a midwife', 'a smuggler', 'a pilgrim', 'a stablehand',
  'a candlemaker', 'a fortune-teller', 'a miner', 'a court messenger', 'an alchemist’s apprentice',
]

export const WANTS = [
  'wants someone found who went missing a week ago',
  'needs an escort to the next town and can’t pay much',
  'wants revenge on the local lord',
  'is looking for a lost heirloom',
  'needs a monster dealt with before market day',
  'wants a letter delivered without anyone reading it',
  'is trying to pay off a dangerous debt',
  'wants to join the party, whatever they say',
  'needs a rare herb from somewhere unpleasant',
  'wants to know who has been stealing from them',
  'is hiding from someone and wants help staying hidden',
  'wants proof that their rival is a fraud',
]

export const RUMOURS = [
  'They say the old mill burns with a blue light at midnight, and the miller hasn’t been seen for days.',
  'Word is the baron’s new adviser has no shadow.',
  'A trapper swears he saw a dragon drinking from the lake. A small one. Probably.',
  'Someone’s been buying up every candle in town. Nobody knows who, or why.',
  'The road north is closed, officially for repairs. Unofficially, nobody who went up it has come back.',
  'There’s treasure in the barrow on the hill. There always has been. Nobody who’s gone in has kept it.',
  'The priest at the chapel has started locking the crypt at night. From the outside.',
  'They say a ship came into harbour last week with no crew at all.',
  'The witch in the woods is a good sort really, if you bring her honey.',
  'Wolves have been seen walking on two legs at the edge of the forest.',
  'The guild-master’s daughter ran off with a travelling player. Her father is offering a big reward, quietly.',
  'Old Nan says the stars were wrong last night, and that means a bad harvest.',
  'There’s a door in the cliffs that only appears at low tide.',
  'Somebody’s been digging in the graveyard, and not to bury anyone.',
  'A merchant in the square sells potions that work. Mostly. Ask for the blue ones.',
  'The bandit queen of the hills only robs the rich, they say. Mostly.',
  'Every cat in town left on the same night. They haven’t come back.',
  'An old soldier swears the war isn’t over: just sleeping, under the battlefield.',
  'There’s a fair coming next week, and the fair-folk who run it never seem to age.',
  'The new well in the square gives water that makes you dream of somewhere else.',
]

/** Weather by season (0 winter, 1 spring, 2 summer, 3 autumn). */
export const WEATHER: string[][] = [
  ['Bitter cold under a hard blue sky; breath hangs in the air.', 'Snow falls thick and silent, muffling every sound.', 'Freezing fog lies in the hollows until noon.', 'A howling gale drives sleet sideways.', 'Grey and raw, with ice on every puddle.'],
  ['Soft rain on and off all day, and the smell of green things growing.', 'Bright and blustery, clouds racing over the hills.', 'A chilly morning that turns into a warm afternoon.', 'Heavy showers with sudden sunshine between them, and a rainbow.', 'Mist in the morning, clear by midday.'],
  ['Hot and still; even the insects are sleepy.', 'A thunderstorm builds all afternoon and breaks at dusk.', 'Warm and bright, with a gentle breeze.', 'Muggy and close, with midges everywhere near water.', 'A long golden evening that hardly gets dark at all.'],
  ['Crisp and clear, leaves blowing across the road.', 'Steady drizzle from a low grey sky.', 'Wild wind and rain, branches coming down in the woods.', 'Thick fog all day; you can barely see the road ahead.', 'A mild, still day, with a red sunset.'],
]

export const TRAVEL = [
  'The road is quiet. You make good time, and camp by a stream as the light fades.',
  'A washed-out bridge forces a long detour through the woods.',
  'You pass a burned-out farmhouse. Someone has left flowers on the doorstep.',
  'A friendly pedlar walks with you for a while, sharing news and selling string.',
  'The path climbs steeply into the hills; by evening everyone’s legs ache.',
  'Rain turns the road to mud, and a cartwheel sticks fast. Someone has to push.',
  'You meet a pilgrim group heading the other way, who warn of trouble ahead.',
  'A shortcut through the marsh saves half a day, if you can find the way.',
  'Riders gallop past in a hurry, without a word. They wear no colours.',
  'You find an old waymarker carved with a warning in a language nobody reads any more.',
  'A herd of deer crosses the road, unafraid, and something follows them at a distance.',
  'The road runs past a ruined tower. Smoke rises from its chimney.',
]

export const CAMP = [
  'The night passes quietly. The stars are very bright.',
  'An owl hoots all night, and nobody sleeps well.',
  'Something prowls round the edge of the firelight, eyes shining, but never comes close.',
  'A lone traveller asks to share your fire, and tells a strange story before dawn.',
  'Rain comes in the small hours, and everything is wet by morning.',
  'Whoever is on watch hears singing from the trees, far off, just before dawn.',
  'In the morning, the party finds small footprints all round the camp, and one pack has been opened.',
  'A warm, peaceful night. Everyone wakes refreshed.',
]

/** A small market list, with SRD prices. */
export const SHOP: { name: string; price: string }[] = [
  { name: 'Backpack', price: '2 gp' },
  { name: 'Bedroll', price: '1 gp' },
  { name: 'Rope (50 feet)', price: '1 gp' },
  { name: 'Torch', price: '1 cp' },
  { name: 'Lamp oil (flask)', price: '1 sp' },
  { name: 'Rations (1 day)', price: '5 sp' },
  { name: 'Waterskin', price: '2 sp' },
  { name: 'Healer’s Kit', price: '5 gp' },
  { name: 'Potion of Healing', price: '50 gp' },
  { name: 'Crowbar', price: '2 gp' },
  { name: 'Tinderbox', price: '5 sp' },
  { name: 'Lantern (hooded)', price: '5 gp' },
  { name: 'Arrows (20)', price: '1 gp' },
  { name: 'Dagger', price: '2 gp' },
  { name: 'Shortsword', price: '10 gp' },
  { name: 'Longsword', price: '15 gp' },
  { name: 'Shortbow', price: '25 gp' },
  { name: 'Shield', price: '10 gp' },
  { name: 'Chain Shirt', price: '50 gp' },
  { name: 'Thieves’ Tools', price: '25 gp' },
  { name: 'Climber’s Kit', price: '25 gp' },
  { name: 'A night at an inn (modest)', price: '5 sp' },
  { name: 'A hot meal and an ale', price: '4 sp' },
  { name: 'Riding horse', price: '75 gp' },
]

export const SHOPKEEPERS = [
  'A cheerful dwarf with flour on her apron', 'A nervous young clerk who keeps checking a ledger', 'An old half-orc with spectacles on a chain',
  'A gnome who haggles for the joy of it', 'A grave, silent woman who writes prices on a slate', 'A boy minding the shop for his mother, badly',
]

/** Lines for starting a fight. {foes} is replaced. */
/** Lines for starting a fight. {foes} is replaced; {s} is "s" for one foe, {have} is "has" or "have". */
export const FIGHT_INTROS = [
  '{foes} attack{s}!',
  'Without warning, {foes} burst{s} out of cover!',
  '{foes} block{s} the way, weapons ready.',
  'You hear them before you see them: {foes}, coming fast.',
  '{foes} {have} been waiting for you. It’s an ambush!',
  'A shout goes up, and {foes} charge{s}.',
  'Steel rings out as {foes} close{s} in.',
  'The air goes still. Then {foes} strike{s}!',
]
export const FIGHT_OUTROS = [
  'Run the fight on the combat tracker; come back here when it’s over.',
  'Roll initiative on the combat tracker. Tell me how it ends!',
  'The combat tracker is ready. Good luck!',
]

export const CHECK_PROMPTS = [
  'Who tries? Each character who has a go taps **Roll**.',
  'Let’s see how it goes. Whoever is trying, tap **Roll**.',
  'Roll for it! Each character having a go taps **Roll**.',
  'The dice decide. Tap **Roll** for each character who tries.',
]
export const CHECK_FAILS = [
  'Nothing comes of it this time.',
  'No luck, at least not yet.',
  'It doesn’t work. Maybe there’s another way.',
  'Not this time. Something else will have to do.',
]

export const OPEN_ENDED = [
  'Decide together how that goes, then carry on.',
  'That’s up to you: describe what happens, and we’ll go from there.',
  'Sounds good. Tell me how it turns out, or pick something below.',
  'Nice. Play that out between you, then choose what’s next.',
]

export const GREETINGS = [
  'Hello, adventurers! Ready when you are.',
  'Greetings! Pull up a chair by the fire.',
  'Well met! What will you do?',
]
export const THANKS = ['You’re welcome!', 'Any time.', 'Happy to help. On with the adventure!']

/** Random fights by party level: original groupings of SRD monsters. */
export const FIGHTS: { upTo: number; groups: { name: string; count: number }[][] }[] = [
  {
    upTo: 2,
    groups: [
      [{ name: 'Goblin Warrior', count: 3 }],
      [{ name: 'Goblin Minion', count: 4 }, { name: 'Goblin Warrior', count: 1 }],
      [{ name: 'Wolf', count: 2 }],
      [{ name: 'Skeleton', count: 3 }],
      [{ name: 'Zombie', count: 3 }],
      [{ name: 'Bandit', count: 3 }],
      [{ name: 'Giant Rat', count: 4 }],
      [{ name: 'Kobold Warrior', count: 4 }],
      [{ name: 'Cultist', count: 2 }, { name: 'Zombie', count: 1 }],
      [{ name: 'Giant Spider', count: 1 }],
      [{ name: 'Swarm of Rats', count: 2 }],
      [{ name: 'Stirge', count: 4 }],
      [{ name: 'Giant Wolf Spider', count: 2 }],
      [{ name: 'Tough', count: 2 }],
      [{ name: 'Boar', count: 2 }],
    ],
  },
  {
    upTo: 4,
    groups: [
      [{ name: 'Bugbear Warrior', count: 1 }, { name: 'Goblin Warrior', count: 3 }],
      [{ name: 'Ghoul', count: 2 }],
      [{ name: 'Hobgoblin Warrior', count: 3 }],
      [{ name: 'Dire Wolf', count: 2 }],
      [{ name: 'Bandit Captain', count: 1 }, { name: 'Bandit', count: 3 }],
      [{ name: 'Gnoll Warrior', count: 3 }],
      [{ name: 'Harpy', count: 2 }],
      [{ name: 'Orc', count: 3 }],
      [{ name: 'Worg', count: 2 }, { name: 'Goblin Warrior', count: 2 }],
      [{ name: 'Animated Armor', count: 2 }],
      [{ name: 'Specter', count: 2 }],
      [{ name: 'Brown Bear', count: 1 }, { name: 'Wolf', count: 2 }],
      [{ name: 'Cultist Fanatic', count: 1 }, { name: 'Cultist', count: 3 }],
      [{ name: 'Ogre', count: 1 }],
      [{ name: 'Gelatinous Cube', count: 1 }],
      [{ name: 'Lizardfolk', count: 4 }],
    ],
  },
  {
    upTo: 7,
    groups: [
      [{ name: 'Owlbear', count: 1 }],
      [{ name: 'Ogre', count: 2 }],
      [{ name: 'Wight', count: 1 }, { name: 'Zombie', count: 4 }],
      [{ name: 'Manticore', count: 1 }],
      [{ name: 'Gargoyle', count: 2 }],
      [{ name: 'Basilisk', count: 1 }],
      [{ name: 'Ghast', count: 2 }, { name: 'Ghoul', count: 2 }],
      [{ name: 'Werewolf', count: 1 }, { name: 'Wolf', count: 3 }],
      [{ name: 'Hobgoblin Captain', count: 1 }, { name: 'Hobgoblin Warrior', count: 4 }],
      [{ name: 'Minotaur', count: 1 }],
      [{ name: 'Green Hag', count: 1 }],
      [{ name: 'Phase Spider', count: 2 }],
      [{ name: 'Troll', count: 1 }],
      [{ name: 'Wraith', count: 1 }],
      [{ name: 'Griffon', count: 2 }],
    ],
  },
  {
    upTo: 11,
    groups: [
      [{ name: 'Troll', count: 2 }],
      [{ name: 'Hill Giant', count: 2 }],
      [{ name: 'Wraith', count: 1 }, { name: 'Specter', count: 3 }],
      [{ name: 'Young Green Dragon', count: 1 }],
      [{ name: 'Chimera', count: 1 }],
      [{ name: 'Vampire Spawn', count: 2 }],
      [{ name: 'Stone Giant', count: 1 }, { name: 'Ogre', count: 2 }],
      [{ name: 'Wyvern', count: 2 }],
      [{ name: 'Night Hag', count: 1 }, { name: 'Nightmare', count: 1 }],
      [{ name: 'Mage', count: 1 }, { name: 'Gladiator', count: 1 }],
      [{ name: 'Hydra', count: 1 }],
      [{ name: 'Frost Giant', count: 1 }, { name: 'Winter Wolf', count: 2 }],
    ],
  },
  {
    upTo: 99,
    groups: [
      [{ name: 'Young Red Dragon', count: 1 }],
      [{ name: 'Fire Giant', count: 2 }],
      [{ name: 'Adult White Dragon', count: 1 }],
      [{ name: 'Vampire', count: 1 }, { name: 'Vampire Spawn', count: 2 }],
      [{ name: 'Behir', count: 1 }],
      [{ name: 'Cloud Giant', count: 2 }],
      [{ name: 'Rakshasa', count: 1 }],
      [{ name: 'Stone Golem', count: 2 }],
      [{ name: 'Adult Blue Dragon', count: 1 }],
      [{ name: 'Storm Giant', count: 1 }],
    ],
  },
]

/**
 * Typed actions that become checks: what the player says, the skill, and how it can go.
 * Matched in order, so put the more specific ones first.
 */
export const ACTIONS: { re: RegExp; skill: string; doing: string; ok: string[]; bad: string[] }[] = [
  { re: /\b(pick|unlock|open)\b.*\block|\block ?pick|\bdisarm\b/, skill: 'Dexterity (Sleight of Hand)', doing: 'work the mechanism', ok: ['With a soft click, it gives.', 'Your tools find the catch, and it opens.'], bad: ['It won’t budge, and something inside clicks ominously.', 'The mechanism resists. Maybe with more time, or a different approach.'] },
  { re: /\b(climb|scale|clamber)\b/, skill: 'Strength (Athletics)', doing: 'climb', ok: ['You haul yourself up and over.', 'Hand over hand, you make it to the top.'], bad: ['Your grip slips, and you slide back down, scraped and annoyed.', 'Halfway up, the hold crumbles. You have to drop back down.'] },
  { re: /\b(jump|leap|vault)\b/, skill: 'Strength (Athletics)', doing: 'jump', ok: ['You sail across and land neatly.', 'A good run-up, and you’re over.'], bad: ['You fall short and land badly.', 'You misjudge it, and end up sprawled on the wrong side.'] },
  { re: /\b(swim|dive)\b/, skill: 'Strength (Athletics)', doing: 'swim', ok: ['You cut through the water with strong strokes.', 'You make it across, gasping but fine.'], bad: ['The current drags you back. You’ll need another way.', 'You swallow a lot of water and have to turn back.'] },
  { re: /\b(break|smash|force|kick|bash)\b/, skill: 'Strength (Athletics)', doing: 'force it', ok: ['With a crash, it gives way.', 'Wood splinters and it bursts open.'], bad: ['It holds. Your shoulder will remember that.', 'It doesn’t move, and the noise carries.'] },
  { re: /\b(sneak|creep|tiptoe|hide|stealth)\b/, skill: 'Dexterity (Stealth)', doing: 'move unseen', ok: ['You slip through the shadows without a sound.', 'Nobody notices a thing.'], bad: ['A loose stone clatters. Heads turn your way.', 'Someone spots movement and calls out.'] },
  { re: /\b(balance|tightrope|acrobat|tumble|flip|dodge past)\b/, skill: 'Dexterity (Acrobatics)', doing: 'keep your balance', ok: ['Light as a cat, you make it.', 'You wobble once, then you’re across.'], bad: ['You lose your footing and fall.', 'One misstep, and down you go.'] },
  { re: /\b(steal|pickpocket|swipe|palm|plant)\b/, skill: 'Dexterity (Sleight of Hand)', doing: 'do it unnoticed', ok: ['Done, and nobody saw a thing.', 'Smooth. It’s yours.'], bad: ['Their hand closes on your wrist.', 'They feel it, and turn round sharply.'] },
  { re: /\b(search|look for|examine|inspect|investigate|study)\b/, skill: 'Intelligence (Investigation)', doing: 'search carefully', ok: ['You find something everyone else missed.', 'A careful search turns up a clue.'], bad: ['You find nothing useful.', 'Whatever is here, it’s well hidden.'] },
  { re: /\b(listen|watch|spot|keep watch|look out|notice)\b/, skill: 'Wisdom (Perception)', doing: 'stay alert', ok: ['You catch it: a sound, a movement, a detail.', 'Your senses are sharp; nothing gets past you.'], bad: ['You notice nothing out of the ordinary.', 'If something is there, it’s beyond you.'] },
  { re: /\b(track|follow the trail|follow the tracks|forage|navigate|find the way|hunt)\b/, skill: 'Wisdom (Survival)', doing: 'read the land', ok: ['The signs are clear to you, and you lead the way.', 'You find what you need.'], bad: ['The trail goes cold.', 'You lose your bearings for a while.'] },
  { re: /\b(heal|bandage|treat|first aid|stabili[sz]e|diagnose)\b/, skill: 'Wisdom (Medicine)', doing: 'tend the wound', ok: ['Your careful work helps.', 'You know just what to do.'], bad: ['It’s beyond your skill for now.', 'Nothing you try seems to help.'] },
  { re: /\b(calm|tame|soothe|ride|handle)\b.*\b(horse|animal|beast|dog|wolf|creature|mount|pony|bird)\b|\banimal handling\b/, skill: 'Wisdom (Animal Handling)', doing: 'win the animal over', ok: ['It settles and lets you near.', 'It calms, and nuzzles your hand.'], bad: ['It shies away, ears flat.', 'It snaps at you and backs off.'] },
  { re: /\b(read|sense)\b.*\b(intentions?|motives?|mood|face|lying)\b|\binsight\b|\bis (he|she|they) lying\b/, skill: 'Wisdom (Insight)', doing: 'read them', ok: ['You read them clearly.', 'Their face gives them away.'], bad: ['You can’t tell what they’re thinking.', 'They give nothing away.'] },
  { re: /\b(lie|bluff|trick|deceive|disguise|pretend|con)\b/, skill: 'Charisma (Deception)', doing: 'be convincing', ok: ['They believe every word.', 'Hook, line and sinker.'], bad: ['They don’t buy it.', 'Their eyes narrow. They know.'] },
  { re: /\b(threaten|intimidate|scare|menace|frighten)\b/, skill: 'Charisma (Intimidation)', doing: 'make them afraid', ok: ['They go pale and do as you say.', 'They back down fast.'], bad: ['They laugh in your face.', 'They square up instead of backing down.'] },
  { re: /\b(persuade|convince|negotiate|haggle|bargain|charm|flatter|beg|plead)\b/, skill: 'Charisma (Persuasion)', doing: 'win them over', ok: ['They come round to your way of thinking.', 'They agree, smiling.'], bad: ['They aren’t moved.', 'They politely refuse.'] },
  { re: /\b(sing|play|perform|dance|tell a story|juggle|recite)\b/, skill: 'Charisma (Performance)', doing: 'perform', ok: ['The crowd loves it!', 'Applause, and a few coins thrown your way.'], bad: ['Polite silence. Someone coughs.', 'It doesn’t land. Tough crowd.'] },
  { re: /\b(recall|remember|know about|identify)\b.*\b(spell|magic|rune|arcane|ritual|enchant)|\barcana\b/, skill: 'Intelligence (Arcana)', doing: 'recall what you know', ok: ['You recognise the magic at work.', 'You remember reading about this.'], bad: ['It’s magic you’ve never come across.', 'Nothing comes to mind.'] },
  { re: /\b(recall|remember|know about)\b.*\b(history|legend|king|war|ruin|old)\b|\bhistory\b/, skill: 'Intelligence (History)', doing: 'remember the old stories', ok: ['An old tale comes back to you.', 'You know this story.'], bad: ['You can’t place it.', 'The history escapes you.'] },
  { re: /\b(pray|recall|know about)\b.*\b(god|gods|holy|undead|temple|religion)\b|\breligion\b/, skill: 'Intelligence (Religion)', doing: 'recall the lore', ok: ['You know the signs and rites.', 'The lore is clear to you.'], bad: ['It’s outside your learning.', 'You can’t recall anything useful.'] },
  { re: /\b(plant|herb|mushroom|weather|animal tracks|nature)\b/, skill: 'Intelligence (Nature)', doing: 'recall what you know of the wild', ok: ['You know what this is, and what it means.', 'Nature holds no secrets from you here.'], bad: ['You don’t recognise it.', 'You aren’t sure.'] },
]
