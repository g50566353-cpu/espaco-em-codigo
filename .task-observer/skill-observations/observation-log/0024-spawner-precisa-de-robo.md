---
id: 24
title: "Seed-sweep validation covers grids only: a runtime obstacle spawner needs a physics-faithful bot, and its verdict must wait until the threat has passed"
status: open
type: open-source
skill: [procedural-gen]
proposes_skill: []
target_file: []
siblings_checked: "no registry; subject scan (generated-content validation and reach) — procedural-gen primary; level-design excluded (its Reachability check is for designed rooms with key gating, level-design/SKILL.md 142-189); platformer excluded (owns jump reach, step 5 sizes designed levels to it, cited as the source of the spawner's minimum gap); roguelike excluded (run structure, relies on procedural-gen's sweep, assumed)"
area: "Validating generated content (seed sweep)"
date: 2026-12-08
session_context: "T-Rex Run Brasil, an endless runner in a single HTML canvas file; checking that every spawned obstacle sequence can be survived"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i -E 'bot|solver|solvab|passable|completable|reachab|beatable|playtest' on procedural-gen, platformer and level-design SKILL.md -> procedural-gen 22 and 130 (grid reachability inside the seed sweep), level-design 142-189 (designed-room reachability), nothing on a runtime spawner or a bot"
next_actor:
use_evidence:
escalated:
---

**Issue:** An endless runner spawns obstacles at runtime from a seeded generator, with unlock steps by score (pairs, triples, birds at three heights, back-to-back combos) and a minimum gap derived from the jump airtime. procedural-gen's validation (SKILL.md line 22 and the seed sweep around lines 120-145) checks grids with a flood fill; nothing covers content that exists only in time, where "reachable" means "some input sequence survives it". What worked was a bot in the page that replays the game's own physics (rise and fall gravity, the variable-height cut, fast-fall, the hitboxes, the bird bob taken as plus or minus one pixel) and plans every tick at the latest safe moment: 36 runs to 3000 points on four screen sizes found no sequence without a way through. The generalisable part is two bugs in the first versions of the bot. (1) It called a jump safe when nothing was hit before landing, so it accepted jumps that landed in front of the obstacle, and died at score 30. (2) With the threat still far away, "jump now" and "wait one tick, then jump" both landed early, so it reported "no way out" and jumped uselessly; waiting is right whenever any later start passes, so the start delay has to be searched.

**Suggested improvement:** In procedural-gen, next to "Validating generated content", add a short paragraph for generators whose content arrives in time (runners, wave spawners, rhythm charts): run the seed sweep through a bot that uses the game's own step function or a faithful copy of it; record every tick where no action passes; judge each candidate action until the obstacle it answers has passed, never at the action's own end; search the start delay instead of comparing only now against one tick later. Point to `platformer` for the reach numbers the spawner's minimum gap should come from.

**Principle:** When generated content only means something through time and input, reachability is "some input sequence survives it"; the check is a planner over the real rules, and its verdict on an action is taken once the threat is behind, not when the action ends.
