---
id: 53
title: "A word-timed event matched the start of a longer earlier word, so each number was revealed before the narration said it and the check reported zero alerts"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/cenas/video.js]
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); the word-time names exist only in the video-espaco engine"
area: "Time names in the plan (word times resolved by prefix)"
date: 2026-12-31
session_context: "Short video on the origin of New Year, month names that hide the numbers seven to ten"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`grep -n 'começa com' estudio/espaco/projetos/LEIA_O_PLANO.md` finds the rule at line 77, and `grep -n startsWith estudio/espaco/cenas/video.js` finds the match at line 78"
next_actor: review
use_evidence:
  - 2026-12-31 used — the 10.000 reveal was kept near its own words, with the check registering only the final number
escalated:
---

**Issue:** The plan asked for the time of the word for seven in a line that also has the word for September. The engine takes the first word that starts with the given text, so three of the four numbers (seven, nine and ten) and their sounds came with the month name, up to one second early. That gave the answer away before the narration. The rule is written in the plan guide, and it was still missed. The check had no alert, because the named object was on screen. Only the word-by-word sheet showed it.

**Suggested improvement:** In the engine's time lookup, prefer an exact match over a prefix match, and print a warning when the prefix also matches a different, longer word in the same line. Add the resolved word to the check's event list, so that a wrong match can be read there.

**Principle:** A lookup that accepts a prefix must prefer the exact match and must say when more than one candidate fits. A silent first match turns a correct-looking name into a wrong time.
