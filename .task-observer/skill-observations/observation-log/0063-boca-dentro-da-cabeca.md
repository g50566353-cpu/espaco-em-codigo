---
id: 63
title: "The mascot's surprised, shocked and sad mouths sat inside the head, so its face had no mouth in those scenes of every video that uses the 3D character, and no check or review noticed"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "no family registry — threejs-gltf-loading covers loading models, assumed; excluded because the missing step is a face sheet in the film workflow"
area: "The mascot's expressions; the review of the draft"
date: 2027-01-01
session_context: "Making a thumbnail with a large face for a finished long video"
parked_until:
resolved:
resolution:
reference: estudio/espaco/projetos/mascote.js
commands_verified: "bounding boxes in the page -> front of the smile at z 2.08, front of the three other mouths at z 1.91 to 1.93, head surface at z 2.07"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The character file keeps its alternative mouths at another depth from the smile. Three of them were about 0.17 units behind the skin. Code asked for the expression, the flags said visible, and the face showed eyes and no mouth. Contact sheets with small faces were approved many times, in this video too, which had already been delivered. A thumbnail with a big face made it plain.

**Suggested improvement:** When a character is added or changed, render one sheet with every expression at large size and look at each. In the review of a draft, look at one full-size face for each expression the script uses.

**Principle:** A visible flag is not a visible object; each state of a character needs to be seen once, large, before the character is used.
