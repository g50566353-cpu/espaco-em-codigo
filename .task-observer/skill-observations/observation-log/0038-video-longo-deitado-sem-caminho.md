---
id: 38
title: "The skill has no path for a long horizontal video: size, length limit, rendering and caption contrast all assume a vertical short"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent) and no other installed skill renders with this engine"
area: "delivery format, script length rule, draft and final commands"
date: 2026-12-27
session_context: "Making a five-minute horizontal explainer with the engine built for vertical shorts"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/ferramentas/render_pedacos.mjs"
commands_verified: "`grep -n '1080×1920' .claude/skills/video-espaco/SKILL.md` gives lines 58 and 142, `grep -n 'Passou de 60' .claude/skills/video-espaco/SKILL.md` gives line 93"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The user asked for a horizontal video of five to eight minutes. The skill fixes 1080×1920 (lines 58 and 142) and 15 to 60 seconds (line 93). The engine needed a landscape option in three files, and a new tool that renders in independent segments, because one process would take about half an hour for a draft. White captions over light floors and pavements were hard to read in landscape; the check said so in 104 warnings, and only a crop at full size made the problem plain.

**Suggested improvement:** Add a section for long horizontal videos: `"formato": "deitado"` in the plan, `render_pedacos.mjs` for draft and final, one voice file per block of chapters, chapters as separate files under the project, caption with a dark outline, and the 60-second rule limited to shorts. When one warning type passes about 50, look at one full-size crop before calling the draft clean.

**Principle:** A warning repeated a hundred times is one design defect, not a hundred minor notes; group warnings by type and judge the largest group on a full-size image.
