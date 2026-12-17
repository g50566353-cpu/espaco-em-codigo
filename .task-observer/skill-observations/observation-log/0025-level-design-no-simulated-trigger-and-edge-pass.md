---
id: 25
title: "level-design Check it has no simulated-player pass, so a trigger that never fired and a fall-through gap at the map edge passed the static checks"
status: open
type: open-source
skill: [level-design]
proposes_skill: []
target_file: []
siblings_checked: "no family registry in this workspace (skill-observations/skill-families.md absent); platformer excluded (assumed: it owns jump feel, not level verification); physics-tuning excluded (assumed: it owns solver feel, not authored volumes)"
area: "Check it section (steps 1-4) and Gotchas"
date: 2026-12-14
session_context: "Building a new open 3D level (carnaval) for a browser platformer, generated from a Python script into JSON"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run — grep -n -i 'trigger|boundary|edge of|gap|volume|simulat|bot' .claude/skills/level-design/SKILL.md: hits only at lines 33, 102-103 and 192 (jump gaps) and 66, 104 (Godot WorldBoundaryShape names); no step exercises trigger volumes or map edges"
next_actor:
use_evidence:
  - 2026-12-15 used — simulated-player pass on a second open level (dune climbs, slip-face slides, every lagoon exit, pipa glide, all four map edges, all 7 missions) found a real bug the static probe missed - a ledge climb out of water was cancelled by the deep-water check on its first frame
  - 2026-12-17 used — a reach estimate from the constants (swim feet plus ledge-grab reach) said a 0.7 m sandbank could not be climbed from deep water; the simulated swimmer did it with the jump out of the water, and a running jump from the far bank reached it too, so the secret was not boat-only until the bot proved the fix
  - 2026-12-17 used — the simulated-player pass on a new updraft mechanic found three faults no static check sees - a running player crossed the column before it lifted him, a player with no input bobbed in the exit column forever, and the top of one column overlapped the cliff rim so walking the rim threw the player back down
escalated:
---

**Issue:** A static placement probe (items inside solids, floating items, every mission flag has a source, spawn points on the floor) came back clean for a new level. Two real defects were still there and were found only when a scripted bot played the missions:

1. The timer mission's trigger volume started exactly at floor height (y 0). The engine's inside test is strict (`p.y > min.y`), so a player standing on the mat was never inside it and the timer never started. The goal volume on top of the tower had the same flush-bottom problem. The probe had reported the flag as "has a source" because a trigger with that flag existed.
2. The invisible boundary walls sat 0.5 m outside the floor's edge (walls centred at ±63 with 1 m thickness, floor to ±62). A player fleeing the boss ran into the strip and fell through the world. The same gap existed in two older levels that had passed every earlier check.

The skill's Check it section covers reachability (room graph), jump metrics, pacing and a human playtest request. Nothing in it asks for a simulated player to walk into every trigger and along every map edge.

**Suggested improvement:** Add a step to Check it, before the human playtest: drive a simulated player (the game's real controller at the fixed tick) into every authored trigger, timer start and goal volume, and assert that each one fires; then walk the player along every boundary of the playable floor and assert that it never falls below the floor. Add a Gotcha: a volume whose bottom is flush with the floor can fail a strict inside test, so start volumes below the floor; and boundary colliders must overlap the floor's edge, not stand beside it.

**Principle:** A static check proves an authored element exists, not that the player can set it off. Every trigger and every boundary needs one simulated player run, because the failures live in inequality edges and in the gap between two shapes that each look right on their own.
