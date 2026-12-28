---
id: 42
title: "The mixer aims at -14 LUFS but delivered -16, printed the miss, and nothing flagged it"
status: open
type: internal
skill: [video-espaco]
proposes_skill: []
target_file: ["estudio/espaco/ferramentas/mixar.mjs"]
siblings_checked: "none"
area: "final mix and delivery gate"
date: 2026-12-28
session_context: "One minute vertical video with a new narrator voice, rendered in parallel pieces"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/e_se_imortal"
commands_verified: "ffmpeg ebur128 on the mixed file read -16.0 LUFS; after volume 2.3 dB and alimiter 0.82 at 176.4 kHz it read -14.7 LUFS with peak -1.6 dBFS"
next_actor: review
use_evidence:
escalated:
---

**Issue:** `mixar.mjs` normalizes with a single pass of loudnorm (I=-14, TP=-1.5). With a peaky voice the true-peak ceiling stops the gain, so the final file came out at -16.0 LUFS. The tool printed the number next to "mixado" and returned success, and the check report said zero alerts. The gap was only seen because the loudness was measured again by hand. The fix was a gain of 2.3 dB into a limiter, with the video stream copied.

**Suggested improvement:** In `mixar.mjs`, limit the peaks before the loudness step (or run loudnorm in two passes), measure the result, and fail or raise an alert when it is more than 1 LU away from -14.

**Principle:** A tool that sets a target must compare its own result with that target; printing a missed number beside a success message is not a check.
