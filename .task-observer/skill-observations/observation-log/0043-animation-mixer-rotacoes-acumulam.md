---
id: 43
title: "Extra bone rotations added after the mixer update accumulate, because AnimationMixer only writes a bone when its animated value changes"
status: open
type: open-source
skill: [threejs-gltf-loading]
proposes_skill: []
target_file: []
siblings_checked: "threejs: threejs-scene-setup, threejs-materials-lighting excluded — assumed, neither covers animation"
area: "Patterns 2 and 3, Gotchas (procedural motion on top of clips)"
date: 2026-12-28
session_context: "open world browser game with animated character models"
parked_until:
resolved:
resolution:
reference:
commands_verified: "grep -n for accumulat, premultiply, bone in SKILL.md and references - run in this session before writing"
next_actor:
use_evidence:
escalated:
---

**Issue:** Breathing and arm motion were multiplied into bone quaternions after `mixer.update`. While a clip held a constant pose, the mixer did not rewrite those bones, so the extra rotation added up every frame and heads and arms drifted.

**Suggested improvement:** Add a gotcha: save the bone quaternions right after `mixer.update`, restore them before the next update, then apply procedural rotation on the copy.

**Principle:** Treat an animation system's output as written only when it changes. A layer on top must restore the base pose each frame before adding to it.
