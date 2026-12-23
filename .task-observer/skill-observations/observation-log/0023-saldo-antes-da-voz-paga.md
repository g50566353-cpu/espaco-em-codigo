---
id: 23
title: "A per-line paid voice run started without knowing the balance stopped at 6 of 14 lines, leaving the video with two voices"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent)"
area: "SKILL.md, Os portões item 5 (voz final); references/processo.md, Portão 5"
date: 2026-12-07
session_context: "Airplane video: final voice (Lotus, eleven_v4) through the ElevenLabs connector, one generation per line; TV video, Lotus voice"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i -E 'balance|saldo|crédito|credito|créditos' .claude/skills/video-espaco/SKILL.md .claude/skills/video-espaco/references/processo.md -> SKILL.md 17 (gastar crédito needs the yes), 19 and 142 (the kit's credit line), processo.md 47 (credit line); nothing about checking the remaining balance before a paid run"
next_actor:
use_evidence:
escalated:
---

**Issue:** The 14 lines were estimated at 742 credits and generated one call per line through the ElevenLabs connector. The connector's usage call was refused ("requires additional permissions… reconnect"), so the balance was not known when the run started. The account ran out during the run. 6 lines came back in the paid voice, and 8 were refused ("exceeds your quota of 10000", with 106, then 40, then 0 credits left). The refused lines were not charged. But the video now has two voices: the paid voice on 6 lines and the robotic guide voice on 8, which cannot ship as the house voice. A retry later the same day hit 0 credits again. SKILL.md item 5 (line 79) says to show how many characters will be spent and to wait for the payer's yes. It says nothing about checking that the balance covers the whole set.

**Suggested improvement:** Add this to item 5 and to Portão 5 in processo.md. Before a paid run split into parts (one call per line), read the balance and compare it with the whole estimate. If the balance is short or cannot be read, do not start: say how many credits are missing, or that the balance cannot be read and why, and wait, because a half-done set is worse than none. When the connector refuses the usage call, say how to fix it (reconnect with usage access) instead of going ahead blind. Optionally, `voz-final` prints the balance next to the estimate on the API-key route.

**Principle:** A paid job made of many parts that only works when every part matches (one voice across a whole video) starts only when the budget covers all of it. A partial result is not a smaller version of the result.

**Evidence for the single take (2026-12-23).** The balance was still unreadable on both ElevenLabs connectors ("requires additional permissions"). Sending the whole script as one take (876 credits, one generation) removed the half-voiced risk: the first try was refused as busy with nothing charged, and a later one delivered every line in one file, cut afterwards by the transcript's word times.
