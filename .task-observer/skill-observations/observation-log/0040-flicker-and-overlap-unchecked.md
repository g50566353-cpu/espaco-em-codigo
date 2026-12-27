---
id: 40
title: "The user reported flickering surfaces and objects passing through each other as recurring defects, and no check in the workflow looks for either"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); threejs-scene-setup (SKILL.md, Patterns 2 and Gotchas) sets a near plane but has no depth-precision or overlap check, assumed out of scope because it covers bootstrapping"
area: "draft gate and check (CONFERENCIA.md), extra.js scenes"
date: 2026-12-27
session_context: "User watched a draft of a seven-minute explainer and sent a screen recording with the complaint"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/LEIA_O_PLANO.md, section Nada pisca e nada atravessa"
commands_verified: "`node estudio/espaco/ferramentas/piscar.mjs energia_solar_casa --passo 1` went from 15 of 15 sampled instants flagged (up to 55135 pixels) to 1 of 419 (64 pixels); `node estudio/espaco/ferramentas/atravessar.mjs energia_solar_casa --passo 1` went from 260 moving and 90 still pairs to intended joints only"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The user said that flickering and objects entering other objects are mistakes that keep coming back. The draft had passed the check with one alert. The engine fixed the camera near plane at 1 cm with a far plane of 3000, so distant neighbouring faces fought for depth. Dozens of props crossed each other (a panel inside a furnace, a cable through the eaves, a ball inside a slope, rain inside the room), and contact sheets at small size had hidden it.

**Suggested improvement:** Make both tools mandatory in gate 3 of the skill, next to zero alerts, and ideally call them from the draft command so a draft cannot be shown without them. The engine now scales the near plane with the camera distance. Two blind spots stay manual: instanced meshes, and things that only overlap on screen.

**Principle:** A complaint that repeats names a missing measurement. Turn each visual defect a person reports into a detector that runs on every frame sample, prove that it fires on the defective version, and only then fix the scene.
