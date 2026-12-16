"""Original artifacts for the magic item list, written for this app.

Run: python3 scripts/build-artifacts.py   (writes public/srd/artifacts.json)

Nothing here comes from a published book. Spell names are in _italics_ and must
be SRD 5.2 spells (src/test/artifacts.test.ts checks).
"""
import json
import pathlib
import re

W = 'Wondrous Item'
A = []


def art(name, kind, lore, *props, destroy):
    """props are (heading, text) pairs."""
    parts = [lore] + [f'**{h}.** {t}' for h, t in props] + [f'**Destroying It.** {destroy}']
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower().replace('’', '')).strip('-')
    A.append({'id': f'artifact-{slug}', 'name': name, 'kind': kind, 'rarity': 'Artifact', 'attune': True, 'desc': '\n\n'.join(parts), 'src': 'original'})


# ---------- weapons ----------

art('Firstlight, the Sunrise Blade', 'Weapon (Longsword)',
    'Forged from the first sunbeam ever to touch the world, this golden blade hums softly in the hour before sunrise.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon. It deals an extra 2d8 Radiant damage on a hit, or 4d8 if the target is a Fiend or an Undead.'),
    ('Sunrise', 'As a Bonus Action, you make the blade shed sunlight: Bright Light in a 60-foot radius and Dim Light for another 60 feet. It lasts until you end it (no action required).'),
    ('Call the Morning', 'As a Magic action, you cast _Sunburst_ (save DC 19) from the sword. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'You can’t be hidden or Invisible while attuned, because your shadow glows. If you let an innocent creature come to harm that you could have saved, the sword loses its bonus and extra damage until you put things right.'),
    destroy='Bury the sword for a year and a day in a place sunlight has never reached. If no one mourns the light in that time, the blade goes dark and crumbles.')

art('Widow’s Winter', 'Weapon (Greataxe)',
    'A frost giant queen carved this axe from the glacier that took her husband. Frost flowers bloom wherever it rests.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon, and it deals an extra 2d6 Cold damage on a hit. When you score a Critical Hit, the target is also Restrained by ice until the end of its next turn.'),
    ('Heart of Ice', 'You have Immunity to Cold damage and aren’t slowed by ice or snow.'),
    ('Grief of the Glacier', 'As a Magic action, you strike the ground and cast _Ice Storm_ or _Cone of Cold_ (save DC 18). Once used, this property can’t be used again until you finish a Short or Long Rest.'),
    ('The Price', 'You have Vulnerability to Fire damage. Each time you finish a Long Rest, make a DC 15 Wisdom saving throw. On a failed save, you feel nothing for one person you love until your next Long Rest.'),
    destroy='The axe melts if it is laid on the grave of the giant queen’s husband and someone forgives him aloud for dying.')

art('Stormcaller’s Verdict', 'Weapon (Warhammer)',
    'Once the gavel of a court of storm giants. Its verdicts were heard from one coast to the other.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon. It has the Thrown property with a normal range of 60 feet and a long range of 180 feet, and returns to your hand after a throw. It deals an extra 2d6 Thunder damage on a hit.'),
    ('Judgement', 'When you hit a creature, you can pronounce it guilty. It must succeed on a DC 19 Constitution saving throw or take 8d6 Lightning damage and have the Stunned condition until the end of its next turn. Once a creature fails this save, you can’t pronounce judgement again until the next dawn.'),
    ('Weather Court', 'While outdoors, you can cast _Control Weather_ from the hammer. Once used, this property can’t be used again for 7 days.'),
    ('The Price', 'The hammer hates lies. Whenever you knowingly tell one, you take 2d10 Lightning damage that can’t be reduced in any way.'),
    destroy='A storm giant of good heart must try the hammer in open court and find it guilty. It then splits at the first blow.')

art('The Thirsting Thorn', 'Weapon (Dagger)',
    'A black rose thorn as long as a hand, plucked from a garden watered with blood. It is always warm.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon, and it deals an extra 3d6 Necrotic damage on a hit. You regain Hit Points equal to half the Necrotic damage dealt.'),
    ('Unseen Bloom', 'While you hold the thorn, you can cast _Invisibility_ on yourself at will, and you have Advantage on Dexterity (Stealth) checks.'),
    ('Drink Deep', 'When you reduce a creature to 0 Hit Points with the thorn, you can choose to let it feed. You gain 20 Temporary Hit Points, and the creature can be brought back to life only by _True Resurrection_ or _Wish_.'),
    ('The Price', 'The thorn must taste blood every day. At each dawn when it hasn’t been used to draw blood since the last, your Hit Point maximum drops by 10. The loss ends when the thorn next drinks, or when you are no longer attuned to it.'),
    destroy='Plant the thorn in holy ground and water it with tears shed freely for one of its victims. It grows into an ordinary white rose.')

art('Horizon, the Endless Bow', 'Weapon (Longbow)',
    'The string of this pale bow is the line where the sky meets the sea. No one has ever seen it fray.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon. It makes its own arrows of light, which deal Force damage and vanish after they hit or miss.'),
    ('No Such Thing as Far', 'The bow has no long range: its normal range is 1 mile, if you can see the target. Your attacks with it ignore Half Cover and Three-Quarters Cover.'),
    ('Arrow of Arrival', 'As a Magic action, you shoot an arrow at a space you can see within 1 mile. You and up to five willing creatures within 10 feet of you teleport to the nearest empty spaces. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'You can’t sleep twice in the same place. If you take a Long Rest within 1 mile of your last one, you gain no benefit from it.'),
    destroy='Walk to the true end of the world and shoot the bow straight back the way you came. The arrow takes the bow with it.')

art('Lance of Kept Promises', 'Weapon (Lance)',
    'Every knight who carried this silver lance swore one oath on it. The names of those who kept it shine along the shaft.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon, and it deals an extra 2d8 Radiant damage on a hit.'),
    ('The Oath', 'When you attune to the lance, you swear one oath that the GM agrees is a real promise. While you keep it, you have Advantage on all saving throws and can’t have the Charmed or Frightened condition.'),
    ('Steed of Honour', 'You can cast _Find Steed_ as a level 9 spell from the lance. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'If you break your oath, you are no longer attuned to the lance, you gain 3 Exhaustion levels, and your name burns black on the shaft for all to see. You can never attune to it again.'),
    destroy='If every name on the shaft turns black, the lance rusts away overnight.')

art('Mountain’s Argument', 'Weapon (Maul)',
    'A lump of the world’s oldest mountain on a petrified oak. It settles disagreements.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon. A Large or smaller creature you hit must succeed on a DC 18 Strength saving throw or have the Prone condition. The maul deals double damage to objects and structures.'),
    ('Unmoved', 'You can’t be moved or knocked Prone against your will, and you have Resistance to Bludgeoning damage.'),
    ('The Last Word', 'As a Magic action, you cast _Earthquake_ (save DC 18) from the maul. Once used, this property can’t be used again for 7 days.'),
    ('The Price', 'You weigh ten times as much as before. Your Speed is reduced by 10 feet, you sink in water, and weak floors and small boats break beneath you.'),
    destroy='It must be out-argued. The maul can speak for one hour each century, and it falls to gravel if it admits that it was wrong.')

art('The Laughing Blade', 'Weapon (Rapier)',
    'A jester king’s sword, thin as a wink. It giggles when drawn and roars with laughter when it kills.',
    ('Magic Weapon', 'You gain a +3 bonus to attack rolls and damage rolls made with this weapon, and it deals an extra 2d6 Psychic damage on a hit.'),
    ('Punchline', 'When you hit a creature that has an Intelligence score of 3 or more, you can tell it a joke. It is targeted by _Hideous Laughter_ (save DC 18) with no need for you to concentrate. You can use this property three times, and you regain all uses at dawn.'),
    ('Comic Timing', 'You have Advantage on Initiative rolls. When a creature misses you with an attack roll, you can take a Reaction to move up to half your Speed without provoking Opportunity Attacks.'),
    ('The Price', 'You can’t be solemn. You have Disadvantage on Charisma checks at funerals, trials, royal audiences and any other serious event, and you giggle when you try to hide. You have Disadvantage on Dexterity (Stealth) checks.'),
    destroy='Tell the sword a joke it has never heard that is truly, deeply sad. It breaks its own heart.')

# ---------- armour and shields ----------

art('The Unfallen Wall', 'Armor (Shield)',
    'The gate of a city that was besieged for a hundred years and never taken, beaten down into a shield.',
    ('Magic Shield', 'While holding this shield, you have a +3 bonus to Armor Class in addition to the shield’s normal bonus. Allies within 10 feet of you have a +1 bonus to Armor Class.'),
    ('Hold the Gate', 'When a creature within 10 feet of you is hit by an attack, you can take a Reaction to make the attack hit you instead. You have Resistance to that attack’s damage.'),
    ('The Wall Stands', 'As a Magic action, you plant the shield and cast _Wall of Force_, needing no Concentration. The wall ends early if you move. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'You can’t take the Disengage action, and you can’t willingly move away from an enemy while a conscious ally is closer to that enemy than you are.'),
    destroy='The shield breaks if its bearer opens a gate to an enemy of their own free will, knowing what will follow.')

art('Hide of the Last Wyrm', 'Armor (Scale Mail)',
    'The last scales of a dragon so old that the other dragons had forgotten its name. It sometimes breathes in its sleep.',
    ('Magic Armor', 'You have a +3 bonus to Armor Class while wearing this armor, and you have Resistance to Acid, Cold, Fire, Lightning and Poison damage.'),
    ('Breath of the Last', 'As a Magic action, you breathe out a 60-foot Cone of your choice of Acid, Cold, Fire, Lightning or Poison. Each creature in it makes a DC 19 Dexterity saving throw, taking 12d6 damage of that type on a failed save or half as much damage on a successful one. Once used, this property can’t be used again until you finish a Short or Long Rest.'),
    ('Wings of Memory', 'As a Bonus Action, you grow dragon wings and have a Fly Speed of 60 feet for 1 hour. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'You hoard. You must succeed on a DC 15 Wisdom saving throw to give away or spend 100 GP or more at once, and you can’t sleep unless you are touching treasure.'),
    destroy='Speak the dragon’s forgotten name to the armor. It sighs, thanks you, and turns to ash.')

art('Nobody’s Mail', 'Armor (Chain Shirt)',
    'A thief stole their own name and knitted it into this grey shirt. It has been forgotten in every treasury it was ever kept in.',
    ('Magic Armor', 'You have a +3 bonus to Armor Class while wearing this armor. It is silent and doesn’t look like armor.'),
    ('Nobody in Particular', 'You can’t be targeted by Divination spells or seen through magical sensors. Creatures that meet you can’t recall your face or name an hour later unless you want them to.'),
    ('Never There', 'When you take damage, you can take a Reaction to take none of it. You then have the Invisible condition until the end of your next turn. Once used, this property can’t be used again until you finish a Short or Long Rest.'),
    ('The Price', 'After each Long Rest, one person who knew you (the GM chooses) forgets you completely. Their memories come back when you are no longer attuned to the shirt.'),
    destroy='The shirt unravels when its first owner’s true name is spoken in front of someone who loved them. The name is sewn inside the collar in a thread that no one living can read.')

art('Saint Orrin’s Patched Plate', 'Armor (Plate Armor)',
    'Dented, mismatched and mended a thousand times. Saint Orrin never once replaced it. “It’s still good,” said the saint.',
    ('Magic Armor', 'You have a +3 bonus to Armor Class while wearing this armor, and any Critical Hit against you becomes a normal hit.'),
    ('Still Good', 'When you drop to 0 Hit Points but aren’t killed outright, you can drop to 50 Hit Points instead. Once used, this property can’t be used again until the next dawn.'),
    ('Make and Mend', 'You can cast _Mending_ at will, and _Greater Restoration_ or _Mass Cure Wounds_ once each. You regain the ability to cast these two spells at dawn.'),
    ('The Price', 'You can’t wear or use another magic item that is Rare or better until you have mended it with your own hands, which takes 8 hours of work per item.'),
    destroy='Replace the armor’s patches with perfect new metal, one by one, until nothing of the original is left. It is then only armor.')

# ---------- crowns, masks and things to wear ----------

art('Crown of the Hollow King', W,
    'An iron crown with no jewels, only seven empty sockets. The king who made it gave everything up to rule, starting with himself.',
    ('Royal Bearing', 'Your Charisma score becomes 24 while you wear the crown, unless it is already higher. You have Advantage on Charisma (Intimidation) and Charisma (Persuasion) checks.'),
    ('Kneel', 'As a Magic action, each creature of your choice within 60 feet that can hear you must succeed on a DC 19 Wisdom saving throw or have the Prone and Charmed conditions until the end of your next turn. Once used, this property can’t be used again until you finish a Short or Long Rest.'),
    ('Royal Decree', 'You can cast _Dominate Person_ (save DC 19) from the crown. You can use this property three times, and you regain all uses at dawn.'),
    ('The Price', 'Each time you use Royal Decree, one socket fills with a grey jewel and you lose something the GM chooses: a fond memory, a favourite taste, the sound of a friend’s voice. When all seven are full, you become the new Hollow King, an NPC under the GM’s control.'),
    destroy='The wearer must give the crown’s kingdom back to its people and name no heir. The crown then falls off and shatters like a cup.')

art('The Mask of a Thousand Feasts', W,
    'A grinning festival mask. Put it on and you can hear a party in the next room. There is always a next room.',
    ('Every Face', 'You can cast _Disguise Self_ at will, and _Shapechange_ once. You regain the ability to cast _Shapechange_ after 7 days.'),
    ('Life of the Party', 'You speak, read and understand every language, and have Advantage on Charisma (Deception) and Charisma (Performance) checks.'),
    ('Lay the Table', 'You can cast _Heroes’ Feast_ from the mask, needing no Material components. Once used, this property can’t be used again for 3 days.'),
    ('The Price', 'You can’t eat or drink alone. Any day you don’t share a meal with someone, you gain 1 Exhaustion level at midnight. Anyone who refuses your table three times becomes your enemy in the mask’s eyes, and it whispers about them at night.'),
    destroy='Throw a feast for the mask itself, seat it at the head of the table, and have every guest thank it and say goodnight.')

art('Eyes of the Blind Oracle', W,
    'Two smooth white stones. To attune to them, you must rest them on your closed eyes and accept what they take.',
    ('True Seeing', 'You have Truesight with a range of 120 feet, and you can’t have the Blinded condition.'),
    ('Threads of Fate', 'After each Long Rest, roll three d20s and write down the numbers. When a creature you can see makes a D20 Test, you can swap its roll for one of your numbers. Choose before the roll. Each number can be used once, and unused numbers are lost at your next Long Rest.'),
    ('Ask the Dark', 'You can cast _Commune_, _Legend Lore_ and _Scrying_ (save DC 19) once each. You regain the ability to cast them at dawn.'),
    ('The Price', 'You can no longer see color, or the faces of the people you love. The GM knows the manner of your death, and so do you. The GM tells you one true detail about it.'),
    destroy='The stones break if a fate they have shown is made false three times.')

art('Cloak of the Midnight Parliament', W,
    'A cloak of living ravens, all pretending to be feathers. They vote on things.',
    ('Parliament’s Protection', 'You have a +2 bonus to Armor Class and saving throws while wearing this cloak, and a Fly Speed of 60 feet.'),
    ('Scatter', 'When you are hit by an attack, you can take a Reaction to burst into ravens and re-form in an empty space within 60 feet. The attack misses. You can use this property three times, and you regain all uses at dawn.'),
    ('Eyes Everywhere', 'As a Magic action, you send ravens out for 1 hour. At the end of that time, you learn of any creatures, buildings and battles within 5 miles that are in the open. Once used, this property can’t be used again until you finish a Long Rest.'),
    ('The Price', 'The ravens vote. When you make an important decision, the GM can roll 1d6. On a 1, the parliament disagrees and the cloak gives you no benefits until you change your mind or 24 hours pass. Shiny gifts can win votes.'),
    destroy='The ravens must vote to disband. It has come up 340 times and has failed by one vote each time.')

art('Boots of the Road Not Taken', W,
    'The left boot is worn through. The right has never been walked in.',
    ('Long Strides', 'Your Speed increases by 30 feet, you ignore Difficult Terrain, and you can walk on water and up walls.'),
    ('The Other Road', 'Immediately after you finish a turn, you can decide that it went differently. Everything that happened on that turn is undone, and you take it again. Once used, this property can’t be used again until the next dawn.'),
    ('Short Cut', 'You can cast _Plane Shift_ (save DC 18) or _Teleport_ from the boots. Once either is cast, neither can be cast again until the next dawn.'),
    ('The Price', 'Somewhere, the you who took the other road is wearing these boots as well. Each time you use The Other Road, roll 1d20. On a 1, that other you arrives within a day and wants their life back.'),
    destroy='Both versions of the wearer must take off one boot each and agree to walk on barefoot.')

art('Gauntlets of the Worldsmith', W,
    'The gloves worn at the anvil where the mountains were made. Sparks still fall from the seams.',
    ('Smith’s Strength', 'Your Strength score becomes 27 while you wear these gauntlets, unless it is already higher. You have Immunity to Fire damage.'),
    ('Master of the Forge', 'You have Expertise with all Artisan’s Tools. You craft any item, magical or not, in a tenth of the normal time.'),
    ('Make It So', 'You can cast _Fabricate_ at will, and _Wall of Stone_ and _Creation_ once each. You regain the ability to cast those two spells at dawn.'),
    ('The Price', 'You can’t leave a thing unfinished. If you stop making something before it is complete, you have Disadvantage on all D20 Tests until you go back to it.'),
    destroy='Use the gauntlets to forge a hammer, and use that hammer to flatten the gauntlets on the Worldsmith’s own anvil.')

art('Heartstring, the Red Thread', W,
    'A single red thread that ties itself around your finger. The other end is tied to someone else.',
    ('Bound Together', 'When you attune, choose one willing creature, who becomes your bonded partner. You always know each other’s direction, distance and feelings, and you can speak to each other by thought, even on different planes.'),
    ('Shared Heart', 'When either of you takes damage, the other can take a Reaction to take it instead. Neither of you can die while the other has at least 1 Hit Point: you stay at 0 Hit Points and are Stable.'),
    ('Pull', 'As a Magic action, either of you can teleport to an empty space beside the other, at any distance and across planes. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'If both of you drop to 0 Hit Points, you both die. Attunement can’t be ended by either of you alone.'),
    destroy='Each partner must cut the thread at the same moment, each for the other’s good. It can be cut by any ordinary scissors.')

# ---------- rings ----------

art('Ring of the Drowned Crown', 'Ring',
    'A band of green gold pulled from the throne room of a sunken city. Hold it to your ear and you can hear bells.',
    ('Child of the Deep', 'You can breathe air and water, have a Swim Speed of 60 feet, and have Resistance to Cold damage. Beasts that have a Swim Speed won’t attack you unless you harm them first.'),
    ('Command the Tide', 'The ring has 10 charges and regains 1d6 + 4 charges at dawn. You can cast these spells from it (save DC 18): _Water Walk_ (1 charge), _Control Water_ (3 charges), _Conjure Elemental_ (4 charges, water only) or _Tsunami_ (8 charges).'),
    ('Voice of Bells', 'You can speak with any creature that lives in water, and the drowned dead will answer three of your questions truthfully each day.'),
    ('The Price', 'You must be fully under salt water for an hour each week or gain 1 Exhaustion level a day until you are. Each time you use the last charge, the sea rises by a finger’s width everywhere, for good.'),
    destroy='Put the ring back on the finger of the drowned monarch, who still sits on the throne and would rather not have it.')

art('The Ring of One More Day', 'Ring',
    'Plain, thin and slightly too tight. A mother made it for a sick child by bargaining with Death, one day at a time.',
    ('One More Day', 'You don’t age, and you can’t die of sickness, hunger, thirst or old age. When you would die, you instead wake at the next dawn with 1 Hit Point, whatever happened to your body.'),
    ('Borrowed Time', 'You can cast _Revivify_ and _Raise Dead_ from the ring, needing no Material components. Once either is cast, neither can be cast again for 7 days.'),
    ('The Price', 'Each time One More Day saves you, someone within 1 mile dies at that dawn in your place. The GM chooses who. The ring always tells you their name.'),
    destroy='The wearer must take off the ring knowing they will die, and say “That was enough.” It becomes plain silver and can be buried with them.')

art('Coil, the Serpent Ring', 'Ring',
    'A tiny golden snake that swallows its own tail. It blinks when it thinks you aren’t looking.',
    ('Venom in the Vein', 'You have Immunity to Poison damage and the Poisoned condition. Your weapon attacks deal an extra 1d10 Poison damage.'),
    ('Shed the Skin', 'As a Magic action, you shed your skin. You regain 70 Hit Points and end every curse, disease and condition on yourself. Once used, this property can’t be used again for 3 days.'),
    ('Uncoil', 'As a Magic action, you throw the ring, which becomes a huge serpent for 1 hour or until it drops to 0 Hit Points. It uses the Giant Constrictor Snake stat block with 150 Hit Points, obeys you, and acts right after you. It can’t be uncoiled again until the next dawn.'),
    ('The Price', 'Coil is hungry and proud. It must be fed a live mouse, or a compliment it believes, every day. If it isn’t, it bites you for 6d10 Poison damage that ignores Immunity.'),
    destroy='Convince Coil that its tail belongs to a different snake. It will finish the meal.')

# ---------- staffs, rods and wands ----------

art('Staff of the World Tree', 'Staff',
    'A living branch, always in leaf, from the tree that holds up the sky. Birds you have never seen nest in it overnight.',
    ('Magic Staff', 'This staff can be wielded as a magic Quarterstaff that grants a +3 bonus to attack rolls and damage rolls. You also have a +3 bonus to spell attack rolls while holding it.'),
    ('Root and Branch', 'The staff has 20 charges and regains 2d8 + 4 charges at dawn. You can cast these spells from it, using your spell save DC or 18, whichever is higher: _Entangle_ (1 charge), _Plant Growth_ (2 charges), _Tree Stride_ (3 charges), _Wall of Thorns_ (5 charges), _Heal_ (6 charges) or _Regenerate_ (7 charges).'),
    ('Shelter', 'As a Magic action, you plant the staff and it becomes a mighty tree for up to 24 hours. No creature within 60 feet of it can be surprised, and everyone who finishes a Long Rest beneath it also loses all Exhaustion levels.'),
    ('The Price', 'You can’t cut, burn or uproot a living plant, or stand by while someone does it needlessly. Each time you do, the staff loses all its charges and drops its leaves for 1d4 days.'),
    destroy='The staff dies only if the World Tree does. Nobody sensible has tried.')

art('Rod of the Final Law', 'Rod',
    'A rod of white marble carved with a single sentence. Everyone who reads it sees the law they are most afraid of breaking.',
    ('Authority', 'This rod can be wielded as a magic Mace that grants a +3 bonus to attack rolls and damage rolls. You have Advantage on saving throws against spells.'),
    ('Pass a Law', 'As a Magic action, you state one short rule, such as “No one may fly” or “No one may strike first”. It holds within 120 feet of you for 1 minute, and it binds you too. A creature that tries to break it must make a DC 19 Charisma saving throw. On a failed save, it takes 8d10 Force damage and the act fails. Once used, this property can’t be used again until you finish a Short or Long Rest.'),
    ('Sentence', 'You can cast _Hold Monster_ or _Imprisonment_ (save DC 19) from the rod. _Imprisonment_ can be cast once every 30 days, and _Hold Monster_ once per day.'),
    ('The Price', 'You must obey the laws of any land you stand in, however foolish. If you knowingly break one, you take 4d10 Force damage.'),
    destroy='Two true laws that can’t both be obeyed must be passed at the same time. The rod cracks trying to keep them.')

art('The Wand That Was Promised', 'Wand',
    'A twig wrapped in gold leaf by a village that was certain it was holy. They believed it for so long that it became true.',
    ('Belief', 'The wand has 12 charges and regains all of them at dawn if at least one person has honestly thanked you that day. You can cast these spells from it (save DC 18): _Bless_ (1 charge), _Lesser Restoration_ (1 charge), _Dispel Magic_ (2 charges), _Death Ward_ (3 charges), _Holy Aura_ (7 charges).'),
    ('Miracle', 'If the wand has all 12 charges, you can spend them to ask for a miracle for someone other than you. The GM treats it as a _Wish_. The wand then regains no charges for a year.'),
    ('The Price', 'The wand works only for as long as someone believes in you. If you are publicly disgraced, it is a twig in your hands until you have earned back that trust.'),
    destroy='It ends quietly when the last person who believes in it is told the truth about where it came from, and doesn’t mind.')

art('Scepter of the Ember Court', 'Rod',
    'The five princes of fire each gave one flame to this brass scepter. Each wants theirs back.',
    ('Fireproof', 'You have Immunity to Fire damage, and creatures you choose within 30 feet have Resistance to it.'),
    ('Five Flames', 'The scepter has 15 charges and regains 1d10 + 5 charges at dawn. You can cast these spells from it (save DC 19): _Burning Hands_ (1 charge), _Fireball_ (3 charges), _Wall of Fire_ (4 charges), _Flame Strike_ (5 charges) or _Incendiary Cloud_ (8 charges).'),
    ('Burn Hotter', 'Once on each of your turns when you deal Fire damage, you can ignore the target’s Resistance to Fire and treat Immunity to Fire as Resistance.'),
    ('The Price', 'You can’t be warmed or comforted by any ordinary fire. At each new moon, one of the five princes sends a servant to take its flame back: an Efreeti, a Salamander or something worse.'),
    destroy='Give each prince its flame back, in person. The empty scepter can be melted by a candle.')

# ---------- books, instruments and cards ----------

art('The Unwritten Book', W,
    'A thick book with blank pages. What you write in it was always true.',
    ('Read the Margins', 'While attuned, you have Advantage on Intelligence checks. When you look for the answer to a question of fact in the book, you can cast _Legend Lore_ with no Material components, once per day.'),
    ('Write It Down', 'As a Magic action, you write one sentence of up to ten words about the present or the past. If the GM finds it could be true, it is now true and always was. “The door was never locked” would work, and “the dragon is dead” would not. You can use this property three times, and you regain all uses after 7 days.'),
    ('Strike It Out', 'When a creature you can see casts a spell, you can take a Reaction to cross it out. You cast _Counterspell_ as a level 9 spell. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'For every sentence you write, the book rubs out one from your own life, chosen by the GM. Keep a list. You won’t remember what is missing.'),
    destroy='Write “This book was never made” on the last page. The writer must be ready to lose everything the book ever did for them.')

art('The Lute of the Last Song', W,
    'Six strings: joy, rage, sleep, sorrow, courage, and one that nobody has dared to pluck.',
    ('Perfect Pitch', 'You have Expertise in the Performance skill and a +3 bonus to the save DC and attack rolls of your spells while you hold the lute.'),
    ('Five Strings', 'As a Magic action, you pluck a string and cast its spell (save DC 19). Joy: _Irresistible Dance_. Rage: _Confusion_. Sleep: _Sleep_, as a level 9 spell. Sorrow: _Phantasmal Killer_. Courage: _Heroes’ Feast_, finished in 1 action. Each string can be plucked once, and all are restored at dawn.'),
    ('The Sixth String', 'You can pluck the last string once, ever. Every creature within 300 feet that can hear it, other than you, must succeed on a DC 22 Constitution saving throw or drop to 0 Hit Points.'),
    ('The Price', 'You can’t stop humming. You have Disadvantage on Dexterity (Stealth) checks. If you pluck the sixth string, you never hear music again.'),
    destroy='Play the song the lute was made for, all the way through, to the person it was written for. They are dead, so that is the hard part.')

art('Deck of Borrowed Lives', W,
    'A deck of 22 painted cards. Each one shows a stranger mid-stride. One of them looks like you.',
    ('Draw a Life', 'As a Bonus Action, you draw a card and borrow that person’s life for 1 hour. Roll 1d6. 1, Soldier: +3 to attack rolls and damage rolls. 2, Thief: Invisible until you attack or cast a spell. 3, Scholar: Advantage on all Intelligence and Wisdom checks. 4, Priest: 30 Temporary Hit Points and you regain 10 Hit Points at the start of each turn while Bloodied. 5, Sailor: Fly Speed and Swim Speed of 60 feet. 6, Monarch: Advantage on all saving throws. You can use this property three times, and you regain all uses at dawn.'),
    ('Discard', 'When you fail a saving throw, you can burn a card and succeed instead. The card and the person in it are gone for good. There are 21 cards that aren’t yours.'),
    ('The Price', 'The people on the cards were real, and they want their time back. Each dawn, roll 1d20. On a 1, you spend that day living someone else’s life and the GM tells you whose.'),
    destroy='Find each person’s grave and lay their card on it. Your own card comes last.')

art('The Lantern at the End', W,
    'A dented tin lantern with a cold blue flame. It has been carried by every ferryman there ever was.',
    ('Light for the Lost', 'The lantern sheds Bright Light in a 60-foot radius. Invisible creatures, spirits and things on the Ethereal Plane are visible in it. Undead in the light can’t regain Hit Points and have Disadvantage on attack rolls against you.'),
    ('Show the Way', 'You can cast _Speak with Dead_ at will on a body of any age, and _Find the Path_ once per day.'),
    ('Ferry', 'As a Magic action, you shine the lantern on one Undead within 60 feet. It must succeed on a DC 19 Charisma saving throw or pass on to its afterlife at once. A creature with more than 150 Hit Points takes 12d10 Radiant damage instead. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'The dead can find you. Each night, one spirit comes to ask a small favour. If you refuse three in a row, the flame goes out until you have carried out a favour that costs you something.'),
    destroy='Blow it out on the far bank when there is nobody left to carry. Until then it lights itself again.')

art('The Clock of Nine Doors', W,
    'A carriage clock with nine little doors around its face. Eight have been opened. The ninth ticks.',
    ('Ahead of Time', 'You can’t be surprised, and you have a +5 bonus to Initiative rolls.'),
    ('Wind the Hands', 'The clock has 9 charges and regains 1d8 + 1 charges at dawn. You can cast these spells from it (save DC 18): _Haste_ (2 charges, needing no Concentration), _Slow_ (2 charges), _Hold Monster_ (5 charges) or _Time Stop_ (9 charges).'),
    ('Open a Door', 'As a Magic action, you open one of the eight doors and look at the same spot as it was up to 100 years ago, for up to 10 minutes. You can watch and listen but can’t change anything. Once used, this property can’t be used again until you finish a Long Rest.'),
    ('The Price', 'Each time you cast _Time Stop_ from the clock, you age 1d10 years and the ninth door opens a crack. Whatever is behind it has been waiting a very long time. It opens fully on the ninth crack.'),
    destroy='Stop the clock at the exact moment it was first wound. One of the eight doors shows when that was.')

# ---------- strange and wondrous things ----------

art('The Heart of the Mountain King', W,
    'A fist-sized ruby with a slow beat. Dwarves fall silent when they come near it without knowing why.',
    ('Stone Blood', 'You have a +2 bonus to Armor Class, and your Constitution score becomes 24 unless it is already higher. You have Tremorsense with a range of 60 feet.'),
    ('Kingdom Below', 'You can cast _Stone Shape_ and _Meld into Stone_ at will, and _Move Earth_ once per day.'),
    ('Wake the Halls', 'As a Magic action while underground, you call four Earth Elementals. They appear within 60 feet, obey you and crumble after 1 hour. Once used, this property can’t be used again for 7 days.'),
    ('The Price', 'You have Disadvantage on D20 Tests while you can see the open sky. After a year of attunement, your skin begins to turn to stone, starting at the fingertips.'),
    destroy='Set the ruby back into the chest of the king’s statue. He will wake, and he may or may not be grateful.')

art('Cauldron of the Three Sisters', W,
    'A black iron pot with three stubby legs and three sets of teeth marks. It is never quite empty.',
    ('Bottomless Broth', 'The cauldron makes enough hot food each day for 100 people. Anyone who eats it regains 4d8 + 4 Hit Points, once per day.'),
    ('Something for That', 'Once per day, you can brew for 1 hour and draw out three potions of Rare rarity or lower. They go flat after 24 hours.'),
    ('The Third Sister’s Recipe', 'If you put a dead creature’s body in the pot overnight, it climbs out alive at dawn, as if by _Resurrection_. It can’t speak until the next full moon. Once used, this property can’t be used again for 30 days.'),
    ('The Price', 'Every brew needs one odd ingredient the GM picks: a secret, a lost tooth, the last word of an argument. The three sisters can smell their pot being used and will come to taste. They are rude guests and worse enemies.'),
    destroy='All three sisters must agree on a recipe. The pot will boil over, then boil away.')

art('The Key to Everywhere', W,
    'A rusty key that fits every lock. It is the same key in every world, and you are only borrowing it.',
    ('No Locked Doors', 'The key opens any lock, magical or not, as a Utilize action, and ends any _Arcane Lock_ it touches. You can’t be bound or Grappled while you hold it.'),
    ('Any Door to Any Door', 'As a Magic action, you put the key in any door and name a place you have seen or can describe well. The door opens there, on any plane, for 1 minute. You can use this property three times, and you regain all uses at dawn.'),
    ('Turn the Lock', 'As a Magic action, you turn the key in the air and close one portal, gate or summoning within 120 feet. You can also send a creature from another plane home if it fails a DC 19 Charisma saving throw. Once used, this property can’t be used again until you finish a Short or Long Rest.'),
    ('The Price', 'Doors stop staying shut for you. No lock, bar or closed door protects the place where you sleep. Each time you use Any Door to Any Door, roll 1d20. On a 1, something follows you through.'),
    destroy='Find the one door it doesn’t open, and leave the key under the mat.')

art('The Scales of Fair Exchange', W,
    'A pair of brass scales. Anything may be weighed on them: gold, courage, a year, a name.',
    ('An Honest Eye', 'You know the true worth of anything you touch, and you always know when someone lies to you about a deal.'),
    ('Fair Exchange', 'As a Magic action, two willing creatures each place something on the scales, real or not: Hit Points, an ability score increase, a skill, a spell, a memory, a curse, a year of life. If the scales balance (the GM decides), the two are swapped for good. You can use this property once every 7 days.'),
    ('Tip the Balance', 'When a creature within 60 feet regains Hit Points or takes damage, you can take a Reaction to make another creature within 60 feet regain or take the same amount. An unwilling creature can avoid this with a successful DC 18 Constitution saving throw. You can use this property three times, and you regain all uses at dawn.'),
    ('The Price', 'You can’t accept a gift. If you take something without giving fair value within 24 hours, the scales take it out of you: 10d10 Psychic damage.'),
    destroy='Place the scales on themselves, weighed against nothing. Only someone who wants nothing can do it.')

art('The Sleeping Star', W,
    'A fallen star the size of an apple, wrapped in a child’s blanket. It snores. Keep your voice down.',
    ('Night Light', 'The star sheds Dim Light in a 30-foot radius that only you and your allies can see. Creatures you choose in the light can’t have the Frightened condition, and they have Resistance to Psychic damage.'),
    ('Star Dreams', 'The star has 10 charges and regains 1d6 + 4 charges at dawn. You can cast these spells from it (save DC 18): _Faerie Fire_ (1 charge), _Fly_ (3 charges), _Dream_ (4 charges) or _Sunbeam_ (6 charges).'),
    ('Wake It Up', 'As a Magic action, you wake the star and throw it. You cast _Meteor Swarm_ (save DC 20), centered within 1 mile. The star then crawls back into its blanket and has no powers for 30 days.'),
    ('The Price', 'You must sing it to sleep every night. If you don’t, it cries. Nobody within 300 feet gains the benefit of a Long Rest, and everything within 5 miles knows where you are.'),
    destroy='It can’t be destroyed, but it can go home. Carry it to the highest place in the world on a clear night and let go.')

art('The Banner of the Lost Legion', W,
    'A torn red banner. Ten thousand soldiers marched under it into the mist. They are still marching.',
    ('Follow Me', 'While you carry or plant the banner, you and allies within 60 feet who can see it have a +2 bonus to attack rolls and saving throws and can’t have the Frightened condition.'),
    ('The Legion Answers', 'As a Magic action, you call ghostly soldiers who fill a 60-foot Emanation around you for 1 minute. At the end of each of your turns, each enemy in it takes 4d10 Force damage, or half as much with a successful DC 19 Dexterity saving throw. The area is Difficult Terrain for your enemies. Once used, this property can’t be used again until the next dawn.'),
    ('Nobody Left Behind', 'When an ally within 60 feet drops to 0 Hit Points, you can take a Reaction to have them drop to 1 Hit Point instead. You can use this property three times, and you regain all uses at dawn.'),
    ('The Price', 'If you run from a battle while an ally is still fighting, the legion takes you. You vanish into the mist and can be brought back only by someone who wins that battle.'),
    destroy='Lead the legion home. The road has been forgotten, but the soldiers know the marching song, and the directions are in the third verse.')

art('The Mirror of the Other Side', W,
    'A tall silver mirror in a frame of carved hands. Your reflection is always a little late.',
    ('Step Through', 'As a Magic action, you can step into the mirror and out of any other mirror within 1 mile that is big enough to fit you.'),
    ('Bring Them Out', 'As a Magic action, you call your reflection out of the glass for 10 minutes. It has your statistics and half your Hit Points, acts right after you, obeys you, and can’t cast spells above level 5. Once used, this property can’t be used again until the next dawn.'),
    ('Put Them In', 'A creature within 30 feet that can see itself in the mirror must succeed on a DC 19 Charisma saving throw or be trapped inside. The mirror holds up to three creatures, which don’t age, eat or sleep. You can let one out as a Magic action. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'Your reflection remembers everything. Each time you call it out, roll 1d20. On a 1, it won’t go back in and wants you to take its place.'),
    destroy='Breaking it frees everyone inside and every reflection it ever made. It can be broken only from within.')

art('The Seed of the Next World', W,
    'An acorn made of night sky. When this world ends, the next one will grow from it.',
    ('Full of Promise', 'You have a +3 bonus to all saving throws, and you regain 10 Hit Points at the start of each of your turns if you have at least 1 Hit Point.'),
    ('Small Beginnings', 'The seed has 12 charges and regains 2d4 + 4 charges at dawn. You can cast these spells from it (save DC 19): _Create Food and Water_ (1 charge), _Awaken_ (5 charges), _Control Weather_ (8 charges) or _Mass Heal_ (9 charges).'),
    ('Let There Be', 'Once, ever, you can plant the seed in a place that has been destroyed. Over one night, everything within 10 miles becomes alive, whole and green again, and those who died there in the last year return. The seed is then used up.'),
    ('The Price', 'Every power that wants this world to end, or to last for ever, wants the seed. They know when you use it, and roughly where.'),
    destroy='Planting it is the only way. Anyone who burns, breaks or eats it finds it whole in their pocket the next morning.')

art('The Needle That Mends Worlds', W,
    'A bone needle with no thread. Look closely at the night sky and you can see where it has been used.',
    ('Stitch in Time', 'You can cast _Mending_ at will. As a Bonus Action, you can sew up a creature you touch, which regains 4d8 + 5 Hit Points. You can use this Bonus Action five times, and you regain all uses at dawn.'),
    ('Sew It Shut', 'As a Magic action, you stitch closed one portal, rift or magical opening within 60 feet. Nothing less than a _Wish_ can open it again.'),
    ('Sew It Together', 'As a Magic action, you stitch two creatures within 60 feet to each other for 1 minute. Each unwilling one can make a DC 18 Dexterity saving throw to avoid it. While stitched, neither can move more than 10 feet from the other, and any damage one takes is also taken by the other. Once used, this property can’t be used again until the next dawn.'),
    ('The Price', 'The thread is you. Each time you use Sew It Shut or Sew It Together, your Hit Point maximum drops by 5 until you finish three Long Rests in a row without using the needle.'),
    destroy='Use the needle to unpick the very first stitch, which holds the sky to the ground. Most people agree that this would be a mistake.')

out = pathlib.Path(__file__).resolve().parent.parent / 'public/srd/artifacts.json'
A.sort(key=lambda a: a['name'].replace('The ', ''))
out.write_text(json.dumps(A, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print(len(A), 'artifacts,', out.stat().st_size, 'bytes')
