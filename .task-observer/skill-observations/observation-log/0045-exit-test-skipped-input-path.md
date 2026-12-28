---
id: 45
title: "Exit tests called the game's leave function directly, so a character that stayed invisible after a real key press shipped"
status: open
type: open-source
skill: [game-universe-studio]
proposes_skill: []
target_file: []
siblings_checked: "game skills: level-design, platformer, game-ai — none covers how a scripted test drives the game; assumed, only game-universe-studio read (SKILL.md, no line about input or tests)"
area: "test hook and scripted checks of a browser game"
date: 2026-12-28
session_context: "open-world browser game, user reported that the character does not show up after leaving some vehicles"
parked_until:
resolved:
resolution:
reference:
commands_verified: "grep -n -i 'input path|real key|playtest|test' SKILL.md — no hit; the new exit test run on the old code — 24 failures on 12 of 19 vehicles, on the fixed code — 0"
next_actor:
use_evidence:
escalated:
---

**Issue:** The vehicle test entered and left all vehicles, but it called the leave function directly. The bug was in the per-frame handler that runs the leave function on a key press and then goes on with the driver code, which hid the character again. The test passed, the game was published, and the user found the defect. A test that sends the same key through the frame step fails on 12 of 19 vehicles.

**Suggested improvement:** Add a "scripted checks" section: the test hook of the game exposes a step function that takes input values, and every check of a player action goes through it. Direct calls to game functions are for set-up only. After the action, check what the player sees (visible, position, pose), not only the internal state. For a list of similar objects, run the check over the whole list.

**Principle:** A test that skips the input path proves that a function works, not that the player can do the action; drive the last step the same way the player does and check the visible result.
