---
id: 38
title: "Scene events timed as a fixed offset after a phrase start broke when the paid voice replaced the guide voice"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "video family: video-director, video-conform, video-animatic, video-beat-board — excluded (assumed: none of them writes extra.js timings)"
area: "extra.js timing and the switch from guide voice to final voice"
date: 2026-12-24
session_context: "Christmas origin video, rebuilding timings with the final voice"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/origem_natal/extra.js"
commands_verified: "npm run video -- quadros origem_natal --t 1.92,2.96: run, tree and Santa reported as not seen; same command at 1.95 and 3.05 after the fix: run, both visible"
next_actor:
use_evidence:
escalated:
---

**Issue:** Props that vanish when named were timed as phrase start plus 0.45 s, tuned on the guide voice. The final voice has a different rhythm, so the tree and Santa vanished before their own word was spoken. The frame check reported them as not seen.

**Suggested improvement:** In the extra.js section, say that an event tied to a word is anchored to that word or to the start of the next phrase, never to a phrase start plus a constant. Add a step after the final voice arrives: render one frame at 75% of every phrase and read the not-seen lines before the draft.

**Principle:** A timing tuned on a placeholder track survives the real track only when it is anchored to the event it depends on; a constant offset silently encodes the placeholder's rhythm.
