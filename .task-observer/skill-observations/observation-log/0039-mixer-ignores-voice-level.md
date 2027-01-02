---
id: 39
title: "The mixer keeps the music bed at a fixed level and never measures the voice, so a quieter narrator left the background only 5 dB under the speech in every pause"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent) and no other installed skill mixes audio with this engine"
area: "final voice and mixing (estudio/espaco/ferramentas/mixar.mjs)"
date: 2026-12-27
session_context: "Swapping the usual narrator for another voice in a seven-minute horizontal explainer"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/energia_solar_casa/voz_lotus/cortar.py"
commands_verified: "`ffmpeg -i <voice> -af ebur128 -f null -` gives -24 LUFS for the new voice and -17.6 to -19.4 for three lines of the usual one; pause level in the mix went from about -18 dB to a median of -25.8 dB after raising the voice"
next_actor: review
use_evidence:
  - 2027-01-02 used — needed on the Kola well video, one word sat 7 dB under the rest of the voice with a wind effect on top of it
escalated:
---

**Issue:** The final mix passed the only audio check that exists, integrated loudness near -14 LUFS, while the background tone sat about 5 dB under the speech in each pause. The new narrator was 5 to 7 dB quieter than the usual one, the bed has a fixed gain, and the last loudness step raised both together. Only a comparison of speech level against pause level, line by line, showed it. The project now raises each voice block to -17.5 LUFS before the mix.

**Suggested improvement:** In `mixar.mjs`, measure the joined voice and bring it to a fixed level before the bed is mixed, and print the median speech level and the median pause level next to the loudness. In the skill, add to the delivery step: the gap between speech and pauses is at least 10 dB.

**Principle:** Total loudness says nothing about balance; when one ingredient of a mix is swapped, measure the ingredients against each other, not the sum.

**Extension (2027-01-02):** the same gap exists word by word. On the Kola well video the joined voice had the right level, and a dynamic leveller had already run, but the last word of the hook was still 7 dB under the rest and another phrase 2 to 5 dB under it, both with a new wind effect playing over them. The loudness check passed. Measuring each phrase of the joined voice (`volumedetect` per phrase) found them, and a gain on those time ranges fixed them. The print suggested above should list each phrase that sits more than 4 dB under the median of the voice.
