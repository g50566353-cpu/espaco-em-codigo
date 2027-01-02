---
id: 65
title: "A scene script compared word times with a one millisecond tolerance the camera does not have, so one cut showed the new set through the old camera for a single frame"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "assumed: video-espaco has no family listed in the registry; no sibling drives an engine camera and a scene script from one timeline"
area: "extra.js, set changes at a plan cut; flicker check"
date: 2027-01-02
session_context: "rendering a 47 second vertical short with one set per camera plan"
parked_until:
resolved:
resolution:
reference:
commands_verified: "an A-B-A frame difference over the rendered chunks listed frame 185 first in its chunk; after the tolerance was removed the chunk was rendered again and checked"
next_actor:
use_evidence:
escalated:
---

**Issue:** The set switch used `t >= T(a) - 0.001` and the engine switches the camera at `t >= T(a)`. A word at 7.709 s and a frame at 7.7083 s fell inside the millisecond, so the set changed one frame before the camera. The draft runs at 12 frames a second and did not hold that frame, piscar.mjs and atravessar.mjs reported zero, and only a frame-by-frame comparison of the final render showed it. The same tolerance was copied from earlier projects.

**Suggested improvement:** In the extra.js guidance, switch sets with the exact comparison that the engine uses for plans, or expose the current plan id to the scene. Add to gate 5 a pass over the final file that lists frames that differ from both neighbours while the neighbours agree, and check the frames around each cut.

**Principle:** When two parts of a system change state at the same instant, they must read one shared condition. Two copies of the condition with different tolerances agree in almost every test and disagree for one frame in production.
