---
id: 57
title: "Two requested shops shipped inside look-alike buildings, so the user reported them as not added although every check passed"
status: open
type: open-source
skill: [level-design]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); game-ui-ux read (SKILL.md) and excluded, it covers screens and HUD, not places in the world; game-universe-studio excluded (assumed), it plans assets, not layout"
area: "Check it, step 4 (playtest by proxy), and Gotchas, Guidance by wall"
date: 2026-12-31
session_context: "Adding a car shop and a house shop to an open-world browser game, then answering the user's report that they were missing"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`grep -n -i 'landmark|sightline|facade|storefront' level-design/SKILL.md` returned lines 45 and 215 only, both about guiding the player's route, none about a place being recognisable for what it is"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The user asked for shops that sell cars and houses. They were built, stocked and tested (enter, buy, leave), but they reused two ordinary buildings of the city, with only a small sign. The user played the delivered version and wrote that the shops had not been added. The checks proved that the feature worked once the player was at the door, and none asked whether a player who does not know the address would find it or recognise it. The fix was a building of its own for each shop, placed at the end of a street, with the goods visible outside, a map mark and a guide to the door.

**Suggested improvement:** In "Check it", add a findability check for every place the user asked for by name: (1) from the start point, list what tells the player it exists (a line of sight, a map mark, a character or a guide); (2) take one picture from the street at 40 to 60 m without the sign readable and ask what the building is; (3) if the answer is "another house", give it its own silhouette and put its goods outside. In "Gotchas", add: a requested place inside a reused building reads as a missing place.

**Principle:** A feature the player cannot find is reported as absent. Test a requested place from the player's starting point, without the address, and not only from its own door.
