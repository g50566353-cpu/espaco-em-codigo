---
id: 44
title: "Riders were seated by guessed offsets, so they sank into boats, bikes and animals, and every gameplay test still passed"
status: open
type: open-source
skill: [threejs-gltf-loading]
proposes_skill: []
target_file: []
siblings_checked: "threejs: threejs-scene-setup, threejs-materials-lighting excluded — assumed, neither covers placing one model on another"
area: "Verify section (attaching one model to another)"
date: 2026-12-28
session_context: "open world browser game with vehicles, boats and mounts"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor:
use_evidence:
escalated:
---

**Issue:** Seat positions were typed by hand. Close side photos, taken only after an independent review asked for them, showed a pilot buried in a boat hull with only the hair visible, a sailor inside a cabin wall and legs hidden inside a horse. The mission bot and overlap tests passed, because none compared rider and vehicle.

**Suggested improvement:** Add a recipe: raycast down on the vehicle to read seat and deck heights, measure the lowest point of the seated pose, derive the offset from both, then photograph every rider and vehicle pair from the side and from behind.

**Principle:** When one model rests on another, derive the contact from measurements of both and look at every pair up close. Tests of behaviour do not see bad contact.
