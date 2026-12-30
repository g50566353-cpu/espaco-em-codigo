---
id: 50
title: "Marking an animated prop as one body hid 26 balls swelling into each other, so the overlap check passed with zero pairs"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/ferramentas/atravessar.mjs]
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); no other installed skill uses this overlap tool"
area: "overlap check (atravessar.mjs), userData.corpo exemption"
date: 2026-12-30
session_context: "Building a short 3D explainer about fireworks; a reviewer read the scene code before the final render"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/como_funcionam_fogos/pecas.js (criarCapsula) and commit 2f09c82"
commands_verified: "`node estudio/espaco/ferramentas/atravessar.mjs como_funcionam_fogos` returned 0 moving and 0 still pairs on the defective version; `grep -n -i corpo .claude/skills/video-espaco/SKILL.md` returned no line"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The balls inside the open shell sit about 0.18 apart with a diameter of 0.17, and a pulse scaled each one by 1.45, so neighbours ran into each other in a close-up. The overlap check reported zero because the whole shell carries `userData.corpo = true`, which exempts every pair inside it. The contact sheet had shown the swollen balls and they were not read as a defect. A reviewer found it from the spacing numbers.

**Suggested improvement:** Keep the exemption for fixed joints only. Inside one body, still compare parts whose scale or relative position changes over time, and print how many pairs the exemption skipped. In the skill, prefer a glow pulse over a size pulse for items that sit close together.

**Principle:** An exemption that silences expected contacts also silences new ones. A check should report how much it skipped, and an exemption should cover a fixed relation between two parts, not everything that shares a parent.
