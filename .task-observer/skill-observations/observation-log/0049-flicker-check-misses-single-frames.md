---
id: 49
title: "The flicker check samples about one instant per second, so lane lines lit for a single frame passed as zero flicker and a reviewer found them"
status: open
type: internal
skill: [video-espaco]
proposes_skill: []
target_file: ["estudio/espaco/ferramentas/piscar.mjs"]
siblings_checked: "none"
area: "Draft check, flicker detector"
date: 2026-12-29
session_context: "Making the short about how Bluetooth works"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`node estudio/espaco/ferramentas/piscar.mjs como_funciona_bluetooth` reported 0 of 56 instants; 12 consecutive frames of the final render tiled with ffmpeg showed full-width lines switching on and off frame by frame"
next_actor: review
use_evidence:
  - 2026-12-31 used — used on the New Year video, the single-frame scan pointed at beach stripes strobing under a fast camera move, but its times were halved on the 12 fps draft and a reviewer placed them
  - 2026-12-31 used — recurred on the pen video, highlights on the rippling ink jumped every frame while the flicker check reported zero, found by tiling consecutive frames of the final
escalated:
---

**Issue:** The scene lit the lane under each travelling ball. During a jump the ball crosses many lanes in about three frames, so full-width bright lines switched on and off frame by frame. The flicker detector reported zero, because it looks at about one instant per second and searches for overlapping surfaces. The same draft also showed the train of balls inside the occupied red band while the voice said it avoids it, and one frame per word was looked at without comparing the picture with the meaning of the word. Both were found by the external review after the final render, which had to be repeated.

**Suggested improvement:** Add a pass that renders runs of consecutive frames at the final frame rate and flags pixels that change strongly and return within three frames. Until then, tile 12 consecutive frames of every section with fast motion before the final render. In the one-frame-per-word review, write for each keyword what the picture has to prove, and check that.

**Principle:** A detector only sees defects longer than its sampling step; a defect that lives in single frames needs consecutive frames, and a zero from a sparse sampler is not evidence of absence.
