---
id: 28
title: "Touch controls were checked for overlap by eye on one screen size, so the user found buttons on top of other buttons in the screenshots"
status: open
type: open-source
skill: [game-ui-ux]
proposes_skill: []
target_file: []
siblings_checked: "game UI family: game-ui-ux, game-universe-studio, godot-ui-control — game-ui-ux primary (its Check step 'Inspect them for clipped or overlapping elements', SKILL.md lines 50-52); game-universe-studio excluded (it validates a JSON manifest, not a rendered layout; SKILL.md 'What the validator checks'); godot-ui-control assumed (engine API skill, not read)"
area: "Check / verify step for HUD and on-screen controls"
date: 2026-12-18
session_context: "Adding mobile touch controls to a one-file Three.js browser game"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run — a Playwright script read getBoundingClientRect of every visible button and HUD block at 8 landscape sizes (568x320 to 1024x768) in combat and build states and found 63 overlaps; after the layout fix it found 0"
next_actor:
use_evidence:
  - 2026-12-23 used — adding short-lived messages to the overlap check found seven failing screen sizes on a new game
escalated:
---

**Issue:** After adding touch controls, I rendered one phone size (750x342), looked at the screenshots and judged the layout clean. The user saw buttons on top of other buttons in those screenshots. A geometric check then found 63 overlaps across 8 phone sizes: the kill feed under the right-hand buttons, the build-piece row on the build button, the health bar under the fire button at 568x320, and a weapon name drawn over its slot number. The skill's check step says to save screenshots at several resolutions and "inspect them for clipped or overlapping elements", which is done by eye and missed all of these.

**Suggested improvement:** In game-ui-ux, step "Check" (lines 50-52), replace the eye inspection with a computed check: for every visible control and HUD block, read its rectangle (DOM getBoundingClientRect, or Control.get_global_rect in Godot), test every pair for intersection with a small margin for touch targets, and also test against the screen edges. Run it at the smallest and largest supported sizes and in every HUD state (combat, build, menus, with transient elements such as feeds and toasts filled). Report the overlap count; screenshots stay only for what geometry cannot judge (contrast, legibility).

**Principle:** Overlap is a geometric fact, so measure it rather than look for it: an eye check of one screenshot misses collisions that appear only at other sizes, in other states or when transient elements are on screen.
