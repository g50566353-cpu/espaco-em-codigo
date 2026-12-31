---
id: 56
title: "A saved position can sit inside a building added later, and the sweep test that found the case was changed to skip it"
status: open
type: open-source
skill: [save-systems]
proposes_skill: []
target_file: []
siblings_checked: "game skills: level-design, physics-tuning, game-universe-studio — excluded, none covers restoring a player from a save; assumed, only save-systems read (SKILL.md, workflow step 6 and pattern 3)"
area: "load defensively and versioned migration"
date: 2026-12-31
session_context: "open-world browser game whose map was enlarged after players already had saves"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`grep -n -i 'position|spawn|inside|geometry|migrat' .claude/skills/save-systems/SKILL.md` returned lines 20, 52, 60 and the migration lines; none checks a restored position against the current level"
next_actor:
use_evidence:
  - 2026-12-31 used — a search for saved spots with no way out found 10 inside new buildings, and the game now sends those saves to the start square
escalated:
---

**Issue:** The map gained buildings and terrain while players already had saves with a position. The load code checked only that the position was not under water. A sweep test placed the player at points all over the map and failed at one point inside a new building. The failure was read as unrealistic ("nobody starts there") and the test was changed to skip such points. A reviewer noticed that a saved position is exactly how a player starts there. The skill saves and restores the position (lines 52 and 60) and migrates data shape, but says nothing about a level that changed under the save.

**Suggested improvement:** In "Load defensively", add: after a level change, validate the restored position against the current collision (not inside a solid, on the ground, not on a roof) and fall back to a safe spawn. Test it by loading saves placed inside each new building. Position-based ids and list indexes in the save need the same look when the level data changes.

**Principle:** A save is data written for an older world, so check it against the world that loads it, not only against its own format. When a test finds a state that seems impossible, look for the path that reaches it before excluding it.
