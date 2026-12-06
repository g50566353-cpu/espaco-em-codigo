---
id: 7
title: "Blown hood glare was tuned by guesswork for three rounds; switching one light off at a time found the low rim light in two renders"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [.claude/skills/video-espaco/references/licoes.md]
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); the other installed video-* skills (video-animatic, video-director, video-conform) do not light 3D scenes — assumed, not read"
area: "lighting a glossy hero object in extra.js; diagnosing render defects"
date: 2026-12-06
session_context: "como_carro (Como é feito um carro): the red car hood and the bare steel body showed a blown white patch at 4.2, 22, 44 and 56.6 s"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/como_carro/extra.js line 73 (the rim light) and IDEIAS.md, the Luz note under the table"
commands_verified: "run: npm run video -- quadros como_carro --t 4.2,22,44,56.6 --w 540 --h 960, once per variant (no environment map, no point light, no rim light, rim raised to 70 and to 50 units) -> the patch vanished only without the rim light or with the rim raised"
next_actor: review
use_evidence:
escalated:
---

**Issue:** A white blown patch on the hero car's hood and roof (red paint, metalness 0.28, roughness 0.22; bare steel, metalness 0.62, roughness 0.3) was "fixed" three times by hypothesis before a context compaction: the environment map's bright bands were weakened twice, `envMapIntensity` went from 1.35 to 1.0, and the point light over the car was moved. None of it changed the patch. In this session the same four frames were rendered once per variant with one source switched off (no environment map, then no point light, then no rim light), and only the rim light mattered: a DirectionalLight from behind at 25° elevation. With the camera at 5–16° in front, the nearly horizontal hood mirrors that light into the lens (half-vector about 10° off the normal; at grazing view the 1/(4·N·V) term and Fresnel blow the GGX tail out). Raising the rim to about 50° (`rim.position.set(30, 50, -30)`, intensity 0.8) removed the patch and kept a soft sheen on the steel. Two renders, once the ablation ran.

**Suggested improvement:** In `references/licoes.md` (or the lighting part of `references/efeitos.md`), two lines: (1) before tuning a visual defect, render the same 3–4 frames with one light or environment source switched off at a time, and change only the source that moves the defect; (2) with a glossy hero seen from a low camera, keep any back or rim light at least ~25° above the steepest camera elevation, or it mirrors in the horizontal panels.

**Principle:** A render defect with several candidate causes is found by switching the causes off one at a time on fixed frames, not by tuning the most likely suspect; each guess that changes nothing still costs a render and leaves the real cause in place.
