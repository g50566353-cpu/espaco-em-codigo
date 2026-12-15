---
id: 19
title: "The platformer feel core refreshes coyote time only while vertical speed is not upward, which also blocks the ground jump while walking up a slope or riding a rising platform"
status: open
type: open-source
skill: [platformer]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-families.md absent); godot-2d-movement (SKILL.md:29), phaser-arcade-physics (SKILL.md:26) and input-systems (SKILL.md:26) hand coyote time to platformer, so the guard lives only here"
area: "SKILL.md Pattern 1 (lines 91-92) and the Gotchas line on a double jump inside the coyote window (lines 136-137); references/feel-tuning.md wall-jump resolver (lines 194-195)"
date: 2026-12-07
session_context: "Writing a Unity 2D double jump with 0.1 s coyote time and variable height for a user, routed by the router to unity-physics and platformer; the user interrupted before the script was delivered"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i -E 'slope|rampa|rising|velocity.y >= 0|last_ground_tick|refresh' on platformer SKILL.md and references -> the guard is at SKILL.md:91-92 and 136-137, the only slope mention is SKILL.md:121 (a pointer to godot-2d-movement for the body API), feel-tuning.md:194-195 refreshes on on_floor with no guard; NOT RUN: an engine reproduction (no Unity editor in the container, and the task was interrupted)"
next_actor: review
use_evidence:
  - 2026-12-15 used — prompted a jump test while walking up a 0.47 dune face; this game's own controller jumped normally, so no evidence for or against the skill text
escalated:
---

**Issue:** Pattern 1 refreshes the coyote stamp with `if on_floor and velocity.y >= 0` (y points down, so: only while not moving up), and the Gotchas line repeats "refresh coyote only when `velocity.y >= 0`". The guard exists so that the first tick after a jump, while the body still reads as grounded, does not hand back the coyote window or the air jumps. But a grounded body also moves up without any jump: walking up a slope (a Unity dynamic Rigidbody2D's velocity follows the slope; Godot's `move_and_slide` slides the velocity along the floor) and standing on a platform that rises. In both cases the stamp stops refreshing, so after COYOTE_TICKS the ground jump is refused and the press falls through to the air jump or is lost. The feel core never mentions slopes (its only slope line points to `godot-2d-movement` for the body API), and the skill's own wall-jump resolver in feel-tuning.md refreshes on `on_floor` alone, so the two patterns disagree. Found while designing a Unity script: Unity's contact state lags one physics step (`Rigidbody2D.IsTouching` reads contacts computed at the start of the step), so some guard is needed there, but the velocity form of it breaks uphill jumps.

**Suggested improvement:** Replace the velocity guard with a jump-phase guard: set a `rising_from_jump` flag when a jump fires and clear it when vertical speed stops pointing up (apex or ceiling); refresh the coyote stamp and the air jumps only when `on_floor and not rising_from_jump`. Change the Gotchas line with it, align the wall-jump resolver, and add two edge cases to step 6's scripted tests: walk up a slope for longer than the coyote window, then press; press while riding a rising platform.

**Principle:** A guard against a transient state (the first tick after a jump) should test that state directly, not a physical quantity the state usually shows; otherwise every other situation that shows the same quantity (a slope, a moving platform) inherits the guard's refusal.
