/**
 * Short answers to common rules questions, for the offline Bot DM. Written in
 * our own words from the SRD 5.2 rules. Matched in order: put the more specific
 * topics first.
 */

export interface RuleTopic {
  re: RegExp
  title: string
  text: string
}

export const RULES: RuleTopic[] = [
  {
    re: /\bdeath sav|\bdying\b|\b0 (hit points|hp)\b|\bzero (hit points|hp)\b|\bknocked out\b|\bdown(ed)? character/,
    title: 'Dropping to 0 HP and Death Saves',
    text:
      'At 0 Hit Points you fall Unconscious. At the start of each of your turns, roll a d20: 10 or more is a success, 9 or less a failure. Three successes and you’re Stable; three failures and you die. ' +
      'A natural 20 means you get 1 Hit Point back and wake up; a natural 1 counts as two failures. Taking damage while at 0 HP is a failure (two if it’s a critical hit). Any healing brings you back.',
  },
  {
    re: /\bstabili[sz]e|\bstable\b/,
    title: 'Stabilising',
    text: 'A creature at 0 HP can be stabilised with a DC 10 Wisdom (Medicine) check (it takes an action), or with any healing. A Stable creature stops making Death Saves and wakes with 1 HP after 1d4 hours.',
  },
  {
    re: /\binstant(ly)? death|\bmassive damage\b/,
    title: 'Massive damage',
    text: 'If damage drops you to 0 HP and the damage left over equals or exceeds your Hit Point maximum, you die outright.',
  },
  {
    re: /\badvantage|\bdisadvantage/,
    title: 'Advantage and Disadvantage',
    text: 'With Advantage, roll two d20s and use the higher. With Disadvantage, roll two and use the lower. If you have both, they cancel out and you roll one die, however many of each you have.',
  },
  {
    re: /\bcrit(ical)?( hit)?s?\b|\bnatural (20|twenty|1|one)\b|\bnat (20|1)\b/,
    title: 'Critical hits',
    text: 'If you roll a 20 on the d20 for an attack, it hits no matter what, and it’s a Critical Hit: roll the attack’s damage dice twice and add them together, then add your modifiers once. A 1 on the d20 always misses.',
  },
  {
    re: /\binitiative\b/,
    title: 'Initiative',
    text: 'When a fight starts, everyone rolls initiative: a Dexterity check (d20 + Dexterity modifier, plus any bonuses). Turns go from highest to lowest. Anyone who was Surprised rolls with Disadvantage.',
  },
  {
    re: /\bsurprise/,
    title: 'Surprise',
    text: 'If a creature is caught off guard when a fight starts, it has Disadvantage on its initiative roll.',
  },
  {
    re: /\bopportunity attack|\battack of opportunity|\bprovoke/,
    title: 'Opportunity attacks',
    text: 'When a creature you can see leaves your reach, you can use your Reaction to make one melee attack against it. Taking the Disengage action, or being moved by something else, or teleporting, doesn’t provoke one.',
  },
  {
    re: /\bsneak attack/,
    title: 'Sneak Attack (Rogue)',
    text:
      'Once per turn, a Rogue deals extra damage to one creature they hit with a Finesse or Ranged weapon, if they have Advantage on the attack, or if another enemy of the target is within 5 feet of it (and the Rogue doesn’t have Disadvantage). ' +
      'The extra damage is 1d6 at level 1, and 1d6 more at every odd level after: 2d6 at 3rd, 3d6 at 5th, up to 10d6 at 19th.',
  },
  {
    re: /\brage\b|\braging\b/,
    title: 'Rage (Barbarian)',
    text:
      'A Barbarian not in Heavy armour can Rage as a Bonus Action. While raging: Resistance to Bludgeoning, Piercing and Slashing damage; extra damage on Strength-based attacks (+2, rising to +3 at 9th level and +4 at 16th); Advantage on Strength checks and saves; but no spellcasting or Concentration. ' +
      'It lasts until the end of your next turn, and keeps going each turn you attack, force a save or spend a Bonus Action on it, for up to 10 minutes.',
  },
  {
    re: /\baction surge/,
    title: 'Action Surge (Fighter)',
    text: 'Once per Short or Long Rest, a Fighter can take one extra action on their turn (but not the Magic action). At level 17 they can do it twice per rest, but only once a turn.',
  },
  {
    re: /\bsecond wind/,
    title: 'Second Wind (Fighter)',
    text: 'As a Bonus Action, a Fighter regains 1d10 + their Fighter level in Hit Points. They start with two uses, get one back on a Short Rest and all of them on a Long Rest, and gain more uses at higher levels.',
  },
  {
    re: /\bbardic inspiration/,
    title: 'Bardic Inspiration (Bard)',
    text: 'As a Bonus Action, a Bard gives a creature within 60 feet an inspiration die (d6; d8 at 5th level, d10 at 10th, d12 at 15th). Within the next hour, when that creature fails a d20 Test, it can roll the die and add it, maybe turning the failure into a success. Uses equal the Bard’s Charisma modifier, back on a Long Rest.',
  },
  {
    re: /\bbonus action/,
    title: 'Bonus actions',
    text: 'You only get a Bonus Action if a spell, feature or other rule gives you something to do with it. You get one per turn, and you choose when to take it during your turn.',
  },
  {
    re: /\breaction/,
    title: 'Reactions',
    text: 'A Reaction is an instant response to a trigger, like an Opportunity Attack or the Shield spell. You get one per round; it comes back at the start of your turn.',
  },
  {
    re: /\bwhat can i do on my turn|\bmy turn\b|\bwhat actions|\bactions? in combat|\btypes of action/,
    title: 'Your turn',
    text:
      'On your turn you can move up to your Speed and take one action. The actions are: Attack, Dash, Disengage, Dodge, Help, Hide, Influence, Magic (cast a spell or use a magic item), Ready, Search, Study and Utilize (use an object). ' +
      'You may also get a Bonus Action if something gives you one, and you can interact with one object for free (draw a sword, open a door).',
  },
  {
    re: /\bdash\b/,
    title: 'Dash',
    text: 'Taking the Dash action gives you extra movement this turn equal to your Speed.',
  },
  {
    re: /\bdisengage/,
    title: 'Disengage',
    text: 'If you take the Disengage action, your movement doesn’t provoke Opportunity Attacks for the rest of the turn.',
  },
  {
    re: /\bdodge/,
    title: 'Dodge',
    text: 'Until the start of your next turn, attacks against you have Disadvantage (if you can see the attacker) and you have Advantage on Dexterity saving throws. It ends early if you’re Incapacitated or your Speed drops to 0.',
  },
  {
    re: /\bhelp action|\bhelp (an|my) ally|\bhelping\b|\bhow (do|does|can) (i|we|you) help\b/,
    title: 'Help',
    text: 'With the Help action you either give an ally Advantage on their next ability check for a task you could help with, or distract an enemy within 5 feet of you so that an ally’s next attack against it has Advantage.',
  },
  {
    re: /\bhid(e|ing)\b|\bstealth\b/,
    title: 'Hiding',
    text: 'To Hide, you need to be out of sight: Heavily Obscured, or behind Three-Quarters or Total Cover. Make a DC 15 Dexterity (Stealth) check. On a success you have the Invisible condition until you make noise, attack, cast a spell with a Verbal component, or someone finds you.',
  },
  {
    re: /\bready( action)?\b|\bready(ing)? an? /,
    title: 'Ready',
    text: 'Choose a trigger you can see and what you’ll do when it happens (move, or take an action). When the trigger happens, you can use your Reaction to do it. A readied spell must be held with Concentration.',
  },
  {
    re: /\bgrappl/,
    title: 'Grappling',
    text:
      'Instead of an Unarmed Strike’s damage, you can try to grapple a creature no more than one size larger than you, within reach. It makes a Strength or Dexterity save (its choice) against DC 8 + your Strength modifier + your Proficiency Bonus. ' +
      'If it fails, it’s Grappled: its Speed is 0 and it has Disadvantage on attacks against anyone but you. You need a free hand. It can use its action to escape with a Strength (Athletics) or Dexterity (Acrobatics) check against the same DC.',
  },
  {
    re: /\bshov|\bpush (someone|a creature|them|it)\b|\bknock (someone |them |it )?prone\b/,
    title: 'Shoving',
    text: 'Instead of an Unarmed Strike’s damage, you can shove a creature no more than one size larger than you. It makes a Strength or Dexterity save against DC 8 + your Strength modifier + your Proficiency Bonus. If it fails, you push it 5 feet away or knock it Prone.',
  },
  {
    re: /\bunarmed|\bpunch|\bkick (someone|them)\b/,
    title: 'Unarmed strikes',
    text: 'An Unarmed Strike uses Strength to hit and deals 1 + your Strength modifier Bludgeoning damage. Instead of damage, you can use it to grapple or shove.',
  },
  {
    re: /\btwo[- ]weapon|\bdual[- ]wield|\boff[- ]hand|\blight weapon/,
    title: 'Fighting with two weapons',
    text: 'When you take the Attack action and attack with a Light weapon, you can make one extra attack as a Bonus Action with a different Light weapon. You don’t add your ability modifier to that extra attack’s damage unless the modifier is negative.',
  },
  {
    re: /\bcover\b/,
    title: 'Cover',
    text: 'Half Cover (a low wall, another creature) gives +2 to AC and Dexterity saves. Three-Quarters Cover (an arrow slit, a thick tree) gives +5. Total Cover means you can’t be targeted directly at all.',
  },
  {
    re: /\branged attack|\bshoot(ing)? (into|in) melee|\blong range\b|\bfiring\b/,
    title: 'Ranged attacks',
    text: 'You have Disadvantage on a ranged attack if an enemy who can see you is within 5 feet of you (and isn’t Incapacitated), or if the target is beyond the weapon’s normal range. You can’t hit anything beyond its long range.',
  },
  {
    re: /\bdifficult terrain|\brubble\b|\bmovement cost/,
    title: 'Difficult terrain',
    text: 'Moving through Difficult Terrain (rubble, deep snow, thick undergrowth) costs 1 extra foot for every foot you move. Another creature’s space counts as Difficult Terrain too, unless it’s Tiny or your ally.',
  },
  {
    re: /\bmove(ment)?\b.*\b(split|break up)|\bspeed\b|\bhow far can i move/,
    title: 'Movement',
    text: 'You can move up to your Speed on your turn, and split it up: move some, act, then move the rest. Standing up from Prone costs half your Speed. Climbing, swimming and crawling cost 1 extra foot per foot unless you have a Climb or Swim Speed.',
  },
  {
    re: /\bfall(ing)? damage|\bfall(s)? (off|from|down)\b|\bhow much damage.*fall/,
    title: 'Falling',
    text: 'A fall deals 1d6 Bludgeoning damage for every 10 feet, up to 20d6, and you land Prone unless you avoid all the damage.',
  },
  {
    re: /\bfall\b.*\b(feet|foot|ft|metres|meters)\b/,
    title: 'Falling',
    text: 'A fall deals 1d6 Bludgeoning damage for every 10 feet, up to 20d6, and you land Prone unless you avoid all the damage.',
  },
  {
    re: /\bjump/,
    title: 'Jumping',
    text: 'Long jump: with a 10-foot run-up, you can jump a number of feet equal to your Strength score (half that from standing). High jump: 3 feet + your Strength modifier with a run-up (half from standing). Each foot jumped costs a foot of movement.',
  },
  {
    re: /\bhold(ing)? (my|your|their)? ?breath|\bsuffocat|\bdrown/,
    title: 'Holding your breath',
    text: 'You can hold your breath for a number of minutes equal to 1 + your Constitution modifier (at least 30 seconds). After that you start suffocating, gaining Exhaustion each turn until you can breathe again.',
  },
  {
    re: /\bunderwater/,
    title: 'Fighting underwater',
    text: 'Without a Swim Speed, melee attacks have Disadvantage unless you use a dagger, javelin, shortsword, spear or trident. Ranged weapon attacks have Disadvantage, and miss beyond normal range. Creatures underwater have Resistance to Fire damage.',
  },
  {
    re: /\bdarkvision|\bdark(ness)?\b|\bdim light|\bcan (i|we) see|\bobscured/,
    title: 'Light and darkness',
    text: 'In Dim Light (twilight, shadows) the area is Lightly Obscured: Disadvantage on Perception checks that rely on sight. In Darkness it’s Heavily Obscured: you effectively have the Blinded condition. Darkvision lets you see in Dim Light as if bright, and in Darkness as if dim, in shades of grey.',
  },
  {
    re: /\bshort rest/,
    title: 'Short Rest',
    text: 'A Short Rest is an hour of quiet. You can spend Hit Dice: for each one, roll it and add your Constitution modifier, and regain that many Hit Points. Some class features also come back.',
  },
  {
    re: /\blong rest|\bsleep\b|\brest\b/,
    title: 'Long Rest',
    text: 'A Long Rest is 8 hours, at least 6 of them asleep. At the end you regain all lost Hit Points and all spent Hit Dice, your spell slots come back, and your Exhaustion level drops by 1. A fight or other strenuous activity interrupts it. You can only benefit from one every 24 hours.',
  },
  {
    re: /\bhit di(c)?e\b/,
    title: 'Hit Dice',
    text: 'You have one Hit Die per level. Barbarians use d12; Fighters, Paladins and Rangers d10; Bards, Clerics, Druids, Monks, Rogues and Warlocks d8; Sorcerers and Wizards d6. Spend them on a Short Rest to heal.',
  },
  {
    re: /\btemp(orary)? (hp|hit points)/,
    title: 'Temporary Hit Points',
    text: 'Temporary Hit Points are a buffer that’s lost first when you take damage. They don’t stack: if you get more, choose whether to keep what you have or take the new amount. They aren’t healing, and they go away after a Long Rest.',
  },
  {
    re: /\bresistan|\bvulnerab|\bimmun/,
    title: 'Resistance, Vulnerability and Immunity',
    text: 'Resistance halves damage of that type (round down). Vulnerability doubles it. Immunity means you take none. Multiple resistances to the same type don’t stack.',
  },
  {
    re: /\bconcentrat/,
    title: 'Concentration',
    text:
      'Some spells need Concentration to keep going. You can only concentrate on one at a time. When you take damage, make a Constitution save: the DC is 10 or half the damage, whichever is higher (up to 30). ' +
      'You lose Concentration if you fail, are Incapacitated, die, or cast another Concentration spell.',
  },
  {
    re: /\bspell slot|\bupcast|\bhigher level slot|\bcast(ing)? at a higher/,
    title: 'Spell slots',
    text: 'Casting a levelled spell uses a spell slot of that level or higher. Many spells get stronger with a higher slot (see the spell’s “Using a Higher-Level Spell Slot”). Spent slots come back on a Long Rest (Warlocks get theirs back on a Short Rest too).',
  },
  {
    re: /\b(two|2|more than one|multiple|several) spells\b|\bcast(ing)? (two|2|twice)|\bspells? (a|per|in one|in a) turn/,
    title: 'More than one spell a turn',
    text: 'On a turn, you can only spend one spell slot to cast a spell. So you could cast a levelled spell and a cantrip in the same turn (say one with your action and one with a Bonus Action, if you have spells that use them), but not two levelled spells.',
  },
  {
    re: /\bcantrip/,
    title: 'Cantrips',
    text: 'Cantrips are level 0 spells you can cast at will, with no spell slot. Many get stronger as you level, at levels 5, 11 and 17.',
  },
  {
    re: /\britual/,
    title: 'Rituals',
    text: 'A spell with the Ritual tag can be cast without a spell slot if you take 10 minutes longer to cast it and your class lets you cast rituals. You must have the spell prepared.',
  },
  {
    re: /\bspell save dc|\bspell attack|\bsave dc\b/,
    title: 'Spell save DC and spell attacks',
    text: 'Spell save DC = 8 + your spellcasting ability modifier + your Proficiency Bonus. Spell attack bonus = your spellcasting ability modifier + your Proficiency Bonus.',
  },
  {
    re: /\bcomponent|\bverbal\b|\bsomatic\b|\bmaterial\b/,
    title: 'Spell components',
    text: 'V means you must speak, S that you need a free hand to gesture, and M a material (a spellcasting focus or component pouch can stand in for materials without a gold cost). Materials with a cost must be in hand, and are used up if the spell says so.',
  },
  {
    re: /\bproficiency bonus|\bproficiency\b/,
    title: 'Proficiency Bonus',
    text: 'Your Proficiency Bonus depends on your level: +2 at levels 1–4, +3 at 5–8, +4 at 9–12, +5 at 13–16 and +6 at 17–20. Add it to attacks with weapons you’re trained in, skills you’re proficient in, your saves, and spell DCs.',
  },
  {
    re: /\bability modifier|\bmodifier\b|\bability score/,
    title: 'Ability modifiers',
    text: 'Subtract 10 from the score, halve it and round down: 8–9 is −1, 10–11 is +0, 12–13 is +1, 14–15 is +2, 16–17 is +3, 18–19 is +4, 20 is +5.',
  },
  {
    re: /\bpassive (perception|insight|investigation)|\bpassive\b/,
    title: 'Passive scores',
    text: 'A passive score is 10 + everything you’d add to that check. The DM uses it to see if you notice something without rolling, like a hidden trap or a lurking spy.',
  },
  {
    re: /\bability check|\bskill check|\bhow do checks/,
    title: 'Ability checks',
    text: 'Roll a d20, add the ability modifier, and add your Proficiency Bonus if you’re trained in the skill. Meet or beat the DC to succeed. Typical DCs: 10 easy, 15 medium, 20 hard, 25 very hard.',
  },
  {
    re: /\bsaving throw|\bsave\b/,
    title: 'Saving throws',
    text: 'A saving throw resists something bad: roll a d20 and add the ability modifier, plus your Proficiency Bonus if you’re proficient in that save. Meet or beat the DC to succeed.',
  },
  {
    re: /\bdc\b|\bdifficulty class/,
    title: 'Difficulty Class',
    text: 'A DC is the number to meet or beat. As a guide: 5 very easy, 10 easy, 15 medium, 20 hard, 25 very hard, 30 nearly impossible.',
  },
  {
    re: /\bheroic inspiration|\binspiration\b/,
    title: 'Heroic Inspiration',
    text: 'If you have Heroic Inspiration, you can spend it to reroll any one die you just rolled, and must use the new roll. You can only have one at a time; the DM gives it for great roleplay or heroics.',
  },
  {
    re: /\bexhaust/,
    title: 'Exhaustion',
    text: 'Exhaustion stacks in levels, 1 to 6. Each level gives −2 to every d20 Test (attacks, checks and saves) and −5 feet of Speed. At level 6 you die. A Long Rest removes one level.',
  },
  {
    re: /\bxp\b|\bexperience|\blevel up|\blevelling|\bleveling|\bnext level/,
    title: 'Experience and levelling',
    text: 'XP needed for each level: 2nd 300, 3rd 900, 4th 2,700, 5th 6,500, 6th 14,000, 7th 23,000, 8th 34,000, 9th 48,000, 10th 64,000, 11th 85,000, 12th 100,000, 13th 120,000, 14th 140,000, 15th 165,000, 16th 195,000, 17th 225,000, 18th 265,000, 19th 305,000, 20th 355,000. Many groups simply level up at milestones instead.',
  },
  {
    re: /\bcoin|\bcurrency|\bgold pieces?|\bsilver pieces?|\bcopper|\bplatinum|\belectrum|\bexchange rate/,
    title: 'Coins',
    text: '10 copper (cp) = 1 silver (sp). 10 silver = 1 gold (gp). 1 electrum (ep) = 5 silver. 1 platinum (pp) = 10 gold. Fifty coins weigh about a pound.',
  },
  {
    re: /\bcarry|\bencumb|\bhow much can i lift/,
    title: 'Carrying capacity',
    text: 'You can carry up to 15 × your Strength score in pounds (Medium size). You can push, drag or lift up to twice that, but your Speed drops to 5 feet while over your carrying capacity.',
  },
  {
    re: /\btravel|\bhow far.*(day|hour)|\bmiles|\bpace\b/,
    title: 'Travel pace',
    text: 'On foot: a fast pace is about 4 miles an hour (30 miles a day) but makes it harder to notice things; normal is 3 miles an hour (24 a day); slow is 2 miles an hour (18 a day) and lets you move stealthily.',
  },
  {
    re: /\bimprovised weapon|\bthrow (a|the) (chair|bottle|rock)/,
    title: 'Improvised weapons',
    text: 'Something not made as a weapon (a chair leg, a bottle, a rock) deals 1d4 damage. If it’s like a real weapon, the DM can treat it as one.',
  },
  {
    re: /\bmulticlass/,
    title: 'Multiclassing',
    text: 'When you level up you can take a level in a new class instead, if you have at least 13 in the main ability of both your current class and the new one.',
  },
  {
    re: /\bencounter|\bcr\b|\bchallenge rating|\bhow hard (is|will) (the|this) fight/,
    title: 'Challenge Rating',
    text: 'A monster’s Challenge Rating (CR) is a rough guide: a party of four can usually handle one monster whose CR equals their level. Several monsters together are harder than their CRs suggest, so add them up carefully.',
  },
]
