---
id: 22
title: "A suave camera move that starts with the line spends its first half on the old station, so the thing the line names shows up late"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent)"
area: "SKILL.md, Um palco só (câmera que escorre) and Cena e câmera (transição por movimento); LEIA_O_PLANO.md, order of work"
date: 2026-12-07
session_context: "Airplane-factory video on one long set (stations 40 m apart); fixing the only alert of the full draft"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i -E 'continuo|escorre|corte seco|parte|chega' .claude/skills/video-espaco/SKILL.md -> 39 (cada plano começa onde o anterior terminou), 41, 100 (transição por movimento; corte seco só mantendo o eixo); no rule on where the travel between two places goes"
next_actor:
use_evidence:
escalated:
---

**Issue:** The plan generator gave every shot `continuo` and a camera `de` equal to the previous shot's `para`, with the default `suave` curve, as SKILL.md line 39 asks ("Cada plano começa onde o anterior terminou"). On a long set, the line "E os motores?" begins when the airplane leaves the air-test station for the engine station 40 m away. The camera's 1.1 s ease-in-out from the leak close-up spent its first half on the old station, so the engines were on screen for 55% of the line: the full draft's only ALERTA. The single frames showed "NÃO VISTO" for the first 0.5 s, and on the way the near engine cart passed right in front of the lens, at 438% of the frame height. The next station's shot, "Aí vem a pintura:", had the same problem. It passed the check at 64%, but its first 0.5 s showed the previous station's calendar, with a tail cut at the edge. Both were fixed by starting those two shots at the new place: a cut on the same screen axis, with `continuo` false and a camera `de` a few metres from its `para` (a slow push in). Both then showed 100% from the first frame.

**Suggested improvement:** In "Um palco só", add this rule. When the next line names something at another place on the set, the camera's travel belongs to the end of the previous shot (curve `chega`, so the move lands before the cut), or it is replaced by a cut on the same screen axis. Never a `suave` move that starts with the line naming the new thing. In LEIA_O_PLANO.md's order of work, add one line: after splitting the shots, list each shot whose hero is at a different place from the previous shot's hero, and choose a cut or `chega` for each before the first render.

**Principle:** A camera move belongs to the shot it starts in. When a line names a new subject, the travel to it has to happen before that line or be cut, or half the line is spent on the old subject.
