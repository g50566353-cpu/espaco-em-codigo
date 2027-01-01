---
id: 64
title: "A sound test measured each place starting from wherever the previous case left the player, so a noisy starting plaza passed or failed depending on which cases ran"
status: open
type: open-source
skill: [audio-design]
proposes_skill: []
target_file: []
siblings_checked: "none"
area: "Workflow step 8, Measure, then listen"
date: 2027-01-01
session_context: "adding ambience and aircraft sounds to a browser game and measuring the mix with an offline audio context"
parked_until:
resolved:
resolution:
reference:
commands_verified: "node testes/sons.cjs andando run alone gave -16.5 LUFS and -22.7 LUFS when it ran after another case"
next_actor:
use_evidence:
escalated:
---

**Issue:** The loudness step of the skill asks for one representative session. The test was split into named situations, and one of them (walking) set no starting place. Alone it began beside the fountain and measured -16.5 LUFS; after another case it measured -22.7. The fountain was too loud in the place where every player starts, and no case stood still beside it. A reviewer found it, not the test.

**Suggested improvement:** In step 8, say that each measured situation fixes its own place, time and state, that the starting area of the game is always one of them, and that a case is run once alone and once after another to show the same number.

**Principle:** A measurement that inherits state from the previous one measures the order, not the thing. Give every case its own fixed starting state and include the place where all users begin.
