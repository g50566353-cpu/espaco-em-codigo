---
id: 33
title: "The character pack loader's height option makes animated people nearly twice as tall as asked, and nothing in the workflow compares them with the mascot"
status: open
type: internal
skill: [video-espaco]
proposes_skill: []
target_file: ["estudio/espaco/projetos/vila_coral_3d/vila.js"]
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent) and no other installed skill loads this model pack"
area: "extra.js guidance, use of the fixed character pack"
date: 2026-12-22
session_context: "Building a short 3D explainer video with several characters from the fixed pack beside the channel mascot"
parked_until:
resolved:
resolution:
reference:
commands_verified: "frame at 44.2 s with the height option 1.75 -> the doctor stood far taller than the 1.76 m mascot; same frame with scale = height / 6.5 -> same height as the mascot. The cause inside the loader is NOT RUN: a bounding box that ignores the pose of skinned meshes is the likely reason, unproven"
next_actor: review
use_evidence:
escalated:
---

**Issue:** People from the pack were loaded with the loader's `altura` option (1.75 for an adult). In the frame they came out close to twice the mascot's height, covered the hero prop and dominated the background. Loading them with an explicit scale (wanted height divided by the pack's 6.5 units per person) fixed every one. The previous video used the same option for two characters, so it may have the same error.

**Suggested improvement:** Fix the height option in the loader for models that have a skeleton (measure the posed mesh, or use the pack's fixed 6.5 units for people). Until then, the extra.js guidance says to load people with `escala: altura / 6.5` and to check one frame with the character next to the mascot.

**Principle:** A size option is only trusted after one frame shows the object beside something of known size; a helper that measures the wrong box fails silently, because the result still looks like a valid scene.
