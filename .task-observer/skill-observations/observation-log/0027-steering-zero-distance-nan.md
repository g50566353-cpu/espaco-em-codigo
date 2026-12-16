---
id: 27
title: "Steering divides by the distance to the player with no zero guard, so an enemy directly under the player turned NaN and could never be stomped"
status: open
type: open-source
skill: [game-ai]
proposes_skill: []
target_file: []
siblings_checked: "no skill-families.md registry exists; game-ai alone owns steering and perception (platformer owns jump feel, not enemy movement) — no propagation"
area: "Gotchas → Steering"
date: 2026-12-16
session_context: "Testing a new level of a three.js platformer: a coati enemy that steals coins could not be stomped by a test bot"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i 'zero|normaliz|NaN' .claude/skills/game-ai/SKILL.md references/*.md — only the 'weighted sums cancel' gotcha (line 83) mentions zero; nothing on normalizing a zero-length vector"
next_actor:
use_evidence:
escalated:
---

**Issue:** Enemies computed a chase direction as `dx / d, dz / d` with `d = hypot(dx, dz)`. When the player stood exactly above an enemy (the stomp case), `d` was 0, the direction became NaN, the enemy's position became NaN for good and every later contact check failed. A bot reached distance 0.00 for 30 s without a stomp registering; only a direct probe (drop the player straight onto the enemy, print the distance each frame) showed the NaN. The same unguarded division sat in three other enemies written earlier.

**Suggested improvement:** In game-ai, Gotchas → Steering, add: "Normalizing a zero-length vector gives NaN in most languages (or a zero vector in some engines). Guard it once at the source, in the perception helper that returns the distance (for example `d || 1e-6`), not at each call site; and in the Verify list, add one case that puts the target exactly on top of the agent."

**Principle:** The degenerate input of a geometric helper (zero distance, zero-length direction) is reached exactly in the interaction the game cares about most, so guard it where the value is produced and test that exact pose.
