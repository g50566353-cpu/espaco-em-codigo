---
id: 31
title: "A cutaway made by fading a big rock box to 20% opacity at run time still rendered as solid rock, so hidden anchors stayed invisible"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/projetos/LEIA_O_PLANO.md]
siblings_checked: "none — no family registry in this workspace (skill-families.md absent)"
area: "LEIA_O_PLANO.md, section extra.js (how to show the inside of an object)"
date: 2026-12-20
session_context: "Recreation of a glass-skywalk video: anchors drilled into a cliff had to show through the rock while the line says 'presa dentro da rocha'"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: console.warn in desenhar at t=14 -> kRochaVidro 1, mRocha.opacity 0.2, mRocha.transparent true (values set as intended); run: quadros --t 13.4,14,14.6 -> the rock still looked opaque and the bars inside were not visible; run: same frames after replacing the fade with a front slab that is hidden (fatia.visible = false) -> bars and concrete clearly visible"
next_actor: review
use_evidence:
escalated:
---

**Issue:** To show steel anchors inside a cliff, `extra.js` switched the cliff box's MeshStandardMaterial to `transparent = true`, `opacity = 0.2`, `depthWrite = false` during the line. Logged values confirmed the material state, but the rendered frames still showed solid rock and no anchors; making the anchors `depthTest = false` with a high `renderOrder` did not help either. Root cause not found (two hypotheses tested). What worked at once: split the box into the deep rock and a thin front slab, and hide the slab during the cutaway, so the anchors sit in front of an opaque rock face.

**Suggested improvement:** In the extra.js section, under how to show the inside of something: "Prefer a geometric cut (a front slab you hide or slide away) over fading a large solid to transparent; check the cutaway in a `quadros` frame before building on it."

**Principle:** For a cutaway in a renderer you do not fully control, remove geometry instead of relying on transparency, and verify it in a rendered frame the first time.
