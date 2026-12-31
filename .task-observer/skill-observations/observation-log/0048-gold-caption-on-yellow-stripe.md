---
id: 48
title: "Gold caption keywords vanished on a yellow floor stripe, and the check's contrast warnings were passed over because it reported zero alerts"
status: open
type: internal
skill: [video-espaco]
proposes_skill: []
target_file: ["estudio/espaco/ferramentas/conferir_video.mjs"]
siblings_checked: "none"
area: "Draft check and caption contrast"
date: 2026-12-29
session_context: "Making the short about how a video game console is made"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor: review
use_evidence:
  - 2026-12-31 used — gold keywords on gold straw were caught in review and the floor was darkened
  - 2026-12-31 used — used on the New Year video, contrast warnings were read frame by frame and seven shots were reframed so the captions fall on the ground and not on white clothes
  - 2026-12-29 used — on the Bluetooth video the caption band warning fired on all 21 shots over a dark blue floor with clearly readable captions, so the warning is also a false positive there
escalated:
---

**Issue:** The factory set reused from the TV video has a yellow floor stripe exactly in the caption band. Gold keywords fell on it and were hard to read in a delivered version. The check printed a caption band warning for several shots, but only as a warning, and it measures brightness, not the color of the word against its background. A replacement had to be rendered and sent.

**Suggested improvement:** Measure the contrast of each caption word, in its own color, against the pixels behind it, and raise an alert when a gold keyword is on a yellow or orange background. In shared sets, keep yellow and orange out of the caption band.

**Principle:** A check that only warns about legibility will be skipped when the headline says zero alerts; measure the actual text color against its background and let it fail.
