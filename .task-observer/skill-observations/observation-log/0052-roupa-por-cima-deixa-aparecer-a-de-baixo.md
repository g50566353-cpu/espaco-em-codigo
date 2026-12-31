---
id: 52
title: "A costume built over a pack character let the original hair and suspenders show through, no check looked under the costume, and the user reported it mid-render"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); dressing pack characters with extra parts happens only in the video-espaco projects"
area: "Quando o vocabulário do plano não basta (extra.js) and the overlap check"
date: 2026-12-31
session_context: "Short video on the origin of New Year, a woman dressed in a white turban and dress over a pack character"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor: review
use_evidence:
  - 2026-12-31 used — a robed walker's shoes still poked through the front of the tunic, found by eye in consecutive frames and fixed by hiding the shoes
escalated:
---

**Issue:** A turban and a dress were laid over a character from the 3D pack. The hair curls came out through the turban and the ends of the red suspenders came out at the neckline. The curls had been seen and hidden in the code one draft earlier, but the version the user was watching still had them. The user read the suspender ends as a red necklace and asked for it to be more visible. The overlap check reports zero in this case by design, because a dressed character is one exempt body. Hiding the original parts is done from memory, one regular expression per character, and the first attempt covered only the glasses, lapels and buttons.

**Suggested improvement:** Give the project library one dressing helper that takes the character and the costume parts, and hides by default every original mesh inside the volume that the costume covers (hair under a hat or turban, collar, suspenders, pockets and buttons under a tunic), listing what it hid. In the skill, add a step before the first draft: one close test frame of each dressed character from the front and from the side.

**Principle:** When a new layer is placed over a finished asset, list what lies underneath and hide it by default. An exemption that treats the layered asset as one body also removes the only check that would see the lower layer come through.
