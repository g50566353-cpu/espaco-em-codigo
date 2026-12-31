---
id: 55
title: "A script fitted into the requested length by speeding up the voice and removing every pause came out at 3.8 words per second, and the user asked for a slower version after delivery"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "no family registry — checked, instance-specific to the narration step, no propagation"
area: "script length, final voice pacing"
date: 2026-12-31
session_context: "short vertical video with a fixed length, fast pace and no pauses in the brief, and a dense factual script"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor:
use_evidence:
escalated:
---

**Issue:** The brief asked for 45 to 50 seconds, a fast pace and no pauses, with about 178 words of facts. The natural take was 61 seconds. It was sped up by 10 percent and every silence was cut to 0.06 s, which gave 3.8 words per second. Every check passed, because none looks at speech rate. The user then said the video was too fast to understand. The slower version (3.0 words per second, breaths up to 0.26 s) needed a new timing pass and a second full render.

**Suggested improvement:** In the script gate, count words and divide by the requested length. Above about 3.2 words per second, cut facts before generating the voice, or tell the user the length the script needs. Print the words per second when the final voice is assembled and warn above that limit. Express event times relative to words, never in absolute seconds, so a pace change needs no manual retiming.

**Principle:** A length target and a content list can contradict each other. Measure speech rate before recording and resolve the conflict by cutting content or renegotiating length, not by compressing the voice.
