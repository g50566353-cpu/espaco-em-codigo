---
id: 36
title: "Reinforcements spawned around the hidden player's true position, so hiding worked in most runs and failed for a reason no perception check could see"
status: open
type: open-source
skill: [game-ai]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); ai-behavior-trees-utility-ai excluded (assumed), it owns decision runtimes, not spawning or perception"
area: "Gotchas, Perception (the omniscient AI entry, SKILL.md line 78)"
date: 2026-12-23
session_context: "Costa Neon 2, officers on foot in an open-world browser game, final test round at 40 and 144 Hz"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`grep -n -i 'spawn|reinforce|omniscient' game-ai/SKILL.md` run, one hit at line 78 about the live position, nothing about spawners"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The pursuit code already followed the rule: officers used only the last known position after losing sight. Hiding still failed in about one case in four. A trace of who saw the player showed that the finder was always a car created after the player hid, because the spawner picks points around the real position. The test asked for three of four hiding places, so it passed at 60 Hz and failed only when repeated at other frame rates.

**Suggested improvement:** Extend the omniscient AI gotcha: spawners, patrol recruiting and difficulty directors also read the player's position. While the player is hidden, spawn around the last known position or not at all. In the verify step, ask for a log of which agent found the player and when it was created.

**Principle:** Limiting what an agent knows is not enough when the system that places agents still knows everything; audit every reader of the player's position, not only the sensor.
