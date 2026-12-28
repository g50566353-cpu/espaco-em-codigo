---
id: 46
title: "A flicker check reported zero because its time window was shorter than the new step of the light, so the light never moved during the measurement"
status: open
type: open-source
skill: [threejs-materials-lighting]
proposes_skill: []
target_file: []
siblings_checked: "three.js skills: threejs-scene-setup, threejs-gltf-loading — excluded, assumed: neither covers shadows"
area: "directional light shadows with a moving sun"
date: 2026-12-28
session_context: "open-world browser game with a day cycle, thin post shadow shimmered near the start point"
parked_until:
resolved:
resolution:
reference:
commands_verified: "per-frame comparison over 4.5 s at 9h — light continuous with the grid at the world origin: 1130 reversing points; light moved once per second: 16 but 927 points jump in one frame; grid anchored near the player: 38 with the smallest jump"
next_actor:
use_evidence:
escalated:
---

**Issue:** A thin shadow shimmered while the sun moved. The first fix moved the light once per second, and the check went from 491 points to 0. The check covered 0.4 s, so the light did not move once in the window and zero was guaranteed. A reviewer found it. Over several seconds that fix made all shadows jump once per second. The real cause was the texel snapping: the grid was anchored at the world origin, more than 100 m from the player, so each small turn of the light slid the grid over the ground.

**Suggested improvement:** Add to the shadow section: snap the shadow camera to texels relative to a point near the viewer (rounded to a few metres), not to the world origin, when the light direction changes over time. Check shimmer over several steps of whatever moves, and record both the points that go back and forth and the largest change between two frames.

**Principle:** Before trusting a zero, confirm that the thing under test changed inside the measurement window; and a check for one kind of defect needs a second number that catches the defect the fix can trade it for.
