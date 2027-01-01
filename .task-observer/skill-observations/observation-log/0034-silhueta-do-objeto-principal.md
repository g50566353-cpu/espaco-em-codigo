---
id: 34
title: "A new hero prop is built and animated before anyone looks at its bare silhouette, so an unintended reading is found only in the first contact sheet"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent) and no other installed skill builds props for this studio"
area: "extra.js guidance, order of work before the plan"
date: 2026-12-22
session_context: "Modelling a giant prop in code as the main object of a short explainer video"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor: review
use_evidence:
escalated:
---

**Issue:** The main prop was a cartoon bone: a smooth vertical shaft with two spheres at each end. Every position in the scene (bites, scaffolds, vault, hammer contact, camera) was set around it before the first frame. That frame showed that the outline read as something crude, which a general audience would notice at once. The prop had to be remodelled as an anatomical bone and all those positions were moved.

Second case (2027-01-01): an airliner from the model pack was used as the hero of two chapters without being looked at alone. It had its wingspan along the wrong axis and little detail, and the user asked mid-render for a better plane. It was rebuilt in code and looked at alone, from the opening camera, before going back into the scenes.


**Suggested improvement:** In the extra.js guidance, before writing the timeline: render the new hero prop alone, once, from the opening camera, and ask what a stranger would call it from the outline only. Prefer the real shape of the thing over the cartoon shorthand when the shorthand is a shaft with round ends.

**Principle:** The outline of the main object is read before its colour, texture or caption; check it alone and first, because everything placed around it is lost if the shape has to change.
