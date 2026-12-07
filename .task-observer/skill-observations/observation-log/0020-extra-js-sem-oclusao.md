---
id: 20
title: "Set pieces drawn by extra.js never count as blockers in the check, so a column covering the hero still passed as seen"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/projetos/LEIA_O_PLANO.md]
siblings_checked: "none — no family registry in this workspace (skill-families.md absent)"
area: "LEIA_O_PLANO.md, section extra.js; cenas/video.js visibility test (medir)"
date: 2026-12-07
session_context: "Short video on how an airplane is built: a whole factory hall, cranes, carts and a paint arch drawn in extra.js, 50 chained camera shots in 9:16"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n 'solidos' estudio/espaco/cenas/video.js -> 341, 348, 354 (blockers are only meshes with userData.ocl); run: grep -n -i 'ocl' estudio/espaco/cenas/video.js -> 148, 165 (set only on the kit's own objects); run: grep -n -i -c 'ocl' estudio/espaco/projetos/LEIA_O_PLANO.md -> 0"
next_actor: review
use_evidence:
escalated:
---

**Issue:** In the first contact sheet (42 frames from `quadros`), the near-side hall columns stood between the camera and the airplane in about a third of the frames, and parked equipment (a wing cart, a second crane) filled the foreground in others. The `quadros` line still printed "aviao visto" for every one of them. The visibility test in `cenas/video.js` (`medir`, line 348) only casts against meshes flagged `userData.ocl`, which the kit sets on its own objects (lines 148 and 165); nothing drawn by `extra.js` is ever a blocker unless the author flags it, and the extra.js section of `LEIA_O_PLANO.md` never mentions `userData.ocl`. The problem was found only by eye, from a contact sheet.

**Suggested improvement:** In the extra.js section of `LEIA_O_PLANO.md`, add: (1) set `userData.ocl = true` on large opaque set pieces (walls, columns, gantries) so the check can see them hide the hero — but not on a body the author cuts open in a shader, because the raycaster does not see shader discards and would report the inside as hidden; (2) build big sets as a cutaway: leave out the near-side structure (columns, the near leg of a gantry) and keep equipment out of frame until its beat; (3) before tuning any single shot, render 30–40 `quadros` across the whole video and look at them as one contact sheet, which found every blocker in one pass here (42 frames in about 30 s).

**Principle:** A check that reports "visible" must know what can hide the subject; when it only knows some of the occluders, say so where authors read, or its "seen" is a false pass.
