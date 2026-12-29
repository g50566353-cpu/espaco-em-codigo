---
id: 47
title: "The mixer played every sound effect about 2.5 s early on the installed ffmpeg, and no check compares effect times with the plan"
status: open
type: internal
skill: [video-espaco]
proposes_skill: []
target_file: ["estudio/espaco/ferramentas/mixar.mjs"]
siblings_checked: "none"
area: "Final render and mixing"
date: 2026-12-29
session_context: "Mixing the short about how a video game console is made"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`node estudio/espaco/ferramentas/mixar.mjs como_feito_videogame --video saida/final_mudo.mp4 --saida saida/final.mp4` run after the change; 55 Hz onsets then appeared at 18.65, 33.3, 38.75 and 48.85 s, against planned 18.81, 33.43, 38.89 and 49.01 s"
next_actor: review
use_evidence:
escalated:
---

**Issue:** With ffmpeg 6.1.1, the effects bus lost the silence before its first effect, so all effects moved earlier by that first effect's time (2.51 s in this video). Loud low hits landed in unrelated pauses, up to 3 dB above the voice level. The mixer printed no warning. It was found only because the background in the pauses was measured before delivery. Earlier videos mixed with the same tool were not rechecked.

**Suggested improvement:** The fix is already in mixar.mjs (aresample with first_pts=0 on each effect). Add to the mixing step an automatic check that measures the onset of each effect against its planned time, and the level of each pause against the voice, and fails when either is off.

**Principle:** A tool that places events in time needs a check that measures where they landed in the output, because a shifted track still sounds plausible and passes loudness checks.
