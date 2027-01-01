---
id: 61
title: "A hammer swung at guessed offsets missed the nail it was meant to hit, every check passed, and the user reported it mid-render"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "no family registry — threejs-gltf-loading carries the same failure for riders in observation 0044 (assumed still open there), excluded because this one is about contact timing in a film scene"
area: "Cena e câmera, the rule 'O que bate tem de ser visto batendo'"
date: 2027-01-01
session_context: "Long horizontal explainer video with code-built props"
parked_until:
resolved:
resolution:
reference: estudio/espaco/projetos/superpoderes_testados/capitulos/b.js
commands_verified: none
next_actor: review
use_evidence:
escalated:
---

**Issue:** The hammer's pivot, tilt and height were typed in by eye. At the instant of the blow its face passed beside the nail head, and the stars of the impact were drawn at the nail, so the scene looked finished in a contact sheet. The overlap check only reports one thing inside another, so a miss gives zero pairs. The user saw it in the draft. The fix measured the face of the hammer from its own geometry, put the pivot at the height of the nail head and looked at every frame of the three blows.

**Suggested improvement:** Next to the rule that an impact must be seen, add how to prove it: compute the contact point from the geometry of both pieces at the instant of the event, print the distance between them, and look at the frames just before, on and after the contact. Two pieces that should touch and do not are a defect, like two that cross.

**Principle:** A check for unwanted overlap says nothing about a wanted contact that never happens; measure the distance at the instant of contact.
