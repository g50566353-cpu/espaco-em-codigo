---
id: 66
title: "The overlap detector reported zero while three contacts were wrong, because the pieces were marked as exempt and the report does not list what it skipped"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: ["estudio/espaco/ferramentas/atravessar.mjs"]
siblings_checked: "assumed: video-espaco has no family listed in the registry; no sibling runs a geometry overlap check"
area: "gate 5, overlap check; pieces marked with userData.encaixe or userData.corpo"
date: 2027-01-02
session_context: "final review of a 47 second vertical short with hand-held props"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`node estudio/espaco/ferramentas/atravessar.mjs corpo_sem_acucar --passo 0.5 --juntos 1` printed 0 moving and 0 static pairs before the three contacts were fixed"
next_actor:
use_evidence:
escalated:
---

**Issue:** An arm came out of a character's eye, two hands passed through the brick slab they should hold by the edges, and food shrank to nothing before it reached the mouth. The detector reported zero pairs, because these pieces carry an exemption mark that is meant for real fittings, and its report does not say how many pairs it skipped. A reviewer found all three in the frames. The user has complained about exactly this kind of defect before.

**Suggested improvement:** Make atravessar.mjs print the exempt pairs that overlap, by name and time, as a list to look at. In gate 5, require one close-up for each contact (hand and object, tool and target, food and mouth) whatever the detector says.

**Principle:** An exemption removes an item from the check and also from the reader's attention. A checker must report what it did not check, or a zero result will be read as proof about things it never looked at.
