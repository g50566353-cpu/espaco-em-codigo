---
id: 62
title: "On-screen labels ran past the edge of the frame in 31 places of a long video while the check listed hundreds of hero warnings and none about labels"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "no family registry — game-ui-ux covers safe areas for a game interface, assumed; excluded because these labels live in the 3D scene"
area: "Enquadramento; the check of the draft; labels drawn by extra.js"
date: 2027-01-01
session_context: "Long horizontal explainer video with about forty labels that are sprites in the 3D scene"
parked_until:
resolved:
resolution:
reference: estudio/espaco/projetos/superpoderes_testados/conferir_placas.mjs
commands_verified: "`node conferir_placas.mjs superpoderes_testados --passo 0.25` -> 31 labels touching or past an edge before the fix; with `--passo 0.5` after it -> 2, both low on the screen on purpose"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Labels were placed above their object in scene units. When the camera came closer or the framing was shifted, they slid out through the top. The check measures the registered objects and never the labels. A few cropped ones were noticed in a contact sheet with one frame every two seconds; a probe that projects every label found 31. Moving them one by one would have broken again with the next camera change. One clamp after the scene is drawn, which pushes any label back inside the frame, fixed all of them. Its first version ignored the lens shift used for composition and left them touching the edge, and only the second run of the probe showed it.

**Suggested improvement:** In the extra.js guidance, give labels one helper that keeps them inside the frame, and have the check project them like any registered object.

**Principle:** Text anchored to a moving 3D object needs a rule in screen space; enforce it once where everything is drawn, and re-measure after the fix.
